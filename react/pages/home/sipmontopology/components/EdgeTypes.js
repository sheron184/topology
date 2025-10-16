import TwoWayEdge from "./Edges/TwoWayEdge";
import ToEdge from "./Edges/ToEdge";
import FromEdge from "./Edges/FromEdge";

const edgeTypes = {
    TwoWayEdge: TwoWayEdge,
    ToEdge: ToEdge,
    FromEdge: FromEdge,
    default: ToEdge
}

export default edgeTypes;