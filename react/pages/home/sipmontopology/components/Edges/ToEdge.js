import { useCallback, useState, useEffect } from "react";
import {
  useStore,
  getStraightPath,
  EdgeLabelRenderer,
  EdgeText,
  useReactFlow,
} from "reactflow";
import styled from "@emotion/styled";
import Paper from "@mui/material/Paper";

import { getEdgeParams } from "./utils.js";
import utilFunc from "../utils/func.js";
import States from "../States.js";

const LabelColors = {
  0: "#61B615",
  1: "#DC143C",
  2: "#DC0303",
  3: "blue",
  4: "gray",
};

const StyledText = styled("p")`
  margin-bottom: 0px;
  margin-top: 0px;
  font-size: 4px;
  text-align: center;
`;

const alertState = {
  host: ["1"],
  service: ["1", "2"],
  hostgroup: ["1"],
  servicegroup: ["1", "2"],
  map: [1, 2],
};

function ToEdge({ id, source, target, markerEnd, style, data }) {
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
  const [trafficData, setTrafficData] = useState(null);
  const [trInColor, setTrInColor] = useState(null);
  const [trOutColor, setTrOutColor] = useState(null);
  const [inLabelX, setInLabelX] = useState(sx);
  const [inLabelY, setInLabelY] = useState(sy);
  const [outLabelX, setOutLabelX] = useState(tx);
  const [outLabelY, setOutLabelY] = useState(ty);
  const [slope, setSlope] = useState(0);
  const [edge, setEdge] = useState(null);
  const [flowAnimate, setFlowAnimate] = useState(false);
  const [stateSecondryColor, setStateSecondryColor] = useState("#88b917");
  const [displayOnlyTrafficPercentage, setDisplayOnlyTrafficPercentage] =
    useState(data.appearance.displayOnlyTrafficPercentage ?? false);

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

  const [reversedEdgePath] = getStraightPath({
    sourceX: tx,
    sourceY: ty,
    sourcePosition: sourcePos,
    targetPosition: targetPos,
    targetX: sx,
    targetY: sy,
  });

  function updateBeData() {
    if (edg.be_data) {
      // Only services have inbound outbound
      if (edg.data.general.type === "service" && edg.otherEdge) {
        if (
          edg.be_data.output.includes("Traffic In") ||
          edg.be_data.output.includes("Traffic Out") ||
          edg.be_data.output.includes("Traffic") ||
          edg.be_data.output.includes("traffic")
        ) {
          const matches = utilFunc.getInOutTrafficData(edg);
          const inOutStates = utilFunc.getInOutTrafficState(edg);
          if (matches) {
            setTrInColor(States.service[inOutStates.traffic_in].color);
            setTrOutColor(States.service[inOutStates.traffic_out].color);
            setTrafficData(matches);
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
      setStateColor("#88b917");
    }
  }

  useEffect(() => {
    setEdge(edg);
    setLabelPos();
    updateBeData();
    setDisplayOnlyTrafficPercentage(
      data.appearance.displayOnlyTrafficPercentage
    );
  }, [edg, data]);

  useEffect(() => {
    setLabelPos();
  }, [sx, sy, tx, ty, sourcePos, targetPos]);

  function setLabelPos() {
    let updatedCords;
    if (!edg.data.appearance.customInterfaceLabelPos) {
      // Positions will be set at the half mark of each side of the edge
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
    // Update positions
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
  }, [edge]);

  if (!sourceNode || !targetNode) {
    return null;
  }
  return (
    <g className="react-flow__edge-straight">
      <defs>
        <marker
          className="react-flow__arrowhead"
          id={`${id}_marker`}
          markerWidth="5"
          markerHeight="5"
          viewBox="0 -10 10 20"
          markerUnits="strokeWidth"
          orient="auto-start-reverse"
          refX="-2"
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
      </defs>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={`url(#${id}_marker)`}
        style={{
          stroke: `${trInColor ?? stateColor}`,
          strokeWidth: edg.data.appearance.strokeWidth ?? "3px",
          zIndex: 99999,
        }}
      ></path>
      {flowAnimate ? (
        <>
          {edg.otherEdge ? (
            <>
              <circle
                style={{ filter: `drop-shadow(0px 1px 2px ${stateColor}` }}
                r="3"
                fill={stateSecondryColor}
                className="circle"
              >
                <animateMotion
                  dur="3s"
                  repeatCount="indefinite"
                  path={edg.customTwoWay ? edgePath : reversedEdgePath}
                  keyTimes="0;1"
                  values="1;0" // Reverse animation
                />
              </circle>
            </>
          ) : (
            <>
              <circle
                style={{ filter: `drop-shadow(0px 1px 2px ${stateColor}` }}
                r="3"
                fill={stateSecondryColor}
                className="circle"
              >
                <animateMotion
                  dur="3s"
                  repeatCount="indefinite"
                  path={edg.customTwoWay ? reversedEdgePath : edgePath}
                />
              </circle>
            </>
          )}
        </>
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
        </>
      ) : null}
    </g>
  );
}

export default ToEdge;
