import React, { memo } from "react";
import "@reactflow/node-resizer/dist/style.css";
import "../assets/nodes.css";

import WrapperComponent from "./WrapperComponent";

// Nodes
import ImageNode from "./Nodes/ImageNode";
import Host from "./Nodes/Host";
import Service from "./Nodes/Service";
import ServiceGroup from "./Nodes/ServiceGroup";
import HostGroup from "./Nodes/HostGroup";
import TextLabel from "./Nodes/TextLabel";
import LoaderNode from "./Nodes/LoaderNode";
import Metric from "./Nodes/Metric";
import Rectangle from "./Nodes/shapes/Rectangle";
import Triangle from "./Nodes/shapes/Triangle";
import Circle from "./Nodes/shapes/Circle";
import IconNode from "./Nodes/IconNode";
import Map from "./Nodes/Map";
import MetricTable from "./Nodes/MetricTable";
import GeoMap from "./Nodes/GeoMap";
import MetricGraph from "./Nodes/MetricGraph";
// Links
import LinkMover from "./Nodes/links/LinkMover";

// Helper to wrap with WrapperComponent and memoize
const withWrapper = (Component) =>
  memo((props) => {
    const rotation = props.data?.rotation;
    return (
      <WrapperComponent id={props.id} rotatedeg={rotation}>
        <Component {...props} />
      </WrapperComponent>
    );
  });

const nodeTypes = {
  host: withWrapper(Host),
  service: withWrapper(Service),
  hostgroup: withWrapper(HostGroup),
  servicegroup: withWrapper(ServiceGroup),
  icon: withWrapper(IconNode),
  circle: withWrapper(Circle),
  rectangle: withWrapper(Rectangle),
  triangle: withWrapper(Triangle),
  label: withWrapper(TextLabel),
  loader: LoaderNode,
  media: ImageNode,
  uplink: LinkMover,
  updownlink: LinkMover,
  metric: Metric,
  map: Map,
  metrictable: MetricTable,
  geomap: GeoMap,
  metricsgraph: MetricGraph,
};

export default nodeTypes;
