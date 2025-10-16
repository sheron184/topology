import { useRef, useState, useEffect } from "react";
import { Handle, useStore } from "reactflow";
import WrapperComponent from "../WrapperComponent.js";

import CloudIcon from '../../../../../public/assets/images/nodes/cloud.png';

const Icons = {
    'cloud': CloudIcon
}

const IconNode = ({ data, selected }) => {
    const node = useStore((s) => {
        return s.nodeInternals.get(data.id);
    });
    const [width, setWidth] = useState(node.width);
    const [height, setHeight] = useState(node.height);
    const [iconImage, setIconImage] = useState(data.appearance.iconSet);
    const handleRef = useRef(null);

    const handleHover = () => {
    }

    const handleMouseLeave = () => {
    }

    useEffect(() => {
        setIconImage(data.appearance.iconSet ? data.appearance.iconSet : 'mdefault.png');
    }, [data.appearance.iconSet]);

    useEffect

    return (
        <WrapperComponent selected={selected} id={node.id}>
            <div
                style={{ width: width, height: height }}
                onDragStart={(event) => {
                    event.dataTransfer.setData('node/drag', data.id);
                }}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={handleHover}>
                <img
                    src={Icons[data.icon]}
                    alt={data.label}
                    style={{ width: '100%', height: '100%' }}
                />
            </div>
            <Handle
                id={`${data.id}.right2`}
                ref={handleRef}
                style={{ opacity: 0 }}
                type="source"
                position="bottom"
                isConnectable={false} />
        </WrapperComponent>
    );
};

export default IconNode;