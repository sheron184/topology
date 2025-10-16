import States from "../../utils/States.js";

async function checkImageExists(imageUrl) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = function () {
            resolve(true);
        };
        img.onerror = function () {
            resolve(false);
        };
        img.src = imageUrl;
    });
}

async function getIconName(nodeData, apiNodeData, type) {
    const be_data_exists = 'state' in apiNodeData;
    if (nodeData.appearance.iconDir === "uploads" || !be_data_exists) { return nodeData.appearance.iconSet; }

    var imageName = "";
    var prefix = "";
    let stateType = null;
    let nodeType = null;
    let state = apiNodeData.state;
    let finalIcon;
    const imageUrl = `${window.location.protocol}//${window.location.hostname}:4000/images/`;


    // Find node type
    const g = nodeData.general;
    if (g ? (g.host_id && !g.service_id) : false) {
        // Even a host will have service states on icon
        // ! If the host is down summary_state is down
        if (apiNodeData.state == 0) {
            stateType = "service";
            state = apiNodeData.summary_state;
        } else {
            stateType = "host";
        }
    } else if (g ? (g.service_id) : false) {
        nodeType = "service";
        stateType = "service";
    } else if (type) {
        // TODO: find hostgroup or servicegroup
        if (type === "hostgroup") {
            stateType = "host";
        } else if (type === "servicegroup") {
            stateType = "service";
        } else if (type === "host") {
            if (apiNodeData.state == 0) {
                stateType = "service";
                state = apiNodeData.summary_state;
            } else {
                stateType = "host";
            }
        } else if (type === "service") {
            stateType = "service";
            nodeType = "service";
        } else if (type === "map") {
            stateType = type;
            nodeType = type;
        } else {
            stateType = type;
            nodeType = type;
        }
    }
    var iconSplit = nodeData.appearance.iconSet.split('.')[0].split('_');
    var f = iconSplit[iconSplit.length - 1];

    if (f === "dt" ||
        f === "ack" ||
        f === "stale") {
        iconSplit.pop();
        iconSplit.pop();
        // Get icon prefix acording to the state
        prefix = States[stateType][state].icon_prefix + "_" + f;
    } else {
        iconSplit.pop();
        prefix = States[stateType][state].icon_prefix;
    }
    iconSplit.forEach((s) => {
        imageName = imageName + s + "_";
    });

    if (!prefix) {
        return imageName;
    }

    if (apiNodeData.acknowledged === 1) {
        prefix = `${States[stateType][state].icon_prefix.split('.')[0]}_ack.png`;
        await checkImageExists(`${imageUrl}${imageName + prefix}`).then(exists => {
            if (!exists) {
                prefix = 'ack.png';
            }
        });
    }

    finalIcon = imageName + prefix;
    return finalIcon;
}

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

export const capitalizeWords = (str) => {
    return str.replace(/\b\w/g, char => char.toUpperCase());
};

export { getIconName, getRandomColor }