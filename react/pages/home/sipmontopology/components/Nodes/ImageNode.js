import React, { useEffect, useState, useRef } from "react";
import { Handle, useStore } from "reactflow";
import "@reactflow/node-resizer/dist/style.css";
import Typography from "@mui/material/Typography";
import WrapperComponent from "../WrapperComponent";
import "../nodes.css";
import InsertPhotoIcon from "@mui/icons-material/InsertPhoto";
import Mdefault from "../../../../../public/assets/images/nodes/mdefault.png";
import utilFunc from "../utils/func";

let api_url = utilFunc.getIconUrl();

const ImageNode = ({ data, selected }) => {
  const node = useStore((s) => {
    return s.nodeInternals.get(data.id);
  });
  const [width, setWidth] = useState(node.width);
  const [height, setHeight] = useState(node.height);
  const [iconImage, setIconImage] = useState(data.appearance.iconSet);
  const handleRef = useRef(null);
  const [label, setLabel] = useState(data.label);
  const [customLabel, setCustomLabel] = useState(data.labelData.custom ? data.labelData.value : '');
  const handleHover = () => { };

  const handleMouseLeave = () => { };

  useEffect(() => {
    setIconImage(
      data.appearance.iconSet
        ? `${api_url}/${data.appearance.iconDir}/${iconImage}`
        : null
    );
    setLabel(data.label);
    setCustomLabel(data.labelData.custom ? data.labelData.value : '');
  }, [data]);

  return (
    <WrapperComponent selected={selected} id={node.id}>
      <div
        style={{
          width: width,
          height: height,
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          display: "flex",
          flexDirection: "column",
        }}
        onDragStart={(event) => {
          event.dataTransfer.setData("node/drag", data.id);
        }}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleHover}
      >
        {iconImage ? (
          <>
            <img
              src={iconImage}
              alt={data.label}
              style={{ width: "100%", height: "100%" }}
            />
          </>
        ) : (
          <InsertPhotoIcon fontSize="large" />
        )}
        <div
          style={{
            position: "absolute",
            bottom: "-20px",
            display: "flex",
            width: "100%",
            justifyContent: "center",
          }}
        >
          {data.labelData.enabled ? (
            <Typography
              variant="body1"
              sx={{
                textAlign: "center",
                lineHeight: "1.0",
                fontSize: "6px",
                color: "#fff",
                backgroundColor: "#111",
                width: "fit-content",
                marginLeft: "auto",
                marginRight: "auto",
                padding: "2px 3px",
                borderRadius: "3px",
              }}
            >
              {data.labelData.custom ? customLabel : (data.general.label || 'Label')}
            </Typography>
          ) : null}
        </div>
      </div>
      <Handle
        ref={handleRef}
        style={{ opacity: 0 }}
        type="source"
        id={`${data.id}.right2`}
        position="bottom"
        isConnectable={false}
      />
    </WrapperComponent>
  );
};

export default ImageNode;
