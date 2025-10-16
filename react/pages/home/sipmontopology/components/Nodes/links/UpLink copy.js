import { useCallback, useEffect, useState } from 'react';
import { useStore, getStraightPath, MarkerType, useEdges } from 'reactflow';
import { NodeResizer } from '@reactflow/node-resizer';
import { useSelector, useDispatch } from "react-redux";
import { replaceNode } from "store/reducers/loadedMap";

const LabelColors = {
  "0": "#61B615",
  "1": "#DC143C",
  "2": "#DC0303",
  "3": "blue",
  "4": "gray"
}

function UpLink({ data, selected }) {
  const node = useStore((s) => {
    return s.nodeInternals.get(data.id);
  });

  const [stateColor, setStateColor] = useState("#ccc");

  const loadedMapDispatch = useDispatch();

  useEffect(() => {
    if (node.be_data) {
      setStateColor(LabelColors[node.be_data.state]);
    } else {
      setStateColor("#ccc");
    }
  }, []);

  // const LinkPath = `${node.customData.originPos.x}, ${node.customData.originPos.y} ${node.customData.originPos.x + 40}, ${node.customData.originPos.y + 40}`;
  const LinkPath = "0,75 75,0";

  const handleDragStart = (pos) => {
    var nodeCp = {}
  }

  return (
    <div>
      <svg width={100} height={100} style={{ overflow: 'visible' }}>
        <defs>
          {!selected ?
            <marker className="react-flow__arrowhead" id={`${node.id}_marker`} markerWidth="5" markerHeight="5" viewBox="0 -10 10 20" markerUnits="strokeWidth" orient="auto-start-reverse" refX="-2" refY="0">
              <polyline stroke={stateColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" fill={stateColor} points="-5,-4 0,0 -5,4 -5,-4"></polyline>
            </marker> : null}
        </defs>
        {selected ?
          <foreignObject
            x="-8"
            y="73"
            style={{ zIndex: 9999, background: 'yellow', borderRadius: '50%' }}
            width="10"
            height="10">
            <button
              onClick={(e) => handleDragStart("bottom")}
              style={{
                border: 'none',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
              }}>
            </button>
          </foreignObject> : null}
        {selected ?
          <foreignObject
            x="73"
            y="-8"
            style={{ zIndex: 9999, background: 'yellow', borderRadius: '50%' }}
            width="10"
            height="10">
            <button
              onClick={(e) => handleDragStart("top")}
              style={{
                border: 'none',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
              }}>
            </button>
          </foreignObject> : null}

        <polyline
          id={`uplink_${node.id}`}
          points={LinkPath}
          stroke="red"
          strokeWidth="3"
          markerEnd={`url(#${node.id}_marker)`}
          markerStart={`url(#${node.id}_marker_start)`}
          fill="none" />
      </svg>
    </div>
  );
}

export default UpLink;
