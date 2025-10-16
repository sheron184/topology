import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import '../nodes.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import { getIconName } from "./utills/index";
import utilFunc from "../utils/func.js";
import { Paper } from "@mui/material";
import BlurCircularIcon from '@mui/icons-material/BlurCircular';
import ServiceGroupContext from '../Contexts/ServiceGroupContext.js';
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

// Image icons
import ServiceGroupIcon from '../../../../../public/assets/images/nodes/servicegroup.png';
let api_url = utilFunc.getIconUrl();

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

const ServiceGroup = ({ data, selected }) => {
    const nodeRef = useRef(null);
    const handleRef = useRef(null);
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(node.width);
    const [height, setHeight] = useState(node.height);
    const [contextMouseOver, setContextMouseOver] = useState(false);
    const [mouseOver, setMouseOver] = useState(false);
    const [labelStateColor, setLabelStateColor] = useState("#676768");
    const [label, setLabel] = useState(data.label);
    const [animateClass, setAnimateClass] = useState('');
    const [nodeKey, setNodeKey] = useState(1);
    const [queryEnabled, setQueryEnabled] = useState(false);
    const [iconImage, setIconImage] = useState(data.appearance.iconSet === null ? ServiceGroupIcon : data.appearance.iconSet);
    const [hoverd, setHoverd] = useState(false);
    const [invalidObject, setInvalidObject] = useState(false);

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

    useEffect(() => {
        setLabel(data.general.group_name !== null ? data.general.group_name : node.type);
        setIconImage(data.appearance.iconSet === null ? ServiceGroupIcon : data.appearance.iconSet);

        updateBeData();
    }, [data, node]);

    async function updateBeData() {
        if (node.be_data) {
            setLabelStateColor(States.service[node.be_data.state].color)
            setInvalidObject(false);

            if (data.appearance.iconSet !== null) {
                var name = await getIconName(data, node.be_data, node.type);
                setIconImage(name); 
            }

            if (node.be_data.state == "1") {
                setAnimateClass("animate__flash");
            } else if (node.be_data.state == "2") {
                setAnimateClass('animate__heartBeat');
            } else {
                setAnimateClass('');
            }
        } else {
            const invalidState = utilFunc.getInvalidState(node);
            setInvalidObject(invalidState.invalid);
            setIconImage(data.appearance.iconSet ? `${data.appearance.iconSet}` : ServiceGroupIcon);
            setLabelStateColor("#676768");
            setAnimateClass("");
        }
    }

    useEffect(() => {
        updateBeData();
    }, []);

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
                            <ServiceGroupContext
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
                className={`animate__animated ${animateClass} animate__repeat-3`}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}>
                <>
                    {data.appearance.iconSet ?
                        <>
                            <img
                                src={data.appearance.iconSet !== null ? `${api_url}/${data.appearance.iconDir}/${iconImage}` : iconImage}
                                alt={data.label}
                                style={{ width: width, height: height, opacity: invalidObject ? 0.3 : 1 }}
                            />
                        </>
                        : <BlurCircularIcon fontSize="large" />}

                    <div style={{
                        position: 'absolute',
                        bottom: '-22px',
                        opacity: invalidObject ? 0.3 : 1,
                        minWidth: '90px',
                    }}>
                        {hoverd ?
                            <Typography
                                variant="body1"
                                sx={{
                                    textAlign: 'center',
                                    lineHeight: '1.0',
                                    fontSize: '6px',
                                    color: '#fff',
                                    background: labelStateColor,
                                    width: 'fit-content',
                                    marginLeft: 'auto',
                                    marginRight: 'auto',
                                    padding: '2px 3px',
                                    borderRadius: '3px',
                                }}>
                                {label}
                            </Typography>
                            :
                            <>
                                {data.labelData.enabled ?
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            textAlign: 'center',
                                            lineHeight: '1.0',
                                            fontSize: '6px',
                                            color: '#fff',
                                            background: labelStateColor,
                                            width: 'fit-content',
                                            marginLeft: 'auto',
                                            marginRight: 'auto',
                                            padding: '2px 3px',
                                            borderRadius: '3px',
                                        }}>
                                        {data.labelData.custom ? data.labelData.value : (data.general.group_name ?? node.type)}
                                    </Typography>
                                    : null
                                }
                            </>
                        }
                    </div>
                </>
                <Handle
                    ref={handleRef}
                    type="source"
                    id={`${data.id}.right2`}
                    style={{ opacity: 0 }}
                    position="bottom"
                    isConnectable={false} />
            </div>
        </>
    );
}

export default ServiceGroup;