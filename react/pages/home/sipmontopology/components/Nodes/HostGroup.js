import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import '../nodes.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import { getIconName } from "./utills/index";
import utilFunc from "../utils/func.js";
import { Paper } from "@mui/material";
import BusinessIcon from '@mui/icons-material/Business';
import HostGroupContext from "../Contexts/HostGroupContext.js";
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

// Image icons
import HostGroupIcon from '../../../../../public/assets/images/nodes/hostgroup.png';
let api_url = utilFunc.getIconUrl();

const HostGroup = ({ data, selected }) => {
    const nodeRef = useRef(null);
    const handleRef = useRef(null);
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(node.width);
    const [contextMouseOver, setContextMouseOver] = useState(false);
    const [mouseOver, setMouseOver] = useState(false);
    const [height, setHeight] = useState(node.height);
    const [labelStateColor, setLabelStateColor] = useState("#676768");
    const [label, setLabel] = useState(data.label);
    const [animateClass, setAnimateClass] = useState('');
    const [queryEnabled, setQueryEnabled] = useState(false);
    const [nodeKey, setNodeKey] = useState(1);
    const [iconImage, setIconImage] = useState(data.appearance.iconSet === null ? HostGroupIcon : data.appearance.iconSet);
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

    async function updateBeData() {
        if (node.be_data) {
            setLabelStateColor(States.host[node.be_data.state].color);
            setInvalidObject(false);

            if (data.appearance.iconSet !== null) {
                var name = await getIconName(data, node.be_data, node.type);
                setIconImage(name);
            }

            if (node.be_data.state == "1") {
                setAnimateClass("animate__heartBeat");
            } else if (node.be_data.state == "2") {
                setAnimateClass('animate__flash');
            } else {
                setAnimateClass('');
            }

        } else {
            const invalidState = utilFunc.getInvalidState(node);
            setInvalidObject(invalidState.invalid); setIconImage(data.appearance.iconSet ? `${data.appearance.iconSet}` : HostGroupIcon);
            setLabelStateColor("#676768");
            setAnimateClass("");
        }
    }

    useEffect(() => {
        setLabel(data.general.group_name !== null ? data.general.group_name : node.type);
        setIconImage(data.appearance.iconSet === null ? HostGroupIcon : data.appearance.iconSet);
        // Update be_Data
        updateBeData();
    }, [data]);

    useEffect(() => {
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
                            <HostGroupContext
                                item={node}
                                beData={node.be_data}
                                type="node"
                                handleEdit={() => { }} /> : <InvalidObjectContext item={node} />}
                    </Paper>
                </NodeToolbar> : null}
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}
                key={nodeKey}
                className={`animate__animated ${animateClass} animate__repeat-3`}
                ref={nodeRef}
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
                        : <BusinessIcon fontSize="large" />}

                    <div style={{
                        position: 'absolute',
                        bottom: '-22px',
                        minWidth: '90px',
                        opacity: invalidObject ? 0.3 : 1,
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
            </div>
            <Handle
                id={`${data.id}.right2`}
                ref={handleRef}
                type="source"
                style={{ opacity: 0 }}
                position="bottom"
                isConnectable={false} />
        </>
    );
}

export default HostGroup;