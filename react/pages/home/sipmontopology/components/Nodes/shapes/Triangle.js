import { useRef, useState, useEffect } from "react";
import { Handle, useStore } from "reactflow";
import { NodeResizer } from '@reactflow/node-resizer';
import WrapperComponent from '../../WrapperComponent';
import { debounce } from "lodash";

const Triangle = ({ data, selected }) => {
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(typeof (node.width) === 'string' ? node.width.slice(0, -2) : node.width);
    const [height, setHeight] = useState(typeof (node.height) === 'string' ? node.height.slice(0, -2) : node.height);
    const [points, setPoints] = useState("20,20 20,20 20,20");

    const handleRef = useRef(null);

    useEffect(() => {
        setPoints(`${width / 2},2 ${width},${height - 2} ${0},${height - 2}`);
    }, [width, height]);

    const handleResize = debounce((event, params) => {
        var divWidth = params.width;
        var divHeight = params.height;

        setHeight(divHeight);
        setWidth(divWidth);
    }, 200);

    return (
        <WrapperComponent selected={selected} id={node.id}>
            <svg width={width} height={height} xmlns="http://www.w3.org/2000/svg">
                    <polygon points={points} fill={data.appearance.background} stroke={data.appearance.border_color} strokeWidth="1" opacity={data.appearance.opacity} />
                </svg>
            <Handle
                ref={handleRef}
                id={`${data.id}.right2`}
                type="source"
                style={{ opacity: 0 }}
                position="bottom"
                isConnectable={false} />
        </WrapperComponent>
    )
}

export default Triangle;