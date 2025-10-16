/**
 * Define each node types fields
 * 
 * !!! In props property for an api field
 * !!! it's an array of props that should be in the general tab data 
 * !!! this props array can have max of two props
 * !!! first prop should always be the label then the id.
 * !!! because the api field is an auto complete and options are {label, id} structure
 */

const GlobalFields = {
    "host": {
        general: [
            {
                type: 'api', // Api fields will fetch objects from API
                object: 'host', // Object to be fetched
                label: 'Host name', // Label
                props: ['host_name', 'host_id'] // First field must corresponding to the label then id
            }
        ]
    },
    "service": {
        general: [
            {
                type: 'api',
                object: 'host',
                label: 'Host name',
                props: ['host_name', 'host_id']
            },
            {
                type: 'api',
                object: 'service',
                label: 'Service description',
                props: ["service_description", "service_id"]
            }
        ]
    },
    "servicegroup": {
        general: [
            {
                type: 'api',
                object: 'servicegroup',
                label: 'Group name',
                props: ["group_name", "group_id"]
            }
        ]

    },
    "hostgroup": {
        general: [
            {
                type: 'api',
                object: 'hostgroup',
                label: 'Group name',
                props: ["group_name", "group_id"]
            }
        ]
    },
    "rectangle": {
        appearance: [
            {
                type: 'color',
                prop: 'background',
                label: 'Background Color'
            },
            {
                type: 'color',
                prop: 'border_color',
                label: 'Border Color'
            },
            {
                type: 'range',
                prop: 'opacity',
                label: 'Opacity'
            }
        ]
    },
    "circle": {
        appearance: [
            {
                type: 'color',
                prop: 'background',
                label: 'Background Color'
            },
            {
                type: 'color',
                prop: 'border_color',
                label: 'Border Color'
            },
            {
                type: 'range',
                prop: 'opacity',
                label: 'Opacity'
            }
        ]
    },
    "triangle": {
        appearance: [
            {
                type: 'color',
                prop: 'background',
                label: 'Background Color'
            },
            {
                type: 'color',
                prop: 'border_color',
                label: 'Border Color'
            },
            {
                type: 'range',
                prop: 'opacity',
                label: 'Opacity'
            }
        ]
    },
    "label": {
        general: [
            {
                type: 'text',
                prop: 'label',
                label: 'Label'
            }
        ],
        appearance: [
            {
                type: 'color',
                prop: 'background',
                label: 'Background Color'
            },
            {
                type: 'color',
                prop: 'fontColor',
                label: 'Font Color'
            }
        ]
    },
    "media": {
        general: [
            {
                type: 'text',
                prop: 'label',
                label: 'Label'
            }
        ]
    },
    "map": {
        general: [
            {
                type: 'api',
                object: 'map',
                label: 'Map name',
                props: ["map_name", "map_id"]
            }
        ]
    }
}

export { GlobalFields }