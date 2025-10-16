/**
 * Define global props for each node type
 * Not defined node types will use default props 
 * 
 * Data => prop will have right drawer data.
 * Component => component of the node.
 */
const Nodes = [
    {
        name: '',
        type: '',
        component: '',
        data: {
            general: {
                host_name: null,
                host_id: null,
                x: null,
                y: null
            },
            appearance: {
                icon: null
            },
            status: {
                enable: true
            },
            actions: {
                enable: true
            },
            label: {
                enable: true
            },
            worldMap: {
                enable: true
            }
        }
    }
];

export { Nodes }