import { useRef, useState, useEffect } from "react";
import { Handle, useStore } from "reactflow";
import { NodeResizer } from '@reactflow/node-resizer';
import WrapperComponent from '../../WrapperComponent';
import { debounce } from "lodash";

const customHandleStyles = {
    border: '1px solid #222',
    borderRadius: 2,
    width: '8px',
    height: '8px',
    bottom: '-5%',
    backgroundColor: '#ccc',
    opacity: 0,
    zIndex: 1
}

const Circle = (node) => {
    const { selected, data } = node
    const handleRef = useRef(null);

    const handleHover = () => {
        handleRef.current.style.opacity = 1;
    }

    const handleMouseLeave = () => {
        handleRef.current.style.opacity = 0;
    }

    return (
        <WrapperComponent selected={selected} id={node.id}>
            <div
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}
                style={{
                    border: `1px solid ${data.appearance.border_color}`,
                    borderRadius: '50%',
                    width: '100%',
                    height: '100%',
                    minWidth: '10px', // Adjusted minWidth
                    minHeight: '10px', // Adjusted minHeight
                    backgroundColor: data.appearance.background,
                    opacity: data.appearance.opacity,
                }}
                className="customNode"
            >
            </div>
            <Handle
                ref={handleRef}
                id={`${data.id}.right2`}
                type="source"
                style={{ opacity: 0 }}
                position="bottom"
                isConnectable={false} />
        </WrapperComponent>
    );
};

export default Circle;