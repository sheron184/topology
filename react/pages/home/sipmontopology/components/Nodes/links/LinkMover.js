import { useRef, useState } from 'react';
import { Handle } from 'reactflow';

function LinkMover({ data, selected }) {
  const compRef = useRef(null);

  /**
   * * Link node is actually an edge which is connected to two nodes.
   * * The state and be_data are processed and displayed in corresponding edge
   */

  return (
    <div
      ref={compRef}
      style={{
        width: '8px',
        height: '8px',
        background: 'transparent',
        borderRadius: '99999px',
        // border: '1px solid',
        opacity: 0
      }}
      onMouseLeave={(event) => {
        compRef.current.style.opacity = 0;
      }}
      onMouseEnter={(event) => {
        compRef.current.style.opacity = 1;
      }}>
      <Handle
        type="source"
        position="bottom"
        style={{ visibility: 'hidden' }}
        isConnectable={false} />
    </div>
  );
}

export default LinkMover;
