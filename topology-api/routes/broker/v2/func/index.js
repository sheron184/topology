const { now } = require('lodash');
const { brokerData } = require('./broker_data.js');
const fs = require('fs');
const path = require('path');
const mapsFolderPath = path.join(__dirname + '../../../../../maps');
const { acl } = require('../../../../axios.js');
const logger = require('../../../../logger.js');
const mapsFunc = require('../../../maps.js');
const cacheService = require('../../../../services/cache-service.js');

/**
 * ======= API FUNCTIONS =======
 * 
 * All the functions related to API are written here
 * Will fetch data from broker or clapi from which is wriiten in broker_data.js
 * 
 */

let ignore_state = null;

const apiFunctions = {

    /**
     * 
     * Here the process will check each node and edge and get broker_data and sync them
     * Main function for fetching all nodes states
     * This function anly use hosts and services from processed_data other data is fetched on run time
     * 
     * @param {*} nodes - node objects
     * @param {*} edges - edge objects
     * @param {*} processed_data - pre processed summary of nodes and edges
     * @param {*} session_id - current session_id
     * @returns 
     */
    processItems: async (nodes, edges, processed_data, session_id, ignore_state) => {
        ignore_state = ignore_state ?? null;
        // If empty map
        if (nodes.length === 0 && edges.length === 0) {
            return {
                nodes: [],
                edges: []
            }
        }

        // Fetching services and hosts
        const promises = [
            brokerData.hosts(),
            brokerData.services()
        ];
        const [
            all_hosts,
            all_services
        ] = await Promise.all(promises);

        // Getting the state of each node
        // objects - nodes or edges that need to fetch state
        // apiFunction - the function to fetch the state each type of node can have different function
        const getObjectState = async (objects, apiFunction) => {
            if (objects.length > 0) {
                // Fetching states as be_data
                const data = await apiFunction(objects, all_hosts, all_services, session_id, ignore_state).catch((err) => {
                    logger.error(`Error fetching object state: ${err}`);
                });
                // Each object in data array comes as be_data object 
                // here nodes and edges are updated with each be_data
                // We use processed_data to fetch data
                data.forEach((item) => {
                    const collection = item.object === "nodes" ? nodes : edges;
                    collection[item.index - 1].be_data = item.be_data ?? null;
                    collection[item.index - 1].other_be_data = item.other_be_data;
                });
            }
        };
        // Parerally fetching all objects
        await Promise.all([
            getObjectState([...processed_data.nodes.host, ...processed_data.edges.host], this.apiFunctions.findHost),
            getObjectState([...processed_data.nodes.service, ...processed_data.edges.service], this.apiFunctions.findService),
            getObjectState([...processed_data.nodes.hostgroup, ...processed_data.edges.hostgroup], this.apiFunctions.getHostGroupState),
            getObjectState([...processed_data.nodes.servicegroup, ...processed_data.edges.servicegroup], this.apiFunctions.getServiceGroupState),
            getObjectState([...processed_data.nodes.map, ...processed_data.edges.map], this.apiFunctions.bulkMapState),
            getObjectState([...processed_data.nodes.metric, ...processed_data.edges.metric], this.apiFunctions.findMetric)
        ]);
        return { nodes, edges };
    },
    /**
     * 
     * In this function only uses the pre-processed data to fetch data from broker
     * ! Need to add fail safes for hostgroups and servicegroups
     * ! If any hostgroup updated then the processed_data can be invalid
     * ! Same goes to a host, if the services of the host changed it could effect the processed_data
     * 
     * * Host group 
     * * Service group
     * * Host 
     * 
     * These nodes must have fail safes in case their inner objects change
     * 
     * * This function is used only on /ref/cron
     * 
     * @param {*} nodes 
     * @param {*} edges 
     * @param {*} processed_data 
     * @param {*} session_id 
     * @param {*} mapname 
     * @returns 
     */
    processItemsSoft: async (nodes, edges, processed_data, session_id, mapname) => {
        if (nodes.length === 0 && edges.length === 0) {
            return { payload_nodes: [], payload_edges: [] };
        }

        // Fetching current borker data
        // These data coming from cron_data
        const [hosts, services, hostgroups, servicegroups] = await Promise.all([
            brokerData.hosts(),
            brokerData.services(),
            brokerData.hostgroups(),
            brokerData.servicegroups()
        ]);

        let payload_nodes = [];
        let payload_edges = [];

        // Mapping broker data for fast acceess
        const hostData = new Map(hosts.map(h => [h.id, h]));
        const serviceData = new Map(services.map(s => [s.service_id, s]));

        // function to process a host node 
        const processHost = (host) => {
            return new Promise((resolve, reject) => {
                const objectArray = host.object === "nodes" ? nodes : edges;
                const itemArray = host.object === "nodes" ? payload_nodes : payload_edges;
                const currentItem = objectArray[host.index - 1];

                const be_data = hostData.get(host.host_id);

                if (!be_data) {
                    currentItem.be_data = be_data;
                    currentItem.other_be_data = {
                        services: [],
                        summary_output: '',
                        summary_state: ''
                    };
                    itemArray[host.index - 1] = currentItem;
                } else {
                    const hostServices = be_data.services;

                    const summaryState = this.apiFunctions.getHostSummaryState(hostServices, be_data);

                    delete currentItem.be_data;
                    delete currentItem.other_be_data;

                    if (be_data) {
                        if (be_data.acknowledged === 1) {
                            // be_data.state = 0;
                        }
                    }

                    currentItem.be_data = be_data;
                    currentItem.other_be_data = {
                        services: hostServices,
                        summary_output: summaryState.summary_output,
                        summary_state: summaryState.summary_state
                    };

                    itemArray[host.index - 1] = currentItem;
                }
                resolve(true);
            });
        };

        const processService = (service) => {
            return new Promise((resolve, reject) => {
                const objectArray = service.object === "nodes" ? nodes : edges;
                const itemArray = service.object === "nodes" ? payload_nodes : payload_edges;
                const currentItem = objectArray[service.index - 1];
                delete currentItem.be_data;
                let be_data = serviceData.get(service.service_id) ?? null;
                if (be_data) {
                    if (be_data.acknowledged === 1) {
                        // be_data.state = 0;
                    }
                }
                currentItem.be_data = be_data;
                itemArray[service.index - 1] = currentItem;
                resolve(true);
            });
        };

        const processHostGroup = (hostgroup) => {
            return new Promise((resolve, reject) => {
                const itemArray = hostgroup.object === "nodes" ? payload_nodes : payload_edges;
                const objectArray = hostgroup.object === "nodes" ? nodes : edges;
                const currentItem = objectArray[hostgroup.index - 1];
                delete currentItem.be_data;
                const hg = hostgroups.filter((hg) => hg.id == hostgroup.group_id)[0];
                if (hg) {
                    currentItem.be_data = this.apiFunctions.hostGroupSummary(hg.hosts);
                } else {
                    currentItem.be_data = null;
                }
                itemArray[hostgroup.index - 1] = currentItem;
                resolve(true);
            });
        };

        const processServiceGroup = (servicegroup) => {
            return new Promise((resolve, reject) => {
                const itemArray = servicegroup.object === "nodes" ? payload_nodes : payload_edges;
                const objectArray = servicegroup.object === "nodes" ? nodes : edges;
                const currentItem = objectArray[servicegroup.index - 1];
                delete currentItem.be_data;
                const sg = servicegroups.filter((sg) => sg.id == servicegroup.group_id)[0];
                if (sg) {
                    currentItem.be_data = this.apiFunctions.serviceGroupSummary(sg.services);
                } else {
                    currentItem.be_data = null;
                }
                itemArray[servicegroup.index - 1] = currentItem;
                resolve(true);
            });
        };

        const processMetric = async (metric) => {
            return new Promise(async (resolve, reject) => {
                const itemArray = metric.object === "nodes" ? payload_nodes : payload_edges;
                const objectArray = metric.object === "nodes" ? nodes : edges;
                const currentItem = objectArray[metric.index - 1];
                delete currentItem.be_data;
                const be_data = await this.apiFunctions.findMetric(metric.metric_id, hosts, services, session_id);
                currentItem.be_data = be_data;
                itemArray[metric.index - 1] = currentItem;
                resolve(true);
            });
        };

        const processMapNode = async (mapNode) => {
            return new Promise(async (resolve, reject) => {
                if (mapNode.data.general.map_name) {
                    const json = this.apiFunctions.readMap(mapNode.data.general.map_name);
                    const be_data = json ? await this.apiFunctions.getMapStateSoft(json.map.processed_data, json.map.ignore_state) : null;
                    delete nodes[mapNode.data.index - 1].be_data;
                    nodes[mapNode.data.index - 1].be_data = be_data;
                }
                resolve(true);
            });
        };

        const processTasks = [
            ...processed_data.nodes.host.concat(processed_data.edges.host).map(processHost),
            ...processed_data.nodes.service.concat(processed_data.edges.service).map(processService),
            ...processed_data.nodes.hostgroup.concat(processed_data.edges.hostgroup).map(processHostGroup),
            ...processed_data.nodes.servicegroup.concat(processed_data.edges.servicegroup).map(processServiceGroup),
            ...processed_data.nodes.metric.concat(processed_data.edges.metric).map(processMetric),
            ...nodes.filter(nd => nd.type === "map").map(processMapNode)
        ];

        await Promise.all(processTasks);

        for (var i = 0; i < nodes.length; i++) {
            if (!payload_nodes[i]) {
                payload_nodes[i] = nodes[i];
            }
        }

        for (var i = 0; i < edges.length; i++) {
            if (!payload_edges[i]) {
                payload_edges[i] = edges[i];
            }
        }
        return { payload_nodes, payload_edges };
    },
    getHostServices: (all_services, host, serviceData, nodes, edges, mapname) => {
        let changes_detected = false;
        let payload = [];

        for (var i = 0; i < host.services.length; i++) {
            const service = host.services[i];
            const service_be_data = serviceData.get(service.service_id);
            if (!service_be_data) {
                // Updating processed_data in the map
                // Since we have found a service without broker data 
                // which means this host's servives have been changed
                // We need to update processed_data now.
                //updateProcessedData(nodes, edges, mapname);
                changes_detected = true;
                break;
            } else {
                payload.push(service_be_data);
            }
        }

        // Since we have changes need to return services from current borker data
        if (changes_detected) {
            return all_services.filter((sr) => sr.host_id === host.host_id);
        }

        return payload;
    },
    getAllHosts: async () => {
        try {
            const payload = await brokerData.hosts();
            return payload;
        } catch (error) {
            console.log(error);
        }
    },
    findMetric: async (metric, all_hosts, all_services, session_id, ignore_state) => {
        try {
            if (Array.isArray(metric)) {
                const resp = await acl.post('/', {
                    session_id,
                    action: "getMultipleMetrics",
                    data: {
                        metrics: metric
                    }
                });
                return resp.data.map((metric) => {
                    const service = all_services.find(service => service.service_id === metric.service_id) ?? null;
                    metric['be_data']['state'] = service ? service.state : 0;
                    return metric;
                });
            }

            const resp = await acl.post('/', {
                session_id,
                action: "findMetric",
                data: {
                    metric_id: metric
                }
            });
            const service = all_services.find(service => service.service_id === resp.data.service_id) ?? null;
            resp.data['be_data']['state'] = service ? service.state : 0;
            return resp.data;
        } catch (e) {
            console.log(e);
        }

    },
    findHost: async (host, hosts, all_services, session_id, ignore_state) => {
        /**
         * If the host is an array which means it's coming from initial map load
         * Otherwise it's a single host fetch for a node
         */
        if (Array.isArray(host)) {
            const result = await Promise.all(host.map(async (host) => {
                // Make id integer for v2
                const host_id = parseInt(host.host_id);
                // Assign services for the host
                const be_data = hosts.filter((item) => item.id === host_id)[0] ?? null;
                if (be_data) {
                    if (be_data.acknowledged === 1) {
                        // be_data.state = 0;
                    }

                    // If ignore state is set for the perticular host state
                    // then ignore the state and set it as ok
                    if (ignore_state) {
                        if (ignore_state.host.includes(be_data.state)) {
                            be_data.state = 0;
                        }
                    }

                    const servicesOfHost = be_data.services;
                    const summaryState = this.apiFunctions.getHostSummaryState(servicesOfHost, be_data, ignore_state);
                    // Binding data to node.be_Data prop
                    host.be_data = be_data;
                    // Sync services
                    host.other_be_data = {
                        services: servicesOfHost,
                        summary_output: summaryState.summary_output,
                        summary_state: summaryState.summary_state
                    }
                } else {
                    host.be_data = null;
                }
                return host;
            }));

            return result;
        }

        // host = `host_id,host_name`
        var host_id = host.split(',')[0];
        var host_name = host.split(',')[1];

        // host_id must be int
        host_id = parseInt(host_id);

        // This part happens if you fetch a single host
        const dataReqs = [brokerData.singleHost(host_name), brokerData.servicesOfAHost(host_name)];
        const [be_data, servicesOfHost] = await Promise.all(dataReqs);
        const summaryState = this.apiFunctions.getHostSummaryState(servicesOfHost, be_data);

        if (be_data) {
            if (be_data.acknowledged === 1) {
                // be_data.state = 0;
            }

            if (ignore_state) {
                if (ignore_state.host.includes(be_data.state)) {
                    be_data.state = 0;
                }
            }

        }
        // If the host is an Id which means single host fetch
        return {
            be_data: be_data ?? null,
            other_be_data: {
                services: servicesOfHost,
                summary_output: summaryState.summary_output,
                summary_state: summaryState.summary_state
            }
        };
    },
    getServicesOfHost: async (host, services) => {
        host = parseInt(host);
        try {
            if (!services) {
                services = await brokerData.services();
            }
            const payload = services.filter((service) => service.host_id === host);
            return payload;
        } catch (error) {
            console.log(error);
        }
    },
    findService: async (service, all_hosts, all_services, session_id, ignore_state) => {
        try {
            if (Array.isArray(service)) {
                const result = await Promise.all(service.map(async (service) => {
                    const be_data = all_services.find((s) => s.service_id === service.service_id);
                    if (be_data) {
                        if (be_data.acknowledged === 1) {
                            // be_data.state = 0;
                        }

                        if (ignore_state) {
                            if (ignore_state.service.includes(be_data.state)) {
                                be_data.state = 0;
                            }
                        }

                        service.be_data = be_data;
                    } else {
                        service.be_data = null;
                    }
                    return service;
                }));
                return result;
            }

            // convert to integer
            const host_name = service.split(',')[1];
            const service_desc = service.split(',')[0];

            const be_data = await brokerData.singleService(host_name, service_desc);
            if (be_data) {
                if (be_data.acknowledged === 1) {
                    // be_data.state = 0;
                }

                if (ignore_state) {
                    if (ignore_state.service.includes(be_data.state)) {
                        be_data.state = 0;
                    }
                }
            }
            return be_data;

        } catch (error) {
            console.log(error);
        }
    },
    getHostGroups: async () => {
        try {
            const host_groups = await brokerData.hostgroups();
            return host_groups;

        } catch (error) {
            console.log(error);
        }
    },
    getServiceGroups: async () => {
        try {
            const service_groups = await brokerData.servicegroups();
            return service_groups;

        } catch (error) {
            console.log(error);
        }
    },
    getHostGroupState: async (group, all_hosts, all_services, session_id, ignore_state) => {
        try {
            const all_host_groups = await brokerData.hostgroups();

            if (Array.isArray(group)) {
                const result = await Promise.all(group.map(async (item) => {
                    // Do not fetch from broker if null
                    if (item.group_name === null) {
                        return item;
                    }

                    const be_data = await stateOfHostGroup(item, all_host_groups, ignore_state);

                    return {
                        ...item,
                        be_data: be_data ?? null
                    };
                }));

                return result;

            } else {
                const hostgroup = await stateOfHostGroup(group, all_host_groups, ignore_state);
                return hostgroup;
            }

        } catch (error) {
            console.log(error)
        }
    },
    getServiceGroupState: async (group, all_hosts, all_services, session_id, ignore_state) => {
        try {
            const all_service_groups = await brokerData.servicegroups();

            if (Array.isArray(group)) {

                const result = await Promise.all(group.map(async (group) => {
                    // Do not fetch from broker if null
                    if (group.group_name === null) {
                        return group;
                    }

                    const be_data = await stateOfServiceGroup(group.group_name, all_service_groups, ignore_state);

                    return {
                        ...group,
                        be_data: be_data ?? null
                    }
                }));

                return result;
            } else {
                return await stateOfServiceGroup(group, all_service_groups);
            }

        } catch (error) {
            console.log(error);
        }
    },
    getMapState: async (processed_data) => {
        if (processed_data.nodes.hostgroup.length > 0 || processed_data.edges.hostgroup.length > 0) {
            const promises = [];
            [
                ...processed_data.nodes.hostgroup,
                ...processed_data.edges.hostgroup
            ].forEach((grp) => {
                promises.push(brokerData.hostsOfAGroup(grp.group_name).then((h) => {
                    h.forEach((hst) => {
                        const hst_id = parseInt(hst.id);
                        // Check if already added to hosts
                        if (!processed_data.host_id_list.includes(hst_id)) {
                            processed_data.hosts.push({
                                host_name: hst.name,
                                host_id: hst_id
                            });
                        }
                    });
                }));
            });
            await Promise.all(promises);
        }

        if (processed_data.nodes.servicegroup.length > 0 || processed_data.edges.servicegroup.length > 0) {
            const promises = [];
            [
                ...processed_data.nodes.servicegroup,
                ...processed_data.edges.servicegroup
            ].forEach((grp) => {
                promises.push(brokerData.servicesOfAGroup(grp.group_name).then((hs) => {
                    hs.forEach((sr) => {
                        const sr_id = parseInt(sr["service id"]);
                        // Check if already added to services
                        if (!processed_data.service_id_list.includes(sr_id)) {
                            processed_data.services.push({
                                host_name: sr["host name"],
                                host_id: parseInt(sr["host id"]),
                                service_id: sr_id,
                                service_description: sr["service description"]
                            });
                        }
                    });
                }));
            });
            await Promise.all(promises);
        }

        let hostResult = {
            "0": {
                count: 0,
                items: []
            },
            "1": {
                count: 0,
                items: []
            },
            "2": {
                count: 0,
                items: []
            },
            "4": {
                count: 0,
                items: []
            }
        }
        let serviceResult = {
            "0": {
                count: 0,
                items: []
            },
            "1": {
                count: 0,
                items: []
            },
            "2": {
                count: 0,
                items: []
            },
            "3": {
                count: 0,
                items: []
            },
            "4": {
                count: 0,
                items: []
            }
        }

        const all_hosts = await brokerData.hosts();

        processed_data.hosts.forEach((hostObj) => {
            const host = all_hosts.filter((h) => h.id === hostObj.host_id)[0];
            if (host) {
                hostResult[host.state].count = hostResult[host.state].count + 1;
                hostResult[host.state].items.push(host);
            }
        });

        const promises = processed_data.services.map(async (serviceObj) => {
            const service = await brokerData.singleService(serviceObj.host_name, serviceObj.service_description);
            if (service) {
                serviceResult[service.state].count = serviceResult[service.state].count + 1;
                serviceResult[service.state].items.push(service);
            }
        });

        // Wait for all promises to resolve
        await Promise.all(promises);

        // Calculate state
        let state = 0;

        if (hostResult["1"].count > 0 || serviceResult["2"].count > 0) {
            state = 1;
        } else if (serviceResult["1"].count > 0) {
            state = 2;
        }

        // Final state and summary
        const payload = {
            state: state,
            summary: `Contains ${hostResult['1'].count} DOWN, ${hostResult["2"].count} UNREACHABLE HOSTS. ${serviceResult["1"].count} WARNING, ${serviceResult["2"].count} CRITICAL, ${serviceResult["3"].count} UNKNOWN SERVICES.`,
            serviceResult,
            hostResult,
            lastCheck: Date.now()
        };

        return payload;

    },
    getMapStateSoft: async (processed_data, ignore_state) => {
        const promises = [brokerData.hosts(), brokerData.services()];
        const [all_hosts, all_services] = await Promise.all(promises);

        let hostResult = {
            "0": {
                count: 0,
                items: []
            },
            "1": {
                count: 0,
                items: []
            },
            "2": {
                count: 0,
                items: []
            },
            "4": {
                count: 0,
                items: []
            }
        }

        let serviceResult = {
            "0": {
                count: 0,
                items: []
            },
            "1": {
                count: 0,
                items: []
            },
            "2": {
                count: 0,
                items: []
            },
            "3": {
                count: 0,
                items: []
            },
            "4": {
                count: 0,
                items: []
            }
        }

        processed_data.service_id_list.forEach((id) => {
            const service = all_services.filter((s) => s.service_id === id)[0];
            if (service) {
                if (ignore_state) {
                    if (ignore_state.service.includes(service.state)) {
                        service.state = 0;
                    }
                    serviceResult[service.state].count += 1;
                    serviceResult[service.state].items.push(service);
                }
            }
        });

        processed_data.host_id_list.forEach((id) => {
            const host = all_hosts.filter((h) => h.id === id)[0];
            if (host) {
                if (ignore_state) {
                    if (ignore_state.host.includes(host.state)) {
                        host.state = 0;
                    }
                    hostResult[host.state].count += 1;
                    hostResult[host.state].items.push(host);
                }
            }
        });

        // Calculate state
        let state = 0;

        if (hostResult["1"].count > 0) {
            state = 1;
        } else if (serviceResult["2"].count > 0 || serviceResult["1"].count > 0) {
            state = 2;
        }

        // Final state and summary
        const payload = {
            state: state,
            summary: `Contains ${hostResult['1'].count} DOWN, ${hostResult["2"].count} UNREACHABLE HOSTS. ${serviceResult["1"].count} WARNING, ${serviceResult["2"].count} CRITICAL, ${serviceResult["3"].count} UNKNOWN SERVICES.`,
            serviceResult,
            hostResult,
            lastCheck: Date.now()
        };
        return payload;

    },
    // Get multiple maps state
    bulkMapState: async (map_nodes, all_hosts, all_services, session_id) => {
        return result = await Promise.all(map_nodes.map(async (map_node) => {
            if (map_node.map_name) {
                // Read map
                // const map = this.apiFunctions.readMap(map_node.map_name).map;
                const map = cacheService.getTopology(map_node.map_id).map;
                // Get state of the map
                const be_data = await this.apiFunctions.getMapStateSoft(map.processed_data, map.ignore_state);
                return {
                    ...map_node,
                    be_data: be_data ?? null
                }
            } else {
                return map_node;
            }
        }));
    },
    getHostSummaryState: (services_of_host, be_data, ignore_state) => {
        if (!be_data) {
            return {
                summary_output: '',
                summary_state: ''
            }
        }
        let summary_output = "";
        let summary_state = "";

        let states = {
            "0": 0,
            "1": 0,
            "2": 0,
            "3": 0
        }

        services_of_host.forEach((service) => {
            if (service) {
                let state = service.state;
                if (ignore_state) {
                    if (ignore_state.service.includes(state)) {
                        state = 0;
                    }
                }
                if (service.acknowledged === 1) {
                    state = 0;
                }
                states[state] = states[state] + 1;
            }
        });

        if (states["2"] > 0) {
            summary_state = "2";
        } else if (states["1"] > 0) {
            summary_state = "1";
        } else if (states["3"] > 0) {
            summary_state = "3";
        } else {
            summary_state = "0";
        }
        summary_output = `Contains ${states["2"]} CRITICAL, ${states["1"]} WARNING Services.`;

        if (be_data.state === 1) {
            summary_state = "5"
        }

        return {
            summary_output,
            summary_state
        }
    },
    readMap: (map_name) => {
        try {
            const filePath = path.join(mapsFolderPath, `${map_name}.json`);
            const data = fs.readFileSync(filePath);
            return JSON.parse(data);
        } catch (error) {
            return null;
        }
    },
    processBulkItems: async (items) => {
        if (!items.length > 0) return items;

        const host_items = items.filter((item) => !item.source ? item.type === "host" : item.data.general.type === "host");
        const service_items = items.filter((item) => !item.source ? item.type === "service" : item.data.general.type === "service");
        const hostgroup_items = items.filter((item) => !item.source ? item.type === "hostgroup" : item.data.general.type === "hostgroup");
        const servicegroup_items = items.filter((item) => !item.source ? item.type === "servicegroup" : item.data.general.type === "servicegroup");
        // Other nodes
        const addedTypes = ["host", "service", "hostgroup", "servicegroup", "map"];
        const other_items = items.filter((item) => {
            const itemType = !item.source ? item.type : item.data.general.type;
            return !addedTypes.includes(itemType);
        });
        let map_items = [];
        // Only nodes related items
        if (!items[0].source) {
            map_items = items.filter((item) => item.type === "map");
        }

        const apiRequests = [
            host_items.length > 0 ? this.apiFunctions.findHost(host_items) : host_items,
            service_items.length > 0 ? this.apiFunctions.findService(service_items) : service_items,
            hostgroup_items.length > 0 ? this.apiFunctions.getHostGroupState(hostgroup_items) : hostgroup_items,
            servicegroup_items.length > 0 ? this.apiFunctions.getServiceGroupState(servicegroup_items) : servicegroup_items,
            map_items.length > 0 ? this.apiFunctions.bulkMapState(map_items) : map_items
        ];

        try {
            const [hosts, services, hostgroups, servicegroups, maps] = await Promise.all(apiRequests);

            const result = [
                ...hosts,
                ...services,
                ...hostgroups,
                ...servicegroups,
                ...maps,
                ...other_items,
            ];

            if (result.length) {
                // Checking if it's an edge
                if (!result[0].source) {
                    const payload = Array();

                    result.forEach(item => {
                        if (item.data.index) {
                            if (item !== null) {
                                payload[item.data.index - 1] = {
                                    ...item,
                                    selected: false
                                };
                            }
                        }
                    });

                    return payload;
                } else {
                    const payload = Array(result.length);

                    result.forEach(item => {
                        if (item.index) {
                            if (item !== null) {
                                payload[item.index - 1] = item;
                            }
                        }
                    });

                    return payload;
                }
            }

        } catch (error) {
            console.error('Error in API calls:', error);
        }
    },
    hostGroupSummary: (hosts_of_group, ignore_state) => {
        let total_state = "0";

        const state_desc = {
            hosts: {
                "0": 0,
                "1": 0,
                "2": 0,
            }
        }

        hosts_of_group.forEach(item => {
            // Only if the host is valid
            if (item) {
                let state = item.state;
                if (ignore_state) {
                    if (ignore_state.host.includes(state)) {
                        state = 0;
                    }
                }
                if (item.acknowledged === 1) {
                    state = 0;
                }
                state_desc.hosts[state] = state_desc.hosts[state] + 1;
            }
        });

        let summary_state = `Contains ${state_desc.hosts["1"]} DOWN Hosts and ${state_desc.hosts["2"]} UNREACHABLE`;

        if (state_desc.hosts["1"] > 0) {
            total_state = "1";
        } else if (state_desc.hosts["2"] > 0) {
            total_state = "2";
        }

        return {
            summary_state: summary_state,
            state_details: state_desc,
            state: total_state,
            last_state_check: now()
        };
    },
    serviceGroupSummary: (services_of_group) => {
        let total_state = "0";

        const state_desc = {
            services: {
                "0": 0,
                "1": 0,
                "2": 0,
                "3": 0,
            }
        }

        services_of_group.forEach(async (item) => {
            if (item) {
                let state = item.state;
                if (item.acknowledged === 1) {
                    state = 0;
                }
                state_desc.services[state] = state_desc.services[state] + 1;
            }
        });

        let summary_state = `Contains ${state_desc.services["2"]} CRITICAL, ${state_desc.services["1"]} WARNING and ${state_desc.services["3"]} UNKNOWN Services`;

        if (state_desc.services["2"] > 0) {
            total_state = "2";
        } else if (state_desc.services["1"] > 0) {
            total_state = "1";
        } else if (state_desc.services["3"] > 0) {
            total_state = "3";
        }

        return {
            summary_state: summary_state,
            state_details: state_desc,
            state: total_state,
            last_state_check: now()
        };
    }
}

