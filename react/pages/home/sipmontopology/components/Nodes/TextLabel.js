import React, { useState, useEffect, useCallback } from "react";
import DOMPurify from "dompurify";
import { useStore } from "reactflow";

export default function TextLabel({ data, selected, rotation = 0 }) {
  const [label, setLabel] = useState("");
  const node = useStore((s) => {
    return s.nodeInternals.get(data.id);
  });

  console.log("textLabel", rotation);

  const generateSanitizedLabel = useCallback(() => {
    return DOMPurify.sanitize(
      data.general.label === "<p><br></p>" ? "Label" : data.general.label
    );
  }, [data.general.label]);

  useEffect(() => {
    const sanitizedContent = generateSanitizedLabel();
    setLabel(sanitizedContent);
  }, [data, generateSanitizedLabel]);

  const divStyle = {
    fontSize: `${data.appearance.fontSize}px`,
    textAlign: 'center',
    width: "fit-content",
    height: "fit-content",
    pointerEvents: "none",
  };

  return <div style={divStyle} dangerouslySetInnerHTML={{ __html: label }} />;
}
