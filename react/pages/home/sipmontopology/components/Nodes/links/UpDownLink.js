import { useCallback } from 'react';
import { useStore, getStraightPath, MarkerType } from 'reactflow';

import { getEdgeParams } from './utils.js';

function TwoWayLink({ id, source, target, markerEnd, style }) {
	const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
	const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));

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

	let path1;
	let path2;
	
	const arrowHead = "url(#1__color=blue&height=10&type=arrowclosed&width=10)";

	if (edgePath !== null) {
		const regex = /M\s*(-?[\d.]+),(-?[\d.]+)\s*L\s*(-?[\d.]+),(-?[\d.]+)/;
		const matches = edgePath.match(regex);

		const startX = parseFloat(matches[1]);
		const startY = parseFloat(matches[2]);
		const endX = parseFloat(matches[3]);
		const endY = parseFloat(matches[4]);

		const midpointX = (startX + endX) / 2;
		const midpointY = (startY + endY) / 2;

		path1 = `M ${startX},${startY} L ${midpointX},${midpointY}`;
		path2 = `M ${midpointX},${midpointY} L ${endX},${endY}`;
	}


	return (
		<g className='react-flow__edge-straight'>
			<defs>
				<marker className="react-flow__arrowhead" id="arrowHead1" markerWidth="7" markerHeight="7" viewBox="0 -10 10 20" markerUnits="strokeWidth" orient="auto-start-reverse" refX="0" refY="0">
					<polyline stroke="blue" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" fill="blue" points="-5,-4 0,0 -5,4 -5,-4"></polyline>
				</marker>
				<marker className="react-flow__arrowhead" id="arrowHead2" markerWidth="7" markerHeight="7" viewBox="0 -10 10 20" markerUnits="strokeWidth" orient="auto-start-reverse" refX="0" refY="0">
					<polyline stroke="red" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" fill="red" points="-5,-4 0,0 -5,4 -5,-4"></polyline>
				</marker>
			</defs>
			<path
				id={id}
				className="react-flow__edge-path"
				d={path1}
				markerEnd={"url(#arrowHead1)"}
				style={{ stroke: 'blue', strokeWidth: '3px' }}
			>
			</path>
			<path
				id={id}
				className="react-flow__edge-path"
				d={path2}
				markerStart={"url(#arrowHead2)"}
				style={{ stroke: 'red', strokeWidth: '3px' }}
			>
			</path>
		</g>
	);
}

export default TwoWayLink;
