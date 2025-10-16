import { useCallback, useState } from 'react';
import { useStore, getStraightPath, MarkerType } from 'reactflow';

import { getEdgeParams } from './utils.js';

function UpDownLink({ id, source, target, markerEnd, style }) {
  const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
  const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));
  const [contextOpen, setContextOpen] = useState(false);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(sourceNode, targetNode);

  const [edgePath] = getStraightPath({
    sourceX: sx,
    sourceY: sy,
    sourcePosition: sourcePos,
    targetPosition: targetPos,
    targetX: tx,
    targetY: ty,
  });

  const handleMouseEnter = function (event) {
    setContextOpen(true);
  }

  const handleMouseLeave = function (event) {
    setContextOpen(false);
  }

  return (
    <g
      className='react-flow__edge-straight'
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}>
      <defs>
        <marker className="react-flow__arrowhead" id="arrowHead1" markerWidth="7" markerHeight="7" viewBox="0 -10 10 20" markerUnits="strokeWidth" orient="auto-start-reverse" refX="0" refY="0">
          <polyline stroke="blue" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" fill="blue" points="-5,-4 0,0 -5,4 -5,-4"></polyline>
        </marker>
      </defs>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        markerStart={"url(#arrowHead1)"}
        style={{ stroke: 'blue', strokeWidth: '3px' }}
      >
      </path>
    </g>
  );
}

export default UpDownLink;
