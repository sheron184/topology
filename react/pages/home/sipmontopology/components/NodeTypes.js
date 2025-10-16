import React, { memo } from "react";
import '@reactflow/node-resizer/dist/style.css';
import './nodes.css';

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

// Links
import LinkMover from "./Nodes/links/LinkMover";

const nodeTypes = {
    host: memo(Host),
    service: memo(Service),
    hostgroup: memo(HostGroup),
    servicegroup: memo(ServiceGroup),
    icon: memo(IconNode),
    circle: memo(Circle),
    rectangle: memo(Rectangle),
    triangle: memo(Triangle),
    label: memo(TextLabel),
    loader: LoaderNode,
    media: ImageNode,
    uplink: LinkMover,
    updownlink: LinkMover,
    metric: Metric,
    map: Map,
    metrictable: MetricTable,
    geomap: GeoMap
}

export default nodeTypes;