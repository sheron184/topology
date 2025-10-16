import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import '../../assets/nodes.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import { getIconName } from "./utils/index";
import utilFunc from "../utils/func.js";
import { Paper } from "@mui/material";
import Skeleton from '@mui/material/Skeleton';
import BlurOnIcon from '@mui/icons-material/BlurOn';
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

let api_url = utilFunc.getIconUrl();

// Image icons
import ServiceIcon from '../../../../../public/assets/images/nodes/service.png';
import ServiceContext from '../Contexts/ServiceContext.js';

const customHandleStyles = {
    border: '1px solid #222',
    borderRadius: 2,
    width: '8px',
    height: '8px',
    bottom: '-5%',
    backgroundColor: '#ccc',
    opacity: 0,
    zIndex: 1
}

const LabelColors = {
    "0": "#61B615",
    "1": "#DC143C",
    "2": "#DC0303",
    "3": "blue",
    "4": "gray"
}

const Service = ({ data, selected }) => {
    const nodeRef = useRef(null);
    const handleRef = useRef(null);
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(node.width);
    const [contextMouseOver, setContextMouseOver] = useState(false);
    const [mouseOver, setMouseOver] = useState(false);
    const [height, setHeight] = useState(node.height);
    const [animateClass, setAnimateClass] = useState('');
    const [labelStateColor, setLabelStateColor] = useState("#676768");
    const [label, setLabel] = useState(data.label);
    const [nodeKey, setNodeKey] = useState(1);
    const [queryEnabled, setQueryEnabled] = useState(false);
    const [iconImage, setIconImage] = useState(data.appearance.iconSet === null ? ServiceIcon : data.appearance.iconSet);
    const [hoverd, setHoverd] = useState(false);
    const [invalidObject, setInvalidObject] = useState(false);
    const [currentBeData, setCurrentBeData] = useState(null);

    const handleHover = () => {
        !data.labelData.enabled && setHoverd(true);
        setMouseOver(true);
    }

    const handleMouseLeave = () => {
        !data.labelData.enabled && setHoverd(false);
        setTimeout(() => {
            setMouseOver(false);
        }, 275);
    }

    const handleResize = (event, params) => {
        var divWidth = params.width;
        var divHeight = params.height;

        setHeight(divHeight);
        setWidth(divWidth);
    }

    async function updateBeData() {
        if (node.be_data) {
            setLabelStateColor(States.service[node.be_data.state].color)
            setInvalidObject(false);

            if (data.appearance.iconSet !== null && States.service[node.be_data.state].state !== 'PENDING') {
                var name = await getIconName(data, node.be_data);
                setIconImage(name);
            }

            if (node.be_data.state == "1" || node.be_data.state == "2") {
                setAnimateClass("animate__heartBeat");
            }
        } else {
            const invalidState = utilFunc.getInvalidState(node);
            setInvalidObject(invalidState.invalid);
            if (invalidState.invalid) {
                setIconImage(data.appearance.iconSet === null ? HostIcon : data.appearance.iconSet);
            }
        }
    }

    useEffect(() => {
        setLabel(data.general.service_description !== null ? data.general.service_description : node.type);
        setIconImage(data.appearance.iconSet === null ? ServiceIcon : data.appearance.iconSet);

        updateBeData();

        if (data.general.service_id === null && data.general.host_id !== null) {
            setLabelStateColor("#676768")
        }
    }, [data]);

    useEffect(() => {
        // Ignore soft state state_type = 0
        // Only update on hard state changes state_type = 1
        if (node.be_data) {
            // Soft state
            if (node.be_data.state_type === 0) {
                delete node.be_data.state;
                node.be_data.state = currentBeData ? currentBeData.state : node.be_data.state;
            }
        }
        setCurrentBeData(node.be_data);
        updateBeData();
    }, [node]);

    return (

        <>
            {node.be_data || invalidObject ?
                <NodeToolbar
                    onMouseEnter={() => setContextMouseOver(true)}
                    onMouseLeave={() => setContextMouseOver(false)}
                    isVisible={mouseOver || contextMouseOver}
                    align="start"
                    position={"bottom"}>
                    <Paper sx={{ padding: '12px' }}>
                        {!invalidObject ?
                            <ServiceContext
                                item={node}
                                beData={node.be_data}
                                type="node"
                                handleEdit={() => { }} /> : <InvalidObjectContext node={node} />}
                    </Paper>
                </NodeToolbar> : null}
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}
                ref={nodeRef}
                key={nodeKey}
                className={`animate__animated ${animateClass} animate__repeat-1`}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}>
                {data.general.service_id !== null && queryEnabled ?
                    <Skeleton variant="rounded" width={node.width} height={node.height} animation="wave" /> :
                    <>
                        {data.appearance.iconSet ?
                            <>
                                <img
                                    src={data.appearance.iconSet !== null ? `${api_url}/${data.appearance.iconDir}/${iconImage}` : iconImage}
                                    alt={data.label}
                                    style={{ width: width, height: height, opacity: invalidObject ? 0.3 : 1 }}
                                />
                            </>
                            : <BlurOnIcon fontSize="large" />}

                        <div style={{
                            position: 'absolute',
                            bottom: '-22px',
                            opacity: invalidObject ? 0.3 : 1,
                        }}>
                            {hoverd ?
                                <Typography
                                    variant="body1"
                                    sx={{
                                        textAlign: "center",
                                        lineHeight: "1.0",
                                        fontSize: "8px",
                                        color: "#fff",
                                        background: labelStateColor,
                                        fontWeight: "bold",
                                        marginLeft: "auto",
                                        width: 'max-content',
                                        marginRight: "auto",
                                        padding: "2px 3px",
                                        borderRadius: "3px",
                                    }}>
                                    {label}
                                </Typography>
                                :
                                <>
                                    {data.labelData.enabled ?
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                textAlign: 'center',
                                                background: labelStateColor,
                                                borderRadius: '3px',
                                                width: 'max-content',
                                                fontSize: '0.4rem',
                                                padding: '0px 3px',
                                            }}>
                                            {data.labelData.custom ? data.labelData.value : (data.general.service_description ?? node.type)}
                                        </Typography>
                                        : null
                                    }
                                </>
                            }
                        </div>
                    </>}
                <Handle
                    ref={handleRef}
                    id={`${data.id}.right2`}
                    type="source"
                    style={{ opacity: 0 }}
                    position="bottom"
                    isConnectable={false} />
            </div>
        </>

    );
}

export default Service;