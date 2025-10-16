import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import '../nodes.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import { getIconName } from "./utills/index";
import utilFunc from "../utils/func.js";
import { Paper } from "@mui/material";
import InsertPhotoIcon from '@mui/icons-material/InsertPhoto';
import MapContext from '../Contexts/MapContext.js';
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

let api_url = utilFunc.getIconUrl();

const Map = ({ data, selected }) => {
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(node.width);
    const [height, setHeight] = useState(node.height);
    const [contextMouseOver, setContextMouseOver] = useState(false);
    const [mouseOver, setMouseOver] = useState(false);
    const [animateClass, setAnimateClass] = useState('');
    const [iconImage, setIconImage] = useState(data.appearance.iconSet);
    const [stateColor, setStateColor] = useState("#676768");
    const [nodeKey, setNodeKey] = useState(1);
    const [hoverd, setHoverd] = useState(false);
    const handleRef = useRef(null);
    const [invalidObject, setInvalidObject] = useState(false);

    const handleHover = () => {
        setHoverd(true);
        setMouseOver(true);
    }

    const handleMouseLeave = () => {
        setHoverd(false);
        setTimeout(() => {
            setMouseOver(false);
        }, 275);
    }

    async function updateBeData() {
        if (node.be_data) {
            setStateColor(States.map[node.be_data.state].color);
            setInvalidObject(false);

            if (data.appearance.iconSet !== null) {
                var name = await getIconName(data, node.be_data, "map");
                setIconImage(name);
            }

            if (node.be_data.state == "1") {
                setAnimateClass("animate__heartBeat");
            } else if (node.be_data.state == "2") {
                setAnimateClass('animate__flash');
            } else {
                setAnimateClass('');
            }

            setNodeKey(nodeKey + 1);
        } else {
            const invalidState = utilFunc.getInvalidState(node);
            setInvalidObject(invalidState.invalid);
            setIconImage(data.appearance.iconSet ? data.appearance.iconSet : null);
        }
    }

    // Set icon image
    useEffect(() => {
        updateBeData();
    }, [data, node]);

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
                            <MapContext
                                item={node}
                                beData={node.be_data}
                                type="node"
                                handleEdit={() => { }} /> : <InvalidObjectContext node={node} />}
                    </Paper>
                </NodeToolbar> : null}
            <div
                style={{
                    width: width,
                    height: height,
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}
                key={nodeKey}
                className={`animate__animated ${animateClass} animate__repeat-3`}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}>
                {iconImage ?
                    <>
                        <img
                            src={data.appearance.iconSet !== null ? `${api_url}/${data.appearance.iconDir}/${iconImage}` : iconImage}
                            alt={data.label}
                            style={{ width: width, height: height, opacity: invalidObject ? 0.3 : 1 }}
                        />
                    </> :
                    <InsertPhotoIcon fontSize="large" />
                }
                <div style={{
                    position: 'absolute',
                    bottom: '-22px',
                    minWidth: '90px',
                    opacity: invalidObject ? 0.3 : 1,
                }}>
                    {hoverd && !data.labelData.enabled ?
                        <Typography
                            variant="body1"
                            sx={{
                                textAlign: 'center',
                                lineHeight: '1.0',
                                fontSize: '6px',
                                color: '#fff',
                                background: stateColor,
                                width: 'fit-content',
                                marginLeft: 'auto',
                                marginRight: 'auto',
                                padding: '2px 3px',
                                borderRadius: '3px',
                            }}>
                            {data.general.map_name ?? node.type}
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
                                        background: stateColor,
                                        width: 'fit-content',
                                        marginLeft: 'auto',
                                        marginRight: 'auto',
                                        padding: '2px 3px',
                                        borderRadius: '3px',
                                    }}>
                                    {data.labelData.custom ? data.labelData.value : (data.general.map_name ?? node.type)}
                                </Typography>
                                : null
                            }
                        </>
                    }
                </div>
            </div>
            <Handle
                ref={handleRef}
                type="source"
                style={{ opacity: 0 }}
                position="bottom"
                id={`${data.id}.right2`}
                isConnectable={false} />
        </>
    );
};

export default Map;