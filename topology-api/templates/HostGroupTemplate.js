const { brokerData } = require('../routes/broker/v2/func/broker_data.js');
const discovery = require('../services/discovery.js');
const path = require("path");
const binPath = path.join(__dirname, '../bin');
const helpers = require('../lib/helpers.js');
const {
    GeneralProps,
    AppearanceProps,
    LabelProps,
    ActionProps,
    StatusProps,
    CustomProps
} = require('../lib/CustomProps.js');

class HostGroupTemplate {
    constructor(template) {
        this.id = 'HostGroupTemplate'; // Must be same as the file name
        this.name = 'Host Group Template';
        this.description = 'Generate topology using host group.';
        this.template = template;
        this.image = "/assets/topology.png";
        this.params = [
            'group_name',
            'group_id'
        ];
        this.fields = [];
    }
    async generateNodes(data) {
        let nodes = [];
        let edges = [];
        let nodesConnections = new Array();
        const { group_name, group_id } = data;
        const dicoveryPath = path.join(binPath, 'data/discovered_devices.json');
        const discoveryData = helpers.readJson(dicoveryPath);
        const hostGroupDiscovered = discoveryData.find((d) => d.name === group_name);

        const type = 'host';
        let generalData = GeneralProps[type] ? GeneralProps[type] : { label: '' };
        const labelData = { enabled: true, value: "Custom Label", custom: false };
        let appearanceData = AppearanceProps[type] ? AppearanceProps[type] : {
            viewType: null,
            iconSet: null,
            iconSize: null
        };
        const labelProps = LabelProps[type] ?? { enable: true };
        const actionProps = ActionProps[type];
        const statusProps = StatusProps[type];
        let customData = CustomProps[type] ? CustomProps[type] : {
            rotation: 0
        }

        const allHosts = await brokerData.hosts();
        const allServices = await brokerData.services();

        if (hostGroupDiscovered) {
            // Getting all devices from discoverd data including neihbhours
            let totalHosts = helpers.getAllDevices(hostGroupDiscovered);
            totalHosts = totalHosts.map((h) => {
                const host = allHosts.find(host => h.hostname == host.name) ?? allHosts.find(host => host.address == h.ip);
                let host_name = host ? host.name : h.hostname;
                if (!host_name) {
                    host_name = h.details ? h.details.hostname : null;
                }
                return {
                    ...h,
                    host_id: host ? host.id : null,
                    host_name,
                }
            });
            totalHosts.forEach((device, nodeIndex) => {
                const position = { x: 0, y: 0 };
                var node_id = helpers.generateId();
                // Add nodes
                nodes.push({
                    id: node_id,
                    type, // If the type has dot notaion
                    position: position,
                    width: type === 'triangle' ? 123 : 50,
                    height: type === 'triangle' ? 100 : 50,
                    customData,
                    data: {
                        label: type,
                        id: node_id,
                        index: nodeIndex + 1,
                        general: {
                            ...generalData,
                            host_name: device.host_name,
                            host_id: device.host_id,
                            host_address: device.ip
                        },
                        appearance: appearanceData,
                        labelProps: labelProps ?? null,
                        status: { status: [] },
                        labelData: labelData,
                        action: {
                            url: null
                        },
                        icon: null,
                        locked: false
                    },
                    style: {
                        zIndex: 1000
                    },
                    be_data: null,
                    other_be_data: {
                        services: []
                    }
                });

                nodesConnections[nodeIndex] = { id: node_id, connections: 0, nodeIndex };

                // Add edges
                if (device.parentIp && device.parentHostname) {
                    const parentNode = nodes.find(node => {
                        return node.data.general.host_address === device.parentIp;
                    });
                    const service = allServices.find(s => s.description === (device.local_interface ?? device.remote_interface));
                    if (parentNode) {
                        nodesConnections[parentNode.data.index - 1] = {
                            ...nodesConnections[parentNode.data.index - 1],
                            connections: nodesConnections[parentNode.data.index - 1].connections + 1,
                            nodeIndex: parentNode.data.index
                        };
                        edges.push({
                            "source": parentNode.id,
                            "sourceHandle": `${parentNode.id}.right2`,
                            "target": node_id,
                            "targetHandle": `${node_id}.right2`,
                            "isConnectable": true,
                            "isDraggable": true,
                            "type": "ToEdge",
                            "be_data": null,
                            "index": 1,
                            "locked": false,
                            "customTwoWay": false,
                            "otherEdge": null,
                            "animated": false,
                            "dataFlowAnimated": false,
                            "data": {
                                "appearance": {
                                    "viewType": null,
                                    "customInterfaceLabelPos": false,
                                    "interfaceLabelPos": {
                                        "inx": 0,
                                        "iny": 0,
                                        "outx": 0,
                                        "outy": 0
                                    },
                                    "displayInOutTraffic": true,
                                    "displayInOutTrafficPrecentage": false,
                                    "displayOnlyTrafficPercentage": false,
                                    "labelFontSize": 8,
                                    "strokeWidth": 3,
                                    "defaultAnimated": false,
                                    "dataFlowAnimated": false
                                },
                                "general": {
                                    "type": "service",
                                    "params": null,
                                    "service_description": device.local_interface ?? device.remote_interface,
                                    "service_id": service ? service.service_id : null,
                                    "host_id": service ? service.host_id : null,
                                    "host_name": service ? service.name : null,
                                    "x": null,
                                    "y": null
                                },
                                "status": {
                                    "status": []
                                }
                            },
                            "id": `reactflow__edge-${parentNode.id}.right2-${node_id}.right2`,
                            "other_be_data": {
                                "services": []
                            }
                        })
                    }
                }
            });
        }
        //Get node id with max connections
        let nodesWithConnections = nodesConnections.filter((node) => node.connections > 0);
        const nodesWithOutConnections = nodesConnections.filter((node) => node.connections === 0);
        const positions = helpers.generateNodePositions(nodesWithConnections, nodesWithOutConnections);
        positions.forEach((pos, index) => {
            nodes[pos.nodeIndex]['position'] = { x: pos.x, y: pos.y };
        });
        return { nodes, edges, nodesWithConnections };
    }
    async generateEdges() {
        let edges = [];
        const { group_name, group_id } = data;
        const dicoveryPath = path.join(binPath, 'data/discovered_devices.json');
        const discoveryData = helpers.readJson(dicoveryPath);
        const hostGroupDiscovered = discoveryData.find((d) => d.name === group_name);
    }

    async setFields() {
        let hgs = await brokerData.hostgroups();
        console.log('Host Groups from brokerData:', hgs);
        hgs = hgs.map((hg) => {
            return {
                value: hg.id,
                label: hg.name
            };
        });
        this.fields = [
            {
                id: 'group_name',
                label: 'Host Group Name',
                type: 'select',
                required: true,
                options: hgs,
                params: ['group_name', 'group_id']
            }
        ]
    }
}

module.exports = HostGroupTemplate;