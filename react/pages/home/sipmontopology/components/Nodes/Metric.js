import React, { useEffect, useState, useRef } from "react";
import { useStore, NodeToolbar } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import States from "../utils/States.js";
import Paper from '@mui/material/Paper';
import MetricContext from "../Contexts/MetricContext.js";
import '../nodes.css';
import InvalidObjectContext from "../Contexts/InvalidObjectContext.js";

const Metric = ({ data, selected }) => {
  const nodeRef = useRef(null);
  const node = useStore((s) => {
    return s.nodeInternals.get(data.id);
  });
  const [contextMouseOver, setContextMouseOver] = useState(false);
  const [mouseOver, setMouseOver] = useState(false);
  const [labelStateColor, setLabelStateColor] = useState("#676768");
  const [animateClass, setAnimateClass] = useState('');
  const [hoverd, setHoverd] = useState(false);
  const [nodeKey, setNodeKey] = useState(1);
  const [fontSize, setFontSize] = useState(null);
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

  function updateBeData() {
    if (node.be_data) {
      setLabelStateColor(States.metric[node.be_data.state].color);

      if (node.data.locked) {
        if (node.be_data.state == "1") {
          setAnimateClass("animate__heartBeat");
        } else if (node.be_data.state == "2") {
          setAnimateClass('animate__shakeX');
        } else {
          setAnimateClass('');
        }
      }
      setNodeKey(nodeKey + 1);
    } else {
      const invalidState = utilFunc.getInvalidState(node);
      setInvalidObject(invalidState.invalid);
      setLabelStateColor("#676768");
    }
  }

  useEffect(() => {
    updateBeData();

    if (data.general.metric_id === null) {
      setLabelStateColor("#676768");
    }
    setFontSize(data.appearance.font_size + "px");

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
          <Paper elevation={3} sx={{ padding: '12px' }}>
            {!invalidObject ?
              <MetricContext
                item={node}
                beData={node.be_data}
                type="node"
                handleEdit={() => { }} /> : <InvalidObjectContext node={node} />}
          </Paper>
        </NodeToolbar> : null}
      <div
        key={nodeKey}
        style={{
          position: 'relative'
        }}
        className={`animate__animated ${animateClass}`}
        ref={nodeRef}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleHover}>
        <Typography
          sx={{
            color: labelStateColor,
            textAlign: 'center',
            opacity: invalidObject ? 0.3 : 1,
            fontSize: fontSize ?? '32px'
          }}
        >
          {`${node.be_data ? (node.be_data.metric_id ? node.be_data.current_value : '') : ''}${node.be_data ? (node.be_data.metric_id ? node.be_data.unit_name : '') : ''}`}
        </Typography>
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
            marginBottom: '5px'
          }}>
          {data.labelData.custom ? data.labelData.value : (data.general.metric_name ?? node.type)}
        </Typography>
      </div>
    </>

  );
}

export default Metric;