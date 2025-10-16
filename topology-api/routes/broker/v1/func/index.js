const { now } = require('lodash');
const { brokerData } = require('./broker_data.js');
const fs = require('fs');
const util = require('util');
const path = require('path');
const readFileAsync = util.promisify(fs.readFile);
const readDirAsync = util.promisify(fs.readdir);
const { States } = require('../../../../States.js')
const mapsFolderPath = path.join(__dirname + '../../../../../maps');


/**
 * ======= API FUNCTIONS =======
 * 
 * All the functions related to API are written here
 * Will fetch data from broker or clapi from which is wriiten in broker_data.js
 * 
 */

const apiFunctions = {
    // Main function for fetching all nodes states
    // Here the process will check each node and edge and get broker_data and sync them
    processItems: async (items) => {
        // Items can be either nodes or edges
        if (!items.length > 0) return items;

        // Fetch hosts and services from broker
        const brokerRequests = [brokerData.hosts(), brokerData.services()];
        const [brokerHosts, brokerServices] = await Promise.all(brokerRequests);

        // Seperate nodes or edges by type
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

        // Get be_data from broker
        const apiRequests = [
            host_items.length > 0 ? this.apiFunctions.findHost(host_items, brokerHosts, brokerServices) : host_items,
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
    getAllHosts: async () => {
        try {
            const payload = await brokerData.hosts();
            return payload;
        } catch (error) {
            console.log(error);
        }
    },
    findHost: async (host, hosts, services) => {
        /**
         * If the host is an array which means it's coming from initial map load
         * Otherwise it's a single host fetch for a node
         */
        if (Array.isArray(host)) {
            const result = await Promise.all(host.map(async (host) => {
                // Assign services for the host
                const servicesOfHost = await this.apiFunctions.getServicesOfHost(host.data.general.host_id, services);
                const be_data = hosts.filter((item) => item.id === host.data.general.host_id)[0];
                const summaryState = this.apiFunctions.getHostSummaryState(servicesOfHost);

                // Binding data to node.be_Data prop
                host.be_data = be_data;
                // Sync services
                host.other_be_data = {
                    services: servicesOfHost,
                    summary_output: summaryState.summary_output,
                    summary_state: summaryState.summary_state
                }
                return host;
            }));

            return result;
        }
        // This part happens if you fetch a single host
        const dataReqs = [brokerData.hosts(), brokerData.services()];
        const [allHosts, allServices] = await Promise.all(dataReqs);
        const servicesOfHost = await this.apiFunctions.getServicesOfHost(host, allServices);
        const summaryState = this.apiFunctions.getHostSummaryState(servicesOfHost);

        // If the host is an Id which means single host fetch
        return {
            be_data: allHosts.filter((hostItem) => hostItem.id === host)[0],
            other_be_data: {
                services: servicesOfHost,
                summary_output: summaryState.summary_output,
                summary_state: summaryState.summary_state
            }
        };
    },
    getServicesOfHost: async (host, services) => {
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
    findService: async (service) => {
        try {
            const services = await brokerData.services();

            if (Array.isArray(service)) {
                return service.map((service) => {
                    const be_data = services.filter((item) => item.service_id === service.data.general.service_id)[0];
                    be_data !== undefined ? service.be_data = be_data : service.be_data = null;

                    return service;
                });
            }

            const result_service = services.filter((serviceItem) => serviceItem.service_id === service)[0];
            if (result_service !== undefined) { return result_service } return "not_found";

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
    getHostGroupState: async (group) => {
        try {
            const all_hosts = await brokerData.hosts();

            if (Array.isArray(group)) {

                const result = await Promise.all(group.map(async (item) => {
                    // Do not fetch from broker if null
                    if (item.data.general.group_name === null) {
                        return item;
                    }

                    const be_data = await stateOfHostGroup(item.data.general.group_name, all_hosts);

                    return {
                        ...item,
                        be_data: be_data
                    };
                }));

                return result;

            } else {
                const hostgroup = await stateOfHostGroup(group, all_hosts);
                return hostgroup;
            }

        } catch (error) {
            console.log(error)
        }
    },
    getServiceGroupState: async (group) => {
        try {
            const all_services = await brokerData.services();

            if (Array.isArray(group)) {

                const result = await Promise.all(group.map(async (group) => {
                    // Do not fetch from broker if null
                    if (group.data.general.group_name === null) {
                        return group;
                    }

                    const be_data = await stateOfServiceGroup(group.data.general.group_name, all_services);

                    return {
                        ...group,
                        be_data: be_data
                    }
                }));

                return result;
            } else {
                return stateOfServiceGroup(group, all_services);
            }

        } catch (error) {
            console.log(error);
        }
    },
    getMapState: async (nodes, edges) => {
        const items = [...nodes, ...edges];
        let objects = {
            host: [],
            service: []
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
        }

        if (nodes.length == 0 && edges.length == 0) {
            return {
                state: 0,
                summary: `Contains 0 DOWN, 0 WARNING`,
                serviceResult,
                hostResult
            }
        }

        const [allHosts, allServices] = await Promise.all([
            brokerData.hosts(),
            brokerData.services()
        ]);

        for (var i = 0; i < items.length; i++) {
            const item = items[i];
            const type = item.source ? item.data.general.type : item.type;

            switch (type) {
                case 'host':
                    if (item.data.general.host_id === null) break;

                    if (!objects.host.includes(item.data.general.host_id)) {
                        objects.host.push(item.data.general.host_id);
                    }
                    break;
                case 'service':
                    if (item.data.general.service_id === null) break;

                    if (!objects.service.includes(item.data.general.service_id)) {
                        objects.service.push(item.data.general.service_id);
                    }
                    break;
                case 'hostgroup':
                    if (item.data.general.group_name === null) break;

                    var hostsOfGroup = await brokerData.hostsOfAGroup(item.data.general.group_name);
                    hostsOfGroup.forEach((host) => {
                        if (!objects.host.includes(host.id)) {
                            objects.host.push(host.id);
                        }
                    });
                    break;
                case 'servicegroup':
                    if (item.data.general.group_name === null) break;

                    var servicesOfGroup = await brokerData.servicesOfAGroup(item.data.general.group_name);
                    servicesOfGroup.forEach((service) => {
                        if (!objects.service.includes(service.id)) {
                            objects.service.push(service.id);
                        }
                    });

            }
        }
        // Get states of each host
        objects.host.forEach((host) => {
            const hostObj = allHosts.filter((lehost) => lehost.id === host)[0];
            if (hostObj) {
                hostResult[hostObj.state].count = hostResult[hostObj.state].count + 1;
                hostResult[hostObj.state].items.push(hostObj);
            }
        });
        // Get states of each service
        objects.service.forEach((service) => {
            const serviceObj = allServices.filter((leservice) => leservice.service_id === service)[0];
            if (serviceObj) {
                serviceResult[serviceObj.state].count = serviceResult[serviceObj.state].count + 1;
                serviceResult[serviceObj.state].items.push(serviceObj);
            }
        });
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
    // Get multiple maps state
    bulkMapState: async (map_nodes) => {
        return result = await Promise.all(map_nodes.map(async (map_node) => {
            if (map_node.data.general.map_name) {
                // Read map
                const map = this.apiFunctions.readMap(map_node.data.general.map_name).map;
                // Get state of the map
                const be_data = await this.apiFunctions.getMapState(map.nodes, map.edges);
                return {
                    ...map_node,
                    be_data: be_data
                }
            } else {
                return map_node;
            }
        }));
    },
    getHostSummaryState: (services_of_host) => {
        let summary_output = "";
        let summary_state = "";

        let states = {
            "0": 0,
            "1": 0,
            "2": 0,
            "3": 0
        }

        services_of_host.forEach((service) => {
            states[service.state] = states[service.state] + 1;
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

        return {
            summary_output,
            summary_state
        }
    },
    readMap: (map_name) => {
        const filePath = path.join(mapsFolderPath, `${map_name}.json`);
        const data = fs.readFileSync(filePath);
        return JSON.parse(data);
    }
}

// Calculate the state of a HostGroup
async function stateOfHostGroup(group, all_hosts) {
    let total_state = "0";

    const state_desc = {
        hosts: {
            "0": 0,
            "1": 0,
            "2": 0,
        }
    }

    const hosts_of_group = await brokerData.hostsOfAGroup(group);

    hosts_of_group.forEach(item => {
        const host = all_hosts.filter(host => host.id === item.id)[0];
        state_desc.hosts[host.state] = state_desc.hosts[host.state] + 1;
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
}

async function stateOfServiceGroup(group, all_services) {
    let total_state = "0";

    const state_desc = {
        services: {
            "0": 0,
            "1": 0,
            "2": 0,
            "3": 0,
        }
    }

    const services_of_group = await brokerData.servicesOfAGroup(group);

    services_of_group.forEach(item => {
        const service = all_services.filter(service => service.service_id === item["service id"])[0];
        if (service) { state_desc.services[service.state] = state_desc.services[service.state] + 1; }
    });

    let summary_state = `Contains ${state_desc.services["2"]} CRITICAL Services and ${state_desc.services["1"]} WARNING`;

    if (state_desc.services["2"] > 0) {
        total_state = "2";
    } else if (state_desc.services["1"] > 0) {
        total_state = "1";
    }

    return {
        summary_state: summary_state,
        state_details: state_desc,
        state: total_state,
        last_state_check: now()
    };

}

module.exports.apiFunctions = apiFunctions;