// Update map json data with new proccessed_data
async function updateProcessedData(nodes, edges, mapname) {
    try {
        const processed_data = await mapsFunc.processData(nodes, edges);
        const prevMap = apiFunctions.readMap(mapname);
        fs.writeFileSync(`/root/sipmon-topology-module/topology-api/maps/${mapname}.json`, JSON.stringify({
            map: {
                ...prevMap.map,
                processed_data,
                nodes,
                edges
            }
        }));
        return true;
    } catch (error) {
        return null;
    }

}

// Calculate the state of a HostGroup
async function stateOfHostGroup(group, all_host_groups, ignore_state) {
    const hostGroupBeData = all_host_groups.filter((hg) => hg.id == group.group_id)[0];
    if (hostGroupBeData) {
        if (!hostGroupBeData.hosts) {
            // console.log('Calculating state for host group:', hostGroupBeData);
        }
        return apiFunctions.hostGroupSummary(hostGroupBeData.hosts, ignore_state);
    }
    return null;
}

// Calculate the state of a ServiceGroup
async function stateOfServiceGroup(group, all_service_groups, ignore_state) {
    const sg = all_service_groups.filter((sg) => sg.name == group)[0];
    if (!sg) {
        return null;
    }
    const services_of_group = sg.services;
    let total_state = "0";

    const state_desc = {
        services: {
            "0": 0,
            "1": 0,
            "2": 0,
            "3": 0,
        }
    }

    services_of_group.forEach(async (item) => {
        if (item) {
            let state = item.state;
            if (ignore_state) {
                if (ignore_state.service.includes(state)) {
                    state = 0;
                }
            }
            if (item.acknowledged === 1) {
                state = 0;
            }
            state_desc.services[state] = state_desc.services[state] + 1;
        }
    });

    let summary_state = `Contains ${state_desc.services["2"]} CRITICAL, ${state_desc.services["1"]} WARNING and ${state_desc.services["3"]} UNKNOWN Services`;

    if (state_desc.services["2"] > 0) {
        total_state = "2";
    } else if (state_desc.services["1"] > 0) {
        total_state = "1";
    } else if (state_desc.services["3"] > 0) {
        total_state = "3";
    }

    return {
        summary_state: summary_state,
        state_details: state_desc,
        state: total_state,
        last_state_check: now()
    };

}

module.exports.apiFunctions = apiFunctions;