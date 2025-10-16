import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import '../nodes.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import { getIconName } from "./utills/index";
import utilFunc from "../utils/func.js";
import HostContext from "../Contexts/HostContext.js";
import StorageIcon from '@mui/icons-material/Storage';
import HostIcon from '../../../../../public/assets/images/nodes/host.png';
import { Paper } from "@mui/material";
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

let api_url = utilFunc.getIconUrl();

const Host = ({ data, selected }) => {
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
    const [hoverd, setHoverd] = useState(false);
    const [nodeKey, setNodeKey] = useState(1);
    const [invalidObject, setInvalidObject] = useState(false);
    const [iconImage, setIconImage] = useState(
        data.appearance.iconSet === null ? HostIcon : data.appearance.iconSet
    );

    const handleHover = () => {
        !data.labelData.enabled && setHoverd(true);
        setMouseOver(true);
    };

    const handleMouseLeave = () => {
        !data.labelData.enabled && setHoverd(false);
        setTimeout(() => {
            setMouseOver(false);
        }, 275);
    };

    const handleResize = (event, params) => {
        setHeight(params.height);
        setWidth(params.width);
    };

    async function updateBeData() {
        if (node.be_data) {
            setInvalidObject(false);
            setLabelStateColor(States.host[node.be_data.state].color);
            // Updating the icon based on the state
            if (data.appearance.iconSet !== null && States.host[node.be_data.state].state !== 'PENDING') {
                var name = await getIconName(data, { ...node.be_data, ...node.other_be_data }, 'host');
                setIconImage(name);
            }
            // Adding animations for the state
            if (node.be_data.state == "1" || node.be_data.state == "2") {
                setAnimateClass("animate__heartBeat");
            }
        } else {
            const invalidState = utilFunc.getInvalidState(node);
            setInvalidObject(invalidState.invalid);
            setIconImage(data.appearance.iconSet === null ? HostIcon : data.appearance.iconSet);
        }
    }

    useEffect(() => {
        setLabel(data.general.host_name ?? node.type);

        updateBeData();

        if (data.general.host_id === null) {
            setLabelStateColor("#676768");
        }
    }, [data, node]);

    useEffect(() => {
        updateBeData();
    }, [node, node.be_data]);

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
                            <HostContext
                                item={node}
                                beData={node.be_data}
                                type="node"
                                invalidObject={invalidObject}
                                handleClose={() => {
                                    setMouseOver(false);
                                    setContextMouseOver(false)
                                }}
                                handleEdit={() => { }} />
                            : <InvalidObjectContext node={node} />
                        }
                    </Paper>
                </NodeToolbar> : null}
            <div
                key={nodeKey}
                style={{
                    position: "relative",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
                className={`animate__animated ${animateClass} animate__repeat-3`}
                ref={nodeRef}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}
            >
                {data.appearance.iconSet ? (
                    <img
                        src={
                            data.appearance.iconSet
                                ? `${api_url}/${data.appearance.iconDir}/${iconImage}`
                                : iconImage
                        }
                        alt={data.label}
                        style={{ width: width, height: height, opacity: invalidObject ? 0.3 : 1 }}
                    />
                ) : (
                    <StorageIcon fontSize="large" />
                )}

                <div
                    style={{
                        position: "absolute",
                        bottom: "-22px",
                        minWidth: "90px",
                        opacity: invalidObject ? 0.3 : 1,
                    }}
                >
                    {hoverd ? (
                        <Typography
                            variant="body1"
                            sx={{
                                textAlign: "center",
                                lineHeight: "1.0",
                                fontSize: "6px",
                                color: "#fff",
                                background: labelStateColor,
                                width: "fit-content",
                                marginLeft: "auto",
                                marginRight: "auto",
                                padding: "2px 3px",
                                borderRadius: "3px",
                            }}
                        >
                            {label}
                        </Typography>
                    ) : (
                        data.labelData.enabled && (
                            <Typography
                                variant="body1"
                                sx={{
                                    textAlign: "center",
                                    lineHeight: "1.0",
                                    fontSize: "6px",
                                    color: "#fff",
                                    background: labelStateColor,
                                    width: "fit-content",
                                    marginLeft: "auto",
                                    marginRight: "auto",
                                    padding: "2px 3px",
                                    borderRadius: "3px",
                                }}
                            >
                                {data.labelData.custom
                                    ? data.labelData.value
                                    : data.general.host_name ?? node.type}
                            </Typography>
                        )
                    )}
                </div>
                <Handle
                    id={`${data.id}.right2`}
                    ref={handleRef}
                    type="source"
                    position="bottom"
                    style={{ opacity: 0 }}
                    isConnectable={false}
                />
            </div>
        </>
    );
};

export default Host;    