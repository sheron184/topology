// worker_map_process.js
const { parentPort, workerData } = require('worker_threads');
const { brokerData } = require('./broker_data.js'); // Ensure the path is correct
const fs = require('fs');
const path = require('path');
const mapsFolderPath = path.join(__dirname + '../../../../../maps');
const { acl } = require('../../../../axios.js');

try {
    const mapProcessFunctions = {
        findHost: async (host, hosts, all_services, session_id) => {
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
                        const servicesOfHost = be_data.services;
                        const summaryState = mapProcessFunctions.getHostSummaryState(servicesOfHost, be_data);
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
        },
        findService: async (service, all_hosts, all_services, session_id) => {
            if (Array.isArray(service)) {
                const result = await Promise.all(service.map(async (service) => {
                    const be_data = all_services.find((s) => s.service_id === service.service_id);
                    if (be_data) {
                        if (be_data.acknowledged === 1) {
                            // be_data.state = 0;
                        }
                        service.be_data = be_data;
                    } else {
                        service.be_data = null;
                    }
                    return service;
                }));
                return result;
            }
        },
        getHostGroupState: async (group, all_hosts, all_services, session_id) => {
            const all_host_groups = await brokerData.hostgroups();

            if (Array.isArray(group)) {
                const result = await Promise.all(group.map(async (item) => {
                    // Do not fetch from broker if null
                    if (item.group_name === null) {
                        return item;
                    }

                    const be_data = await stateOfHostGroup(item, all_host_groups);

                    return {
                        ...item,
                        be_data: be_data ?? null
                    };
                }));

                return result;

            }
        },
        getServiceGroupState: async (group, all_hosts, all_services, session_id) => {
            const all_service_groups = await brokerData.servicegroups();

            if (Array.isArray(group)) {

                const result = await Promise.all(group.map(async (group) => {
                    // Do not fetch from broker if null
                    if (group.group_name === null) {
                        return group;
                    }

                    const be_data = await stateOfServiceGroup(group.group_name, all_service_groups);

                    return {
                        ...group,
                        be_data: be_data ?? null
                    }
                }));

                return result;
            }
        },
        bulkMapState: async (map_nodes, all_hosts, all_services, session_id) => {
            return result = await Promise.all(map_nodes.map(async (map_node) => {
                if (map_node.map_name) {
                    // Read map
                    const filePath = path.join(mapsFolderPath, `${map_node.map_name}.json`);
                    const map = JSON.parse(fs.readFileSync(filePath, 'utf8')).map;
                    // Get state of the map
                    const be_data = await mapProcessFunctions.getMapStateSoft(map.processed_data);
                    return {
                        ...map_node,
                        be_data: be_data ?? null
                    }
                } else {
                    return map_node;
                }
            }));
        },
        findMetric: async (metric, all_hosts, all_services, session_id) => {
            if (Array.isArray(metric)) {
                const resp = await acl.post('/', {
                    session_id,
                    action: "getMultipleMetrics",
                    data: {
                        metrics: metric
                    }
                });
                return resp.data;
            }
        },
        getHostSummaryState: (services_of_host, be_data) => {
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
        getMapStateSoft: async (processed_data) => {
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
                    serviceResult[service.state].count += 1;
                    serviceResult[service.state].items.push(service);
                }
            });

            processed_data.host_id_list.forEach((id) => {
                const host = all_hosts.filter((h) => h.id === id)[0];
                if (host) {
                    hostResult[host.state].count += 1;
                    hostResult[host.state].items.push(host);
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

        }
    };

    const { objects, apiFunction, all_hosts, all_services, session_id } = workerData;
    mapProcessFunctions[apiFunction](objects, all_hosts, all_services, session_id)
        .then((data) => parentPort.postMessage(data))
        .catch((err) => parentPort.postMessage({ error: err.message }));
} catch (err) {
    parentPort.postMessage({ error: err.message });
}
