import { axiosExpress } from '../api';
import { GeneralProps, AppearanceProps, CustomProps } from "./CustomProps";
import States from './States';
/**
 * 
 * Util functions for Re-Use of logic
 * 
 */

const generateNodeId = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const uniqueID = `${timestamp}-${random}`;
    return uniqueID;
};

const LabelColors = {
    "0": "#88b917",
    "1": "#ff9a13",
    "2": "#e00b3d",
    "3": "bcbdc0",
    "4": "2AD1D4"
}

const edgeTypes = {
    'uplink': 'ToEdge',
    'downlink': 'FromEdge',
    'updownlink': 'TwoWayEdge'
}

const utilFunc = {
    getEventLog: (nodes, edges) => {
        let eventLog = [];

        [...nodes, ...edges].forEach((node) => {
            if (!node.be_data) return;
            switch (node.type ?? node.data.general.type) {
                case 'host':
                    var hostState = States.host[node.be_data.state];
                    var summary_state = States.service[node.other_be_data.summary_state];
                    if (hostState.state === "UP" && summary_state.state === "UP") break;
                    if (hostState.state != "UP") {
                        eventLog.push({ color: hostState.color, message: `Host ${node.data.general.host_name} is ${hostState.state}.` });
                    }
                    node.other_be_data.services.forEach((service) => {
                        var itemState = States.service[service.state];
                        const message = `Service ${service.description} of ${node.data.general.host_name} is ${itemState.state}.`;
                        const exists = eventLog.filter(event => {
                            if (event != undefined && event !== null) {
                                return event?.message == message
                            }
                        })[0];
                        if (exists) return;
                        if (service.state == 0) return;
                        eventLog.push({ color: itemState.color, message: `Service ${service.description} of ${node.data.general.host_name} is ${itemState.state}.` });
                    });
                    break;
                case 'service':
                    const serviceState = States.service[node.be_data.state];
                    if (serviceState.state === "OK") break;
                    eventLog.push({ color: serviceState.color, message: `Service ${node.data.general.service_description} of ${node.data.general.host_name} is ${serviceState.state}.` });
                    break;
                case 'hostgroup':
                    if (node.be_data.state == 0) break;
                    var hgState = States.host[node.be_data.state];
                    eventLog.push({ color: hgState.color, message: `Host group ${node.data.general.group_name} is ${node.be_data.summary_state}` });
                    break;
                case 'servicegroup':
                    if (node.be_data.state == 0) break;
                    var sgState = States.service[node.be_data.state];
                    eventLog.push({ color: sgState.color, message: `Service group ${node.data.general.group_name} is ${node.be_data.summary_state}` });
                    break;
                case 'map':
                    if (node.be_data.state == 0) break;
                    var mapState = States['map'][node.be_data.state];
                    eventLog.push({ color: mapState.color, message: `Map ${node.data.general.map_name} is ${node.be_data.summary}` });
                    break;
                case 'metric':
                    if (node.be_data.state == 0) break;
                    var metricState = States.metric[node.be_data.state];
                    eventLog.push({ color: metricState.color, message: `Metric '${node.data.general.metric_name}${node.data.general.metric_name} of ${node.data.general.host_name}'s ${node.data.general.service_description} is ${metricState.state}` });
                    break;
                case 'custom':
                default:
                    break;
            }
        });
        return eventLog;
    },
    /**
     * 
     * @param {*} nodes 
     * @param {*} nodeToModify 
     * @param {*} prop 
     * @param {*} value 
     * @returns 
     */
    updateNodeProp: (nodes, nodeToModify, prop, value, isInData) => {
        // TODO: Prop to replace, For now will replace props inside data obj
        //let propLs = prop.split('.');

        // Copy nodes array
        let copyNodesArr = [...nodes];
        // Copy node
        let nodeCopy = { ...copyNodesArr[nodeToModify.data.index - 1] };
        // If the prop is in data prop or not
        if (isInData) {
            let nodeCopyData = { ...nodeCopy.data };

            nodeCopyData[prop] = value;
            nodeCopy.data = nodeCopyData;
        } else {
            nodeCopy[prop] = value;
        }

        copyNodesArr[nodeToModify.data.index - 1] = nodeCopy;

        return copyNodesArr;
    },
    redirectNodeDetails: (node) => {
        const baseUrl = `http://${window.location.hostname}/sipmon/monitoring/resources`;
        const now = new Date();
        const end = now.toISOString();
        const start = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

        const createDetails = (id, hostId, resourceType) => ({
            customTimePeriod: { end, start },
            id,
            resourcesDetailsEndpoint: resourceType === 'host'
                ? `/sipmon/api/latest/monitoring/resources/hosts/${hostId}`
                : `/sipmon/api/latest/monitoring/resources/hosts/${hostId}/services/${id}`,
            selectedTimePeriodId: "last_24_h",
            tab: "details",
            tabParameters: {},
            uuid: resourceType === 'host' ? `h${hostId}` : `h${hostId}-s${id}`
        });

        const createFilter = (resourceType, status) => encodeURIComponent(JSON.stringify({
            id: "",
            name: resourceType === 'host' ? "New filter" : "All",
            criterias: [
                { name: "resource_types", type: "multi_select", value: [{ id: resourceType, name: resourceType.charAt(0).toUpperCase() + resourceType.slice(1) }] },
                { name: "states", type: "multi_select", value: [] },
                { name: "statuses", type: "multi_select", value: [{ id: status, name: status.charAt(0).toUpperCase() + status.slice(1) }] }
            ]
        }));

        let url = '';
        if (node.type === 'host' || node.data.general.type === 'host') {

            const details = createDetails(node.data.general.host_id, node.data.general.host_id, 'host');
            const encodedDetails = encodeURIComponent(JSON.stringify(details));
            const filter = createFilter('host', 'UP');
            url = `${baseUrl}?details=${encodedDetails}&filter=${filter}`;

        } else if (node.type === 'service' || node.data.general.type === 'service') {

            const details = createDetails(node.data.general.service_id, node.data.general.host_id, 'service');
            const encodedDetails = encodeURIComponent(JSON.stringify(details));
            const filter = createFilter('service', 'OK');
            url = `${baseUrl}?details=${encodedDetails}&filter=${filter}`;
        } else {
            return;
        }

        window.open(url, '_blank');
    },
    getInvalidState: (node) => {
        if (node.be_data === null) {
            switch (node.type) {
                case 'host':
                    if (node.data.general['host_id'] !== null) {
                        return {
                            invalid: true,
                            state: 1,
                            output: "Error",
                        }
                    }
                    break;
                case 'service':
                    if (node.data.general['service_id'] !== null) {
                        return {
                            invalid: true,
                            state: 1,
                            output: "Error",
                        }
                    }
                    break;
                case 'hostgroup':
                    if (node.data.general['group_id'] !== null) {
                        return {
                            invalid: true,
                            state: 1,
                            output: "Error",
                        }
                    }
                    break;
                case 'servicegroup':
                    if (node.data.general['group_id'] !== null) {
                        return {
                            invalid: true,
                            state: 1,
                            output: "Error",
                        }
                    }
                    break;
                case 'map':
                    if (node.data.general['map_id'] !== null) {
                        return {
                            invalid: true,
                            state: 1,
                            output: "Error",
                        }
                    }
                    break;
                default:
                    return {
                        invalid: false,
                        state: 0,
                        output: "Success",
                    }
            }
            return {
                invalid: false,
                state: 0,
                output: "Success",
            }
        } else {
            return {
                invalid: false,
                state: 0,
                output: "Success",
            }
        }
    },
    updateMultipleNodesProps: (nodes, nodesToModify, prop, value, isInData) => {
        let up = nodes;

        nodesToModify.forEach((nd) => {
            up = utilFunc.updateNodeProp(up, nd, prop, value, isInData);
        });

        return up;
    },
    replaceItem: (items, item, type) => {
        let copyItems = [...items];
        copyItems[(type === "node" ? item.data.index : item.index) - 1] = item;
        return copyItems;
    },
    /**
     * * PARAMS: (nodes array, prop name, replace value, Is inside data obj)
     * 
     * @param {*} nodes 
     * @param {*} prop 
     * @param {*} value 
     */
    updateAllNodeProps: (nodes, prop, value, isInData) => {
        return nodes.map((node) => {
            if (isInData) {
                let nodeData = { ...node.data };
                nodeData[prop] = value;

                return {
                    ...node,
                    data: nodeData
                }
            } else {
                let cp = { ...node };
                cp[prop] = value;

                return cp;
            }

        });
    },
    /**
     * 
     * Update single edge prop
     * 
     * @param {*} edge 
     * @param {*} prop 
     * @param {*} value 
     * @param {*} isInData 
     */
    updateEdgeProp: (edges, edgeToModify, prop, value, isInData) => {
        // Copy edges array
        let copyEdgesArr = [...edges];
        // Copy edge
        let edgeCopy = { ...copyEdgesArr[edgeToModify.index - 1] };

        if (!isInData) {
            edgeCopy[prop] = value;
            copyEdgesArr[edgeToModify.index - 1] = edgeCopy;
        }

        return copyEdgesArr;

    },
    getInOutTrafficData: (edg) => {
        const trafficData = {
            trafficIn: null,
            trafficOut: null,
            trafficInPercentage: null,
            trafficOutPercentage: null
        };

        const { perfdata, output } = edg.be_data;

        // Check for traffic data in `perfdata`
        if (perfdata) {
            const trafficInMatch = perfdata.match(/'traffic_in'=(\d+(\.\d+)?)b\/s/);
            const trafficOutMatch = perfdata.match(/'traffic_out'=(\d+(\.\d+)?)b\/s/);
            const trafficInPercentageMatch = perfdata.match(/'traffic_in_percentage'=(\d+(\.\d+)?)%/);
            const trafficOutPercentageMatch = perfdata.match(/'traffic_out_percentage'=(\d+(\.\d+)?)%/);

            trafficData.trafficIn = trafficInMatch ? (parseFloat(trafficInMatch[1]) / 1000000).toFixed(2) + 'Mb/s' : null;
            trafficData.trafficOut = trafficOutMatch ? (parseFloat(trafficOutMatch[1]) / 1000000).toFixed(2) + 'Mb/s' : null;
            trafficData.trafficInPercentage = trafficInPercentageMatch ? trafficInPercentageMatch[1] + '%' : null;
            trafficData.trafficOutPercentage = trafficOutPercentageMatch ? trafficOutPercentageMatch[1] + '%' : null;
        }

        // If no traffic data found in `perfdata`, fallback to `output`
        if (!trafficData.trafficIn || !trafficData.trafficOut || !trafficData.trafficInPercentage || !trafficData.trafficOutPercentage) {
            const pattern = /Traffic In : (\d+\.\d+(Kb\/s|Mb\/s|b\/s)) \((\d+\.\d+)%\), Traffic Out : (\d+\.\d+(Kb\/s|Mb\/s|b\/s)) \((\d+\.\d+)%\)/g;
            let match;
            while ((match = pattern.exec(output)) !== null) {
                if (!trafficData.trafficIn) trafficData.trafficIn = match[1];  // Traffic In value
                if (!trafficData.trafficOut) trafficData.trafficOut = match[4];  // Traffic Out value

                if (!trafficData.trafficInPercentage) trafficData.trafficInPercentage = match[3];  // Traffic In percentage
                if (!trafficData.trafficOutPercentage) trafficData.trafficOutPercentage = match[6];  // Traffic Out percentage
            }
        }

        // Return null if no traffic data is found
        return trafficData.trafficIn || trafficData.trafficOut ? trafficData : null;
    },
    getInOutTrafficState: (edge) => {
        const input = edge.be_data.perfdata;

        // Updated regex to correctly capture the value and thresholds
        const trafficMetrics = input.match(/'traffic_in'=(\d+\.?\d*)b\/s;0:(\d+);0:(\d+);.*?'traffic_out'=(\d+\.?\d*)b\/s;0:(\d+);0:(\d+)/);
        if (trafficMetrics) {
            const trafficIn = parseFloat(trafficMetrics[1]);
            const inWarningThreshold = parseFloat(trafficMetrics[2]);
            const inCriticalThreshold = parseFloat(trafficMetrics[3]);

            const trafficOut = parseFloat(trafficMetrics[4]);
            const outWarningThreshold = parseFloat(trafficMetrics[5]);
            const outCriticalThreshold = parseFloat(trafficMetrics[6]);

            let trafficInState = 0;
            if (trafficIn > inCriticalThreshold) {
                trafficInState = 2; // Critical
            } else if (trafficIn > inWarningThreshold) {
                trafficInState = 1; // Warning
            }

            let trafficOutState = 0;
            if (trafficOut > outCriticalThreshold) {
                trafficOutState = 2; // Critical
            } else if (trafficOut > outWarningThreshold) {
                trafficOutState = 1; // Warning
            }

            return {
                traffic_in: trafficInState,
                traffic_out: trafficOutState
            };
        } else {
            console.error("Failed to parse traffic metrics from input.");
            return {
                traffic_in: 0, // Default to Normal
                traffic_out: 0  // Default to Normal
            };
        }
    },
    getInOutStateColor: (edge, trafficIn, trafficOut) => {
        let inColor = "";
        let outColor = "";

        if (edge.data.general.type === "service" && trafficIn && trafficOut) {
            const trIn = trafficIn.split(" ")[2].replace(/[()]/g, '');
            const trOut = trafficOut.split(" ")[2].replace(/[()]/g, '');

            if (trIn > '0%' && trIn < '50%') {
                inColor = "#61B615";
            } else if (trIn > '50%' && trIn < '90%') {
                inColor = "#ff9a13";
            } else if (trIn > '90%') {
                inColor = "#DC143C";
            }

            if (trOut > '0%' && trOut < '50%') {
                outColor = "#61B615";
            } else if (trOut > '50%' && trOut < '90%') {
                outColor = "#ff9a13";
            } else if (trOut > '90%') {
                outColor = "#DC143C";
            }

        } else {
            // Handle if the edge is not a service or network interface
            inColor = edge.be_data ? LabelColors[edge.be_data.state] : "#ccc";
            outColor = edge.be_data ? LabelColors[edge.be_data.state] : "#ccc";
        }
        return [inColor, outColor];
    },
    getInOutLabelCords: (sx, sy, tx, ty, midX, midY) => {
        const m = (ty - sy) / (tx - sx);
        const b = sy - m * sx;

        var n_sx = (sx + midX) / 2;
        var n_sy = (sy + midY) / 2;
        var n_tx = (tx + midX) / 2;
        var n_ty = (ty + midY) / 2;

        return [
            [n_sx, n_sy],
            [n_tx, n_ty]
        ]
    },
    /**
     * 
     * @param {*} edges 
     * @param {*} prop 
     * @param {*} value 
     * @param {*} isInData 
     */
    updateAllEdgeProps: (edges, prop, value, isInData) => {
        return edges.map((edge) => {
            let object = { ...edge };
            object[prop] = value;
            return object;
        });
    },
    /**
     * 
     * @param {*} nodes 
     * @param {*} node 
     */
    reIndexEdges: (edges) => {
        let up = [];

        for (var i = 0; i < edges.length; i++) {
            up.push({
                ...edges[i],
                index: i + 1
            });
        }

        return up;
    },
    reIndexNodes: (nodes) => {
        let updatedNodes = [];

        for (var i = 0; i < nodes.length; i++) {
            // var newId = `${nodes[i].id.split('_')[0]}_${nodes[i].id.split('_')[1]}_${i + 1}`;
            updatedNodes.push({ ...nodes[i], data: { ...nodes[i].data, index: i + 1 } });
        }

        return updatedNodes;
    },
    /**
     * 
     * @param {*} node 
     * @returns 
     */
    fetchSingleItem: async (item, itemType) => {
        let type;

        if (itemType === "node") {
            type = item.type;
        } else {
            type = item.data.general.type;
        }

        switch (type) {
            case 'host':
                if (item.data.general.host_id) {
                    let resp = await axiosExpress.get('/hosts/find/' + `${item.data.general.host_id},${item.data.general.host_name}`);
                    if (!resp.data.be_data) {
                        if (item.be_data) {
                            const respRedo = await axiosExpress.get('/hosts/find/' + `${item.data.general.host_id},${item.be_data.name}`);
                            return {
                                invalid_object: true,
                                general_data: {
                                    host_name: item.be_data.name
                                },
                                ...respRedo.data
                            }
                        }
                    }
                    return resp.data;
                }
                break;
            case 'service':
                if (item.data.general.service_id) {
                    const resp = await axiosExpress.post('/services/find', {
                        host_name: item.data.general.host_name,
                        service_description: item.data.general.service_description
                    });
                    return resp.data;
                }
                break;
            case 'hostgroup':
                if (item.data.general.group_name) {
                    const resp = await axiosExpress.get('/host_groups/get_state/' + item.data.general.group_name);
                    return resp.data;
                }
                break;
            case 'servicegroup':
                if (item.data.general.group_name) {
                    const resp = await axiosExpress.get('/service_groups/get_state/' + item.data.general.group_name);
                    return resp.data;
                }
                break;
            case 'map':
                if (item.data.general.map_name) {
                    const resp = await axiosExpress.get('/maps/get/state/' + item.data.general.map_name);
                    return resp.data;
                }
                break;
            case 'metric':
                if (item.data.general.metric_id) {
                    const resp = await axiosExpress.get('/metrics/state/' + item.data.general.metric_id);
                    return resp.data;
                }
                break;
            default:
                return null;
        }

        return null;


    },
    /**
     * 
     * @param {*} type 
     * @param {*} position 
     * @param {*} nodeIndex 
     * @param {*} edgeIndex 
     * @returns 
     */
    generateNodeObject: (type, position, nodeIndex, edgeIndex) => {
        var node_id = generateNodeId();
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

        // EX: icon.cloud => icon is node type and cloud is icon
        let typeSplit = type.split('.');
        // Gloabl Node object: Edit this accordingly
        // Make sure object has a unique id
        let nodeObj = {
            id: node_id,
            type: typeSplit[1] ? typeSplit[0] : typeSplit[0], // If the type has dot notaion
            position,
            width: type === 'triangle' ? 123 : 50,
            height: type === 'triangle' ? 100 : 50,
            customData,
            data: {
                label: type,
                id: node_id,
                index: nodeIndex,
                general: generalData,
                appearance: appearanceData,
                labelProps: labelProps ?? null,
                status: { status: [] },
                labelData: labelData,
                action: {
                    url: null
                },
                icon: typeSplit[1] ? typeSplit[1] : null,
                locked: false
            },
            style: {
                zIndex: 1000
            },
            be_data: null,
            other_be_data: {
                services: []
            }
        };
        // Edge object for creating any edge
        let edgeObj = {
            "source": "",
            "target": "",
            "type": edgeTypes[type],
            "be_data": null,
            isConnectable: false,
            isValidConnection: false,
            isConnectableStart: false,
            customLink: true,
            "index": edgeIndex,
            "locked": false,
            "data": {
                "appearance": EdgeProps.appearance,
                "general": EdgeProps.general,
                "status": EdgeProps.status
            }
        }

        switch (type) {
            case 'uplink': {
                let node1 = {
                    ...nodeObj,
                    id: generateNodeId()
                };
                let node2 = {
                    ...nodeObj,
                    position: {
                        x: position.x + 75,
                        y: position.y - 75
                    },
                    data: {
                        ...nodeObj.data,
                        index: nodeIndex + 1
                    },
                    id: generateNodeId()
                }
                let edge = {
                    ...edgeObj,
                    id: `reactflow__edge-${generateNodeId()}`,
                    source: node1.id,
                    target: node2.id
                }
                return {
                    nodes: [
                        node1,
                        node2
                    ],
                    edges: [edge]
                };
            }
            case 'downlink': {
                //
                break;
            }
            case 'updownlink': {
                // Three nodes with two edges
                // First node
                let node1 = {
                    ...nodeObj,
                    id: generateNodeId()
                };
                // Middle node for moving the link
                let node2 = {
                    ...nodeObj,
                    position: {
                        x: position.x + 50,
                        y: position.y - 50
                    },
                    data: {
                        ...nodeObj.data,
                        index: nodeIndex + 1
                    },
                    id: generateNodeId()
                }
                // Final node
                let node3 = {
                    ...nodeObj,
                    position: {
                        x: position.x + 100,
                        y: position.y - 100
                    },
                    data: {
                        ...nodeObj.data,
                        index: nodeIndex + 2
                    },
                    id: generateNodeId()
                }
                // First edge connecting node1 and node2
                let edge1 = {
                    ...edgeObj,
                    id: `reactflow__edge-${generateNodeId()}`,
                    source: node1.id,
                    target: node2.id,
                    otherEdge: `reactflow__edge-${generateNodeId()}`,
                    customTwoWay: true, // Making this true will adjust the edge to get props
                    type: "ToEdge",

                }
                // First edge connecting node2 and node3
                let edge2 = {
                    ...edgeObj,
                    id: edge1.otherEdge, // Making bothe edges accecable 
                    source: node2.id,
                    target: node3.id,
                    otherEdge: edge1.id, // as a foriegn key
                    customTwoWay: true,
                    type: "FromEdge",
                    index: edgeIndex + 1,
                    interfaceLabelPos: {
                        inx: 0,
                        iny: 0,
                        outx: 0,
                        outy: 0
                    }
                }
                return {
                    nodes: [
                        node1,
                        node2,
                        node3
                    ],
                    edges: [
                        edge1,
                        edge2
                    ]
                }
            }
            default: {
                return {
                    nodes: [nodeObj],
                    edges: []
                };
            }
        }
    },
    generateNodeId: () => {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 15);
        const uniqueID = `${timestamp}-${random}`;

        return uniqueID;
    },
    getIconUrl: () => {
        let url = `http://${window.location.hostname}:4000`;
        return url;
    },
    getBaseUrl: () => {
        return `http://${window.location.hostname}/sipmon`;
    },
    edgeExists: (params, edges) => {
        const edgs = edges.filter((edge) => (edge.source === params.source && edge.target === params.target) || (edge.source === params.target && edge.target === params.source));
        return edgs.length === 0;
    },
    getDateTime: (hash) => {
        const date = new Date(hash * 1000);
        return `${date.toLocaleDateString()} | ${date.toLocaleTimeString()}`;
    },
    getNextCheck: (hash) => {
        const period = 18000; // In ms
        const date = new Date((hash * 1000) + period);
        return `${date.toLocaleDateString()} | ${date.toLocaleTimeString()}`;
    },
    generateGeoJson: () => {
        return {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [125.6, 10.1]
            },
            "properties": {
                "name": "Dinagat Islands"
            }
        }

    }
}

export default utilFunc;