import { useRef } from "react";
import { Handle } from "reactflow";
import WrapperComponent from "../../WrapperComponent";

const Rectangle = ({ id, selected, data }) => {
  const handleRef = useRef(null);

  const handleHover = () => {};

  const handleMouseLeave = () => {};

  return (
    <WrapperComponent selected={selected} id={id}>
      <div
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleHover}
        style={{
          border: `2px solid ${data.appearance.border_color}`,
          backgroundColor: "transparent",
          width: "100%",
          height: "100%",
          borderRadius: "2px",
          zIndex: -999,
        }}
      >
        <div
          style={{
            opacity: data.appearance.opacity,
            backgroundColor: data.appearance.background,
            width: "100%",
            height: "100%",
            minHeight: "fit-content",
            minWidth: "fit-content",
          }}
        ></div>
        <Handle
          ref={handleRef}
          id={`${data.id}.right2`}
          type="source"
          style={{ opacity: 0 }}
          position="bottom"
          isConnectable={false}
        />
      </div>
    </WrapperComponent>
  );
};

export default Rectangle;
