/* eslint-disable */
import React, { useEffect, useState, useRef } from "react";
import { Handle, Position, useUpdateNodeInternals, useStore } from "reactflow";

import "@reactflow/node-resizer/dist/style.css";
import styles from "./style.module.css";
import ThreeSixtySharpIcon from "@mui/icons-material/ThreeSixtySharp";

const WrapperComponent = ({
  id,
  sourcePosition = Position.Bottom,
  targetPosition = Position.Top,
  data,
  selected,
  rotatedeg,
  children,
}) => {
  const node = useStore((s) => {
    return s.nodeInternals.get(id);
  });
  const rotateControlRef = useRef(null);
  const [rotation, setRotation] = useState(node?.customData?.rotation || 0);

  useEffect(() => {
    console.log(
      "WrapperComponent id:",
      id,
      "rotatedeg:",
      rotatedeg,
      "node.customData.rotation:",
      node?.customData?.rotation
    );
    // Prefer node.customData.rotation when present, otherwise use rotatedeg prop
    const custom = node?.customData?.rotation;
    const prop = rotatedeg;
    const chosen =
      custom !== undefined && custom !== null
        ? Number(custom)
        : prop !== undefined && prop !== null
        ? Number(prop)
        : 0;

    setRotation(chosen);
  }, [rotatedeg, node?.customData?.rotation, node]);
  //   useEffect(() => {
  //     if (node.customData.rotation) {
  //       setRotation(node.customData.rotation);
  //     }
  //   }, []);

  console.log(
    "Wrapper rotation:",
    rotation,
    "child type:",
    children?.type?.name
  );

  return (
    <div
      style={{
        transform: `rotate(${rotation}deg)`,
        width: "100%",
        height: "100%",
        transformOrigin: "center center",
      }}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child, {
          ...child.props,
          rotation, // inject rotation into ALL children
        });
      })}
    </div>
  );
};

export default WrapperComponent;
