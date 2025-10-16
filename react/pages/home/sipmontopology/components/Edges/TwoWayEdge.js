import { useCallback, useEffect, useState } from "react";
import {
  useStore,
  getStraightPath,
  EdgeText,
} from "reactflow";
import { getEdgeParams } from "./utils.js";
import utilFunc from "../utils/func.js";
import States from "../States.js";

function TwoWayEdge({ id, source, target, markerEnd, style, data }) {
  const sourceNode = useStore(
    useCallback((store) => store.nodeInternals.get(source), [source])
  );
  const targetNode = useStore(
    useCallback((store) => store.nodeInternals.get(target), [target])
  );
  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(
    sourceNode,
    targetNode
  );

  const [stateColor, setStateColor] = useState("#88b917");
  const [trafficIn, setTrafficIn] = useState(null);
  const [trafficOut, setTrafficOut] = useState(null);
  const [trInColor, setTrInColor] = useState(null);
  const [trOutColor, setTrOutColor] = useState(null);
  const [trafficData, setTrafficData] = useState(null);
  const [inLabelX, setInLabelX] = useState(sx);
  const [inLabelY, setInLabelY] = useState(sy);
  const [outLabelX, setOutLabelX] = useState(tx);
  const [outLabelY, setOutLabelY] = useState(ty);
  const [displayOnlyTrafficPercentage, setDisplayOnlyTrafficPercentage] =
    useState(data.appearance.displayOnlyTrafficPercentage ?? false);
  const [edge, setEdge] = useState(null);
  const [stateSecondryColor, setStateSecondryColor] = useState("#88b917");
  const [flowAnimate, setFlowAnimate] = useState(false);

  const store = useStore();

  let edg = store.edges.filter((edge) => edge.id === id)[0];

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
  let path2Reversed;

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
    path2Reversed = `M ${endX},${endY} L ${midpointX},${midpointY}`;
  }

  function updateBeData() {
    if (edg.be_data) {
      if (edg.data.general.type === "service") {
        if (
          edg.be_data.output.includes("Traffic In") ||
          edg.be_data.output.includes("Traffic Out") ||
          edg.be_data.output.includes("Traffic") ||
          edg.be_data.output.includes("traffic")
        ) {
          const matches = utilFunc.getInOutTrafficData(edg);
          const inOutStates = utilFunc.getInOutTrafficState(edg);
          if (matches) {
            setTrafficData(matches);
            setTrInColor(States.service[inOutStates.traffic_in].color);
            setTrOutColor(States.service[inOutStates.traffic_out].color);
          } else {
            setTrafficData(null);
          }
        }
      }

      let stateType = "";

      if (edg.data.general.type === "hostgroup") {
        stateType = "host";
      } else if (edg.data.general.type === "servicegroup") {
        stateType = "service";
      } else {
        stateType = edg.data.general.type;
      }
      setStateSecondryColor(
        States[stateType][edg.be_data.state].secondry_color
      );
      setStateColor(States[stateType][edg.be_data.state].color);
    } else {
      setTrafficData(null);
      setTrafficIn(null);
      setTrafficOut(null);
      setStateColor("#88b917");
    }
  }

  useEffect(() => {
    setEdge(edg);
    updateBeData();
    setLabelPos();
    setDisplayOnlyTrafficPercentage(
      data.appearance.displayOnlyTrafficPercentage
    );
  }, [edg, data]);

  function setLabelPos() {
    let updatedCords;
    if (!edg.data.appearance.customInterfaceLabelPos) {
      updatedCords = utilFunc.getInOutLabelCords(
        sx,
        sy,
        tx,
        ty,
        (sx + tx) / 2,
        (sy + ty) / 2
      );
    } else {
      const calculateCords = utilFunc.getInOutLabelCords(
        sx,
        sy,
        tx,
        ty,
        (sx + tx) / 2,
        (sy + ty) / 2
      );
      updatedCords = [
        [
          calculateCords[0][0] +
            parseInt(edg.data.appearance.interfaceLabelPos.inx),
          calculateCords[0][1] +
            parseInt(edg.data.appearance.interfaceLabelPos.iny),
        ],
        [
          calculateCords[1][0] +
            parseInt(edg.data.appearance.interfaceLabelPos.outx),
          calculateCords[1][1] +
            parseInt(edg.data.appearance.interfaceLabelPos.outy),
        ],
      ];
    }
    setInLabelX(updatedCords[0][0]);
    setInLabelY(updatedCords[0][1]);
    setOutLabelX(updatedCords[1][0]);
    setOutLabelY(updatedCords[1][1]);
  }

  useEffect(() => {
    if (edge) {
      setLabelPos();
      setFlowAnimate(edge.data.appearance.dataFlowAnimated);
    }
  }, [edge, sx, sy, tx, ty, sourcePos, targetPos]);

  if (!sourceNode || !targetNode) {
    return null;
  }

  return (
    <g className="react-flow__edge-straight">
      <defs>
        <marker
          className="react-flow__arrowhead"
          id={`${id}_marker_top`}
          markerWidth="7"
          markerHeight="7"
          viewBox="0 -10 10 20"
          markerUnits="strokeWidth"
          orient="auto-start-reverse"
          refX="0"
          refY="0"
        >
          <polyline
            stroke={trInColor ?? stateColor}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1"
            fill={trInColor ?? stateColor}
            points="-5,-4 0,0 -5,4 -5,-4"
          ></polyline>
        </marker>
        <marker
          className="react-flow__arrowhead"
          id={`${id}_marker_bottom`}
          markerWidth="7"
          markerHeight="7"
          viewBox="0 -10 10 20"
          markerUnits="strokeWidth"
          orient="auto-start-reverse"
          refX="0"
          refY="0"
        >
          <polyline
            stroke={trOutColor ?? stateColor}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1"
            fill={trOutColor ?? stateColor}
            points="-5,-4 0,0 -5,4 -5,-4"
          ></polyline>
        </marker>
      </defs>
      <path
        id={`${id}_path1`}
        className="react-flow__edge-path"
        d={path1}
        markerEnd={`url(#${id}_marker_top)`}
        style={{
          stroke: trInColor ?? stateColor,
          strokeWidth: edg.data.appearance.strokeWidth ?? "3px",
          zIndex: 99999,
        }}
      ></path>
      <path
        id={`${id}_path2`}
        className="react-flow__edge-path"
        d={path2}
        markerStart={`url(#${id}_marker_bottom)`}
        style={{
          stroke: trOutColor ?? stateColor,
          strokeWidth: edg.data.appearance.strokeWidth ?? "3px",
          zIndex: 99999,
        }}
      ></path>
      {flowAnimate ? (
        <circle
          style={{ filter: `drop-shadow(0px 1px 2px ${trInColor ?? stateColor}` }}
          r="3"
          fill={trInColor ?? stateColor}
          className="circle"
        >
          <animateMotion dur="3s" repeatCount="indefinite" path={path1} />
        </circle>
      ) : null}
      {flowAnimate ? (
        <circle
          style={{ filter: `drop-shadow(0px 1px 2px ${trOutColor ?? stateColor}` }}
          r="3"
          fill={trOutColor ?? stateColor}
          className="circle"
        >
          <animateMotion
            dur="3s"
            repeatCount="indefinite"
            path={path2Reversed}
          />
        </circle>
      ) : null}
      {trafficData && edg.data.appearance.displayInOutTraffic ? (
        <>
          <EdgeText
            x={inLabelX}
            y={inLabelY}
            label={
              displayOnlyTrafficPercentage
                ? `${trafficData.trafficInPercentage}%`
                : `${trafficData.trafficIn} ${
                    trafficData.trafficInPercentage &&
                    edg.data.appearance.displayInOutTrafficPrecentage
                      ? "| " + trafficData.trafficInPercentage + "%"
                      : ""
                  }`
            }
            labelStyle={{
              fill: "black",
              fontSize: `${edg.data.appearance.labelFontSize ?? 8}px`,
              width: "30px",
            }}
            labelShowBg
            labelBgStyle={{ fill: "#dcdcdc" }}
            labelBgPadding={[1, 1]}
            labelBgBorderRadius={2}
          />
          <EdgeText
            x={outLabelX}
            y={outLabelY}
            label={
              displayOnlyTrafficPercentage
                ? `${trafficData.trafficOutPercentage}%`
                : `${trafficData.trafficOut} ${
                    trafficData.trafficOutPercentage &&
                    edg.data.appearance.displayInOutTrafficPrecentage
                      ? "| " + trafficData.trafficOutPercentage + "%"
                      : ""
                  }`
            }
            labelStyle={{
              fill: "black",
              fontSize: `${edg.data.appearance.labelFontSize ?? 8}px`,
              width: "30px",
            }}
            labelShowBg
            labelBgStyle={{ fill: "#dcdcdc" }}
            labelBgPadding={[1, 1]}
            labelBgBorderRadius={2}
          />
        </>
      ) : null}
    </g>
  );
}

export default TwoWayEdge;
