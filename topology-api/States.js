/**
 * Define Objects states 
 */

const States = {
    host: {
        "0": {
            state: "UP",
            label: "UP",
            color: "#88b917",
            icon_prefix: "up.png"
        },
        "1": {
            state: "DOWN",
            label: "DOWN",
            color: "#e00b3d",
            icon_prefix: "down.png"
        },
        "2": {
            state: "UNREACHABLE",
            label: "UNREACHABLE",
            color: "#bcbdc0",
            icon_prefix: "unreachable.png"
        },
    },
    service: {
        "0": {
            state: "OK",
            label: "OK",
            color: "#88b917",
            icon_prefix: "ok.png"
        },
        "1": {
            state: "WARNING",
            label: "WARNING",
            color: "#ff9a13",
            icon_prefix: "warning.png"
        },
        "2": {
            state: "CRITICAL",
            label: "CRITICAL",
            color: "#e00b3d",
            icon_prefix: "critical.png"
        },
        "3": {
            state: "UNKNOWN",
            label: "UNKNOWN",
            color: "#bcbdc0",
            icon_prefix: "unknown.png"
        },
        "4": {
            state: "PENDING",
            label: "PENDING",
            color: "#2AD1D4",
            icon_prefix: "pending.png"
        },
	"5": {
            state: "DOWN",
            label: "DOWN",
            secondry_color: '#ff2457',
            color: "#e00b3d",
            icon_prefix: "down.png"
        }
    },
    map: {
        "0": {
            state: "OK",
            label: "OK",
            color: "#88b917",
            icon_prefix: "ok.png"
        },
        "1": {
            state: "CRITICAL",
            label: "CRITICAL",
            color: "#e00b3d",
            icon_prefix: "critical.png"
        },
        "2": {
            state: "WARNING",
            label: "WARNING",
            color: "#ff9a13",
            icon_prefix: "warning.png"
        },
    }
}

module.exports.States = States;
