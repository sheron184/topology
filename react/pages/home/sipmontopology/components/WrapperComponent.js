/* eslint-disable */ 
import React, { useEffect, useState, useRef } from 'react';
import { Handle, Position, useUpdateNodeInternals, useStore } from 'reactflow';

import '@reactflow/node-resizer/dist/style.css';
import styles from './style.module.css';
import ThreeSixtySharpIcon from '@mui/icons-material/ThreeSixtySharp';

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
    const [rotation, setRotation] = useState(node.customData.rotation);

    useEffect(() => {
        if (node.customData.rotation) {
            setRotation(node.customData.rotation);
        }
    }, []);

    return (
        <div
            style={{
                rotate: `${rotation}deg`,
                width: '100%',
                height: '100%',
            }}>
            {children}
        </div>
    );
}

export default WrapperComponent;