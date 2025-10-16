import React, {
    useState,
    useEffect,
} from 'react';
import ReactFlow, {
    ReactFlowProvider,
    useNodesState,
    useEdgesState,
    Panel
} from 'reactflow';
import Card from '@mui/material/Card';
import '../index.css';
import './dashboardview.css';
import nodeTypes from './NodeTypes.js';
import edgeTypes from './EdgeTypes.js';
import { useLocation } from 'react-router-dom';
import { axiosExpress } from './api.js';
import 'reactflow/dist/style.css';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import RefreshIcon from '@mui/icons-material/Refresh';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

import NodeContextCard from './Nodes/NodeContextCard';
import EdgeContextCard from './Edges/contexts/EdgeContextCard';

import { useTheme } from '@emotion/react';
import { Typography, Tooltip } from '@mui/material';

import utils from './utils/func.js';

function useLocationQuery() {
    const { search } = useLocation();
    return React.useMemo(() => new URLSearchParams(search), [search]);
}

export default function DashboardView() {
    const [reactFlowKey, setReactFlowKey] = useState(0);
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [map, setMap] = useState(null);
    const [openEdgeDrawer, setOpenEdgeDrawer] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [error, setError] = useState(null);
    const [edgeMenuOpen, setEdgeMenuOpen] = useState(false);
    const [hoveredEdge, setHoveredEdge] = useState(null);
    const [soundAlert, setSoundAlert] = useState(false);
    const [edgeContextOpen, setEdgeContextOpen] = useState(false);
    const [nodeContextOpen, setNodeContextOpen] = useState(false);
    const [mainMenuOpen, setMainMenuOpen] = useState(false);
    const [edgeContextPosition, setEdgeContextPosition] = useState({ x: 0, y: 0 });
    const [nodeContextPosition, setNodeContextPosition] = useState({ x: 0, y: 0 });
    const [edgeContextKey, setEdgeContextKey] = useState(1);
    const [nodeContextKey, setNodeContextKey] = useState(1);
    const [hoveredTimeCount, setHoverdTimeCount] = useState(null);
    const [hoveredNode, setHoverdNode] = useState(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const [breadCrumbs, setBreadCrumbs] = useState(window.history.state.visited ? window.history.state.visited : []);
    const [allDbMaps, setAllDbMaps] = useState([]);
    const [currentMap, setCurrentMap] = useState(null);
    const [eventLog, setEventLog] = useState([]);
    const [currentLog, setCurrentLog] = useState(0);
    const [anchorEl, setAnchorEl] = React.useState(null);

    const open = Boolean(anchorEl);

    const theme = useTheme();
    const query = useLocationQuery();
    const queryParams = new URLSearchParams(window.location.search);

    const map_id = queryParams.get("view");

    async function fetchMap(mapID) {
        setNodes([]);
        setReactFlowKey(reactFlowKey + 1);

        const loadingNode = {
            id: 'loading-node',
            type: 'loader',
            position: { x: -10, y: 0 },
            expandParent: true
        };

        setNodes((nds) => nds.concat(loadingNode));

        try {
            const requests = [
                axiosExpress.get(`/maps/fetch/${mapID}`),
                axiosExpress.get('/maps/acl/all_db?filter=KM'),
            ]

            const [response, allMaps] = await Promise.all(requests);

            setAllDbMaps(allMaps.data.map(map => {
                return {
                    label: map.map_name,
                    value: map.map_id
                }
            }));

            setCurrentMap({ label: response.data.map.title, value: response.data.map.id });

            const data = response.data;

            const fetchedEdges = data.map.edges;
            const fetchedNodes = data.map.nodes;

            // Remove loading node and reset flow
            setNodes([]);
            setReactFlowKey(reactFlowKey + 2);

            setMap(data.map);
            handleBreadcrumbs(data.map.id, data.map.title);

            if (data.map.nodes && data.map.edges) {
                setNodes(fetchedNodes);
                setEdges(fetchedEdges);
                const events = utils.getEventLog(fetchedNodes, fetchedEdges);
                setEventLog(events);
            } else {
                throw new Error("Broker connection error!");
            }

        } catch (error) {
            setError(error?.message ?? 'Broker connection error');
            console.error('Error fetching data:', error);
        }
    }

    // This function should only run once
    // Only on initial map cron
    function initAlarm(nds) {
        nds.forEach((nd) => {
            soundAlarm(nd);
        });
    }

    function playAlertAudio() {
        var audio = document.getElementById('criticalAudio');
        // Audio won't play unless the user interacted with browser
        audio.play();
    }

    function playWarningAudio() {
        var audio = document.getElementById('warningAudio');
        // Audio won't play unless the user interacted with browser
        audio.play();
    }

    function playSuccessAudio() {
        var audio = document.getElementById('successAudio');
        // Audio won't play unless the user interacted with browser
        audio.play();
    }

    function soundAlarm(nd) {
        const type = nd.type;
        if (!nd.be_data) return;
        // Check for each node type for states
        switch (type) {
            case 'host':
                if (nd.be_data.state == "1") {
                    playAlertAudio();
                } else if (nd.be_data.state == "2") {
                    playWarningAudio();
                }
                break;
            case 'service':
                if (nd.be_data.state == "2") {
                    playAlertAudio();
                } else if (nd.be_data.state == "1") {
                    playWarningAudio();
                }
                break;
            case 'hostgroup':
                if (nd.be_data.state == "1") {
                    playAlertAudio();
                } else if (nd.be_data.state == "2") {
                    playWarningAudio();
                }
                break;
            case 'servicegroup':
                if (nd.be_data.state == "2") {
                    playAlertAudio();
                } else if (nd.be_data.state == "1") {
                    playWarningAudio();
                }
                break;
            case 'map':
                if (nd.be_data.state == "1") {
                    playAlertAudio();
                } else if (nd.be_data.state == "2") {
                    playWarningAudio();
                }
                break;
        }
    }

    // Play success sound if the state changed to ok from any other state
    function stateChangedAlarm(fetchedNodes, olderNodes) {
        // Get states other than ok
        let otherThanOkNodes = olderNodes.map((nd) => {
            if (nd.be_data) {
                if (nd.be_data.state != "0") {
                    return nd;
                }
            }
        });

        // Get all ok nodes
        let okNodes = olderNodes.map((nd) => {
            if (nd.be_data) {
                if (nd.be_data.state == "0") {
                    return nd;
                }
            }
        });

        // Remove undefineds
        otherThanOkNodes = otherThanOkNodes.filter((nd) => nd !== undefined);
        okNodes = okNodes.filter((nd) => nd !== undefined);

        // Check if the state changed to OK
        otherThanOkNodes.forEach((nd) => {
            let fnd = fetchedNodes.find((node) => node.id == nd.id);
            if (fnd) {
                if (fnd.be_data) {
                    if (fnd.be_data.state == "0") {
                        // Play success sound
                        playSuccessAudio();
                        // If the state is changed from previous state
                        // Alrm sound will play accordingly
                    } else if (fnd.be_data.state != nd.be_data.state) {
                        soundAlarm(fnd);
                    }
                }
            }
        });

        // Need to check if ok node has changed to other state 
        okNodes.forEach((nd) => {
            let fnd = fetchedNodes.find((node) => node.id == nd.id);
            if (fnd) {
                if (fnd.be_data) {
                    soundAlarm(fnd);
                }
            }
        });
    }

    const mapCronJob = async (initial_load) => {
        try {

            const queryString = window.location.search;

            const urlParams = new URLSearchParams(queryString);

            const map_id = urlParams.get("view");

            // Abort if no map_id found in url
            if (!map_id) return;

            const response = await axiosExpress.post(`/maps/ref/cron`, {
                nodes: reactFlowInstance.getNodes().filter((node) => node.type !== "loader"),
                edges: reactFlowInstance.getEdges(),
                map_id
            });

            const data = response.data;

            const fetchedEdges = data.edges;
            const fetchedNodes = data.nodes;

            let copyNodesArr = reactFlowInstance.getNodes();
            let copyEdgesArr = reactFlowInstance.getEdges();

            // Sync data with nodes
            for (var i = 0; i < copyNodesArr.length; i++) {
                // Get existing node
                var existingNode = copyNodesArr[i];
                // Node from newly fetched data
                var fetchedNode = fetchedNodes[existingNode.data.index - 1];
                // If it's an already added node
                if (fetchedNode) {
                    copyNodesArr[i] = {
                        ...existingNode,
                        be_data: fetchedNode.be_data,
                        other_be_data: fetchedNode.other_be_data
                    }
                }
            }

            // Sync data with edges
            for (i = 0; i < copyEdgesArr.length; i++) {
                // Get existing node
                var existingEdge = copyEdgesArr[i];
                // Node from newly fetched data
                var fetchedEdge = fetchedEdges[existingEdge.index - 1];
                // If it's an already added node
                if (fetchedEdge) {
                    copyEdgesArr[i] = {
                        ...existingEdge,
                        be_data: fetchedEdge.be_data,
                        other_be_data: fetchedEdge.other_be_data
                    }
                }
            }

            // Check for ok state changes
            stateChangedAlarm(fetchedNodes, reactFlowInstance.getNodes());

            // Set nodes and edges
            setNodes(copyNodesArr);
            setEdges(copyEdgesArr);

            // Update event log
            const events = utils.getEventLog(copyNodesArr, copyEdgesArr);
            setEventLog(events);

            // Init alarm
            if (initial_load) {
                //initAlarm(copyNodesArr);
            }

        } catch (error) {
            console.error('Error in map cron job:', error);
        }
    }

    useEffect(() => {
        // Init cron job
        if (reactFlowInstance !== null) {
            var count = 1;
            const MAP_CRON_JOB = setInterval(() => {
                mapCronJob(count > 1 ? false : true);
                count = count + 1;
            }, 15000); // 15 seconds

            return () => clearInterval(MAP_CRON_JOB);
        }
    }, [reactFlowInstance]);

    useEffect(() => {
        fetchMap(map_id);
    }, []);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentLog((prevIndex) => {
                const newIndex = (prevIndex + 1) % (eventLog.length || 1); 
                return newIndex;
            });
        }, 3000);

        return () => clearInterval(intervalId);
    }, [eventLog.length]);

    const handleCloseMenu = () => {
        setMenuOpen(false);
        setEdgeMenuOpen(false);
        setEdgeContextOpen(false);
        setMainMenuOpen(false);
        setNodeContextOpen(false);
        setHoverdNode(null);
        setHoveredEdge(null);
    };

    // Handle any logic when the user hover a node
    function handleNodeHover(event, node) {
        if (hoveredNode !== null) return;
        // Node be_data cannot be null
        if (node.be_data !== null) {
            // Open node context
            setHoverdNode(node);
            setNodeContextPosition({ x: event.clientX, y: event.clientY });
            setNodeContextOpen(true);
            setNodeContextKey(nodeContextKey + 1);
        }
    }
    // Handle any logic when the user hover a edge
    function handleEdgeHover(event, edge) {
        // This condition will stop avoid unnessary context popups 
        // even when user hoover handle or other edge comps
        // Also will check if the edge is locked or not 
        if (edge.be_data !== null) {
            if (!event.target.classList.contains("react-flow__edgeupdater") && edge.locked) {
                setEdgeContextPosition({ x: event.clientX, y: event.clientY });
                setHoveredEdge(edge);
                setEdgeContextOpen(true);
                setEdgeContextKey(edgeContextKey + 1);
            }
        }
    }
    // Inititalizing the js interval for hover events on node and edge
    // Making the context popup late whenever user hover a Node or an Edge
    function initHoverTimer(event, item, type) {
        if (hoveredTimeCount) {
            clearHoverTimer();
        }
        // Define how much time should wait before showing popup context
        const latePopUpBy = 1000;
        // Clear timer if exists before init
        clearHoverTimer();
        // Setting hovered time. If the user stays on the node 
        // it should show the context sudden move over a node shoudn't trigger the context
        let hoveredTime = 0;
        // Create an interval with 10ms time period
        const HoverTimeCount = window.setInterval(() => {
            hoveredTime += 10;
            // If the hovered time is above {latePopUpBy} show context
            if (hoveredTime > latePopUpBy) {
                if (type == "node") {
                    handleNodeHover(event, item);
                } else {
                    handleEdgeHover(event, item);
                }
                clearInterval(HoverTimeCount);
            }
        }, 10);
        // Set state for hoverdTime
        setHoverdTimeCount(HoverTimeCount);
    }

    // Clear hover time interval
    function clearHoverTimer() {
        if (hoveredTimeCount) {
            clearInterval(hoveredTimeCount);
            setHoverdTimeCount(null);
        }
    }

    function handleBreadcrumbs(map_id, map_name) {
        const url = new URL(location);
        let h = window.history.state;
        let updatedBreadcrumbs = [];
        url.searchParams.set("view", map_id);

        if (!h.visited) {
            window.history.pushState({
                visited: [
                    {
                        map_id: map_id,
                        map_name: map_name
                    }
                ]
            }, "", url);
        } else {
            h.visited = h.visited.filter((m) => m.map_id !== map_id);
            h.visited.push({
                map_id: map_id,
                map_name: map_name
            });
            updatedBreadcrumbs = h.visited;
            window.history.pushState(h, "", url);
        }
        setBreadCrumbs(updatedBreadcrumbs);
    }

    const handleNodeClick = (event, node) => {
        // Check if the event target is an <img> element
        if (event.target.tagName.toLowerCase() !== 'img' && event.target.tagName.toLowerCase() !== 'path') {
            return;
        }
        // On Map node clicks, 
        //- need to render the map inside this react flow
        // Only happens on Map nodes click. 

        // For now keep this in module
        if (node.type == "map") {
            if (node.data.general.map_id) {
                reRenderNewMap(node.data.general.map_id, node.data.general.map_name, "in_map");
            }
        } else if ((node.type == "host" || node.type == "service") && node.data.general.host_name != null) {
            // if (window.confirm("Do you want to redirect to the node details page?")) {
            utils.redirectNodeDetails(node);
            // }
        }
    }

    const handleEdgeClick = (event, edge) => {
        if (edge.type == "ToEdge" || edge.type == "FromEdge" || edge.type == "TwoWayEdge") {
            // if (window.confirm("Do you want to redirect to the edge details page?")) {
            utils.redirectNodeDetails(edge);
            // }
        }
    }

    function reRenderNewMap(map_id, map_name, type) {
        const url = new URL(location);
        let h = window.history.state;
        setCurrentMap({
            value: map_id,
            label: map_name
        });

        url.searchParams.set("view", map_id);

        if (!h.visited) {
            window.history.pushState({
                visited: [
                    {
                        map_id: map_id,
                        map_name: map_name
                    }
                ]
            }, "", url);
        } else {
            if (type == "breadcrumb") {
                const index = h.visited.map(m => m.map_id).indexOf(map_id);
                h.visited = h.visited.slice(0, index + 1);
                window.history.pushState(h, "", url);

                setBreadCrumbs(h.visited);

            } else {
                handleBreadcrumbs(map_id, map_name);
            }
        }
        setEventLog([]);
        setCurrentLog(0);
        // Fetch map
        fetchMap(map_id);
    }

    function handleFullScreen() {
        const reactFlowDashboardContainer = document.getElementById('reactFlowDashboardContainer');
        reactFlowDashboardContainer.requestFullscreen();
    }

    if (error) {
        return (
            <div style={{ padding: "15px" }}>
                <Alert severity="error">
                    {error}
                </Alert>
            </div>
        )
    }

    return (
        <div
            id='reactFlowDashboardContainer'
            style={{
                padding: '12px',
                backgroundColor: theme.palette.background.default,
            }}>
            {map ?
                <Card
                    sx={{
                        marginTop: '10px',
                        marginBottom: '22px',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '8px 12px'
                    }}>
                    <Typography variant='h6'>Dashboard</Typography>
                    {breadCrumbs.length == 0 ?
                        <Tooltip title={"Refresh"}>
                            <span
                                style={{ display: 'flex', alignItems: 'center' }}
                                key={map.map_id}>
                                <ChevronRightIcon sx={{ marginLeft: '5px', marginRight: '5px' }} />
                                <Typography
                                    variant='body1'
                                    sx={{
                                        color: "#fff",
                                        background: "#051f3d",
                                        padding: "1px 10px",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        borderRadius: "35px"
                                    }}
                                    onClick={() => reRenderNewMap(map.id, map.title, "breadcrumb")}>
                                    {map.title} <span style={{ marginLeft: '5px', display: "flex" }}><RefreshIcon fontSize="small" /></span>
                                </Typography>
                            </span>
                        </Tooltip> : null}
                    {breadCrumbs.slice(0, 2).map((brd) => {
                        return (
                            <Tooltip title="Refresh">
                                <span
                                    style={{ display: 'flex', alignItems: 'center' }}
                                    key={brd.map_id}>
                                    <ChevronRightIcon sx={{ marginLeft: '5px', marginRight: '5px' }} />
                                    <Typography
                                        variant='body1'
                                        sx={{
                                            color: "#fff",
                                            background: "#051f3d",
                                            padding: "1px 10px",
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            borderRadius: "35px"
                                        }}
                                        onClick={() => reRenderNewMap(brd.map_id, brd.map_name, "breadcrumb")}>
                                        {brd.map_name} <span style={{ marginLeft: '5px', display: "flex" }}><RefreshIcon fontSize="small" /></span>
                                    </Typography>
                                </span>
                            </Tooltip>
                        )
                    })}
                    {breadCrumbs.slice(2).length > 0 ?
                        <>
                            <IconButton
                                aria-controls={open ? 'basic-menu' : undefined}
                                aria-haspopup="true"
                                aria-expanded={open ? 'true' : undefined}
                                onClick={(event) => setAnchorEl(event.currentTarget)}
                            >
                                <MoreHorizIcon />
                            </IconButton>
                            <Menu
                                id="basic-menu"
                                anchorEl={anchorEl}
                                open={open}
                                onClose={() => setAnchorEl(null)}
                                MenuListProps={{
                                    'aria-labelledby': 'basic-button',
                                }}
                            >
                                {breadCrumbs.slice(2).map((brd) => {
                                    return (
                                        <MenuItem
                                            onClick={() => reRenderNewMap(brd.map_id, brd.map_name, "breadcrumb")}>
                                            {brd.map_name}
                                        </MenuItem>
                                    )
                                })}
                            </Menu>
                        </> : null}
                    {eventLog.length > 0 && eventLog[currentLog] ?
                        <Typography
                            key={eventLog[currentLog]['message']}
                            className="animate__animated animate__fadeInDown"
                            sx={{
                                marginLeft: 'auto',
                                textAlign: 'center',
                                backgroundColor: eventLog[currentLog]['color'],
                                color: "#fff",
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '14px'
                            }}>{eventLog[currentLog]['message']}</Typography> : null}
                    <Autocomplete
                        disablePortal
                        options={allDbMaps}
                        value={currentMap}
                        onChange={(event, newValue) => {
                            reRenderNewMap(newValue.value, newValue.label, "breadcrumb");
                        }}
                        size="small"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                padding: '3px !important',
                                fontSize: '14px',
                            },
                            width: '150px',
                            marginLeft: 'auto',
                            paddingBottom: '5px',
                            marginRight: '5px',
                        }}
                        renderInput={(params) => <TextField {...params} />}
                    />
                </Card>
                : null}
            <div style={{
                minHeight: '85vh',
                overflow: 'hidden',
                borderRadius: '5px',
                border: `2px solid ${theme.palette.text.secondary}`,
            }}>
                <ReactFlowProvider>
                    <ReactFlow
                        key={reactFlowKey}
                        nodes={nodes}
                        edges={edges}
                        elementsSelectable={false}
                        nodesConnectable={false}
                        nodesDraggable={false}
                        zoomOnScroll={true}
                        panOnScroll={true}
                        zoomOnPinch={true}
                        onInit={(reactFlowInstance) => {
                            setReactFlowInstance(reactFlowInstance);
                        }}
                        preventScrolling={true}
                        zoomOnDoubleClick={true}
                        panOnDrag={true}
                        nodeTypes={nodeTypes}
                        edgeTypes={edgeTypes}
                        connectionMode="loose"
                        onNodeClick={handleNodeClick}
                        onEdgeClick={handleEdgeClick}
                        onEdgeMouseEnter={(event, edge) => {
                            // Init timer
                            initHoverTimer(event, edge, "edge");
                        }}
                        onEdgeMouseLeave={(event, edge) => {
                            clearHoverTimer();
                        }}
                        onNodeMouseLeave={(event, node) => {
                            // Clear interval when user leave node
                            clearHoverTimer();
                        }}
                        onNodeMouseEnter={(event, node) => {
                            // Init timer
                            //initHoverTimer(event, node, "node");
                        }}
                        fitView
                    >
                        <Panel position="top-left">
                            <IconButton onClick={handleFullScreen}>
                                <FullscreenIcon />
                            </IconButton>
                        </Panel>
                    </ReactFlow>
                </ReactFlowProvider>
            </div>
            {hoveredEdge ?
                <EdgeContextCard
                    open={edgeContextOpen}
                    onClose={handleCloseMenu}
                    key={edgeContextKey}
                    onMouseLeave={(event) => {
                        setHoveredEdge(null);
                        setEdgeContextOpen(false);
                        setEdgeContextPosition({ x: 0, y: 0 });
                    }}
                    anchorEl={
                        document.body
                    }
                    anchorReference="anchorPosition"
                    anchorPosition={
                        {
                            top: edgeContextPosition.y,
                            left: edgeContextPosition.x
                        }
                    }
                    handleEdit={(edge) => {
                        handleCloseMenu();
                        setEdgeToModify(edge);
                        setEdgeMenuOpen(false);
                        setOpenEdgeDrawer(true);
                    }}
                    unlockEdge={() => { }}
                    edge={hoveredEdge}
                /> : null}
            {hoveredNode ?
                <NodeContextCard
                    open={nodeContextOpen}
                    onClose={handleCloseMenu}
                    key={nodeContextKey}
                    onMouseLeave={(event) => {
                        setHoveredEdge(null);
                        setEdgeContextOpen(false);
                        setEdgeContextPosition({ x: 0, y: 0 });
                    }}
                    anchorEl={
                        document.body
                    }
                    anchorReference="anchorPosition"
                    anchorPosition={
                        {
                            top: nodeContextPosition.y,
                            left: nodeContextPosition.x
                        }
                    }
                    unlockNode={() => { }}
                    node={hoveredNode}
                /> : null}
            <audio id="criticalAudio" autoplay>
                <source src="sounds/alert.mp3" type="audio/mp3" />
            </audio>
            <audio id="warningAudio" autoplay>
                <source src="sounds/warning-sound.mp3" type="audio/mp3" />
            </audio>
            <audio id="successAudio" autoplay>
                <source src="sounds/success-sound.mp3" type="audio/mp3" />
            </audio>
        </div>
    )
}
