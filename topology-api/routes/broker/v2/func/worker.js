const { Worker, isMainThread } = require('worker_threads');
const { brokerData } = require('./broker_data.js');
const path = require('path');
const fs = require('fs');

if (isMainThread) {
    module.exports.mapProcessFunctions = {
        processItems: async (nodes, edges, processed_data, session_id) => {
            if (nodes.length === 0 && edges.length === 0) {
                return { nodes: [], edges: [] };
            }

            const [all_hosts, all_services] = await Promise.all([
                brokerData.hosts(),
                brokerData.services() 
            ]);

            const runWorker = (objects, apiFunction) => {
                return new Promise((resolve, reject) => {
                    const worker = new Worker(path.resolve(__dirname, './map_process_worker.js'), {
                        workerData: { objects, apiFunction, all_hosts, all_services, session_id }
                    });

                    worker.on('message', resolve);
                    worker.on('error', reject);
                    worker.on('exit', (code) => {
                        if (code !== 0)
                            reject(new Error(`Worker stopped with exit code ${code}`));
                    });
                });
            };

            const results = await Promise.all([
                runWorker([...processed_data.nodes.host, ...processed_data.edges.host], 'findHost'),
                runWorker([...processed_data.nodes.service, ...processed_data.edges.service], 'findService'),
                runWorker([...processed_data.nodes.hostgroup, ...processed_data.edges.hostgroup], 'getHostGroupState'),
                runWorker([...processed_data.nodes.servicegroup, ...processed_data.edges.servicegroup], 'getServiceGroupState'),
                runWorker([...processed_data.nodes.map, ...processed_data.edges.map], 'bulkMapState'),
                runWorker([...processed_data.nodes.metric, ...processed_data.edges.metric], 'findMetric')
            ]);
            results.flat().forEach((item) => {
                const collection = item.object === "nodes" ? nodes : edges;
                const targetItem = collection[item.index - 1];
                targetItem.be_data = item.be_data ?? null;
                targetItem.other_be_data = item.other_be_data;
            });

            return { nodes, edges };
        }
    };
}
