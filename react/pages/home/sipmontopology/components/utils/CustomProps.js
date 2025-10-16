const GeneralProps = {
    'host': {
        host_name: null,
        host_id: null
    },

    'service': {
        service_description: null,
        service_id: null,
        host_id: null,
        host_name: null
    },

    'hostgroup': {
        group_name: null,
        group_id: null
    },

    'servicegroup': {
        group_name: null,
        group_id: null
    },
    'label': {
        label: 'Label'
    },
    'metric': {
        type: null,
    },
    'map': {
        map_name: null,
        map_id: null
    }
};

const AppearanceProps = {
    'label': {
        background: '#ccc',
        fontColor: '#111'
    },
    'rectangle': {
        border_color: "#ccc",
        background: "transparent",
        opacity: 1
    },
    'circle': {
        border_color: "#ccc",
        background: "transparent",
        opacity: 1
    },
    'triangle': {
        border_color: "#ccc",
        background: "transparent",
        opacity: 1
    },
};

const CustomProps = {
    'label': {
        rotation: 0
    }
};

export {
    GeneralProps,
    AppearanceProps,
    CustomProps
};