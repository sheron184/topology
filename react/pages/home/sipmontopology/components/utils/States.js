/**
 * Define Objects states 
 */

const States = {
    host: {
        "0": {
            state: "UP",
            label: "UP",
            color: "#88b917",
            secondry_color: '#62890a',
            icon_prefix: "up.png"
        },
        "1": {
            state: "DOWN",
            label: "DOWN",
            color: "#e00b3d",
            secondry_color: '#ff2457',
            icon_prefix: "down.png"
        },
        "2": {
            state: "UNREACHABLE",
            label: "UNREACHABLE",
            color: "#bcbdc0",
            secondry_color: '#939393',
            icon_prefix: "unreachable.png"
        },
        "4": {
            state: "PENDING",
            label: "PENDING",
            secondry_color: '#0e75a3',
            color: "#2AD1D4",
            icon_prefix: "pending.png"
        }
    },
    service: {
        "0": {
            state: "OK",
            label: "OK",
            secondry_color: '#62890a',
            color: "#88b917",
            icon_prefix: "ok.png"
        },
        "1": {
            state: "WARNING",
            label: "WARNING",
            secondry_color: '#a66713',
            color: "#ff9a13",
            icon_prefix: "warning.png"
        },
        "2": {
            state: "CRITICAL",
            label: "CRITICAL",
            secondry_color: '#ff2457',
            color: "#e00b3d",
            icon_prefix: "critical.png"
        },
        "3": {
            state: "UNKNOWN",
            label: "UNKNOWN",
            secondry_color: '#939393',
            color: "#bcbdc0",
            icon_prefix: "unknown.png"
        },
        "4": {
            state: "PENDING",
            label: "PENDING",
            secondry_color: '#0e75a3',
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
            secondry_color: '#62890a',
            color: "#88b917",
            icon_prefix: "ok.png"
        },
        "1": {
            state: "CRITICAL",
            label: "CRITICAL",
            secondry_color: '#ff2457',
            color: "#e00b3d",
            icon_prefix: "critical.png"
        },
        "2": {
            state: "WARNING",
            label: "WARNING",
            secondry_color: '#a66713',
            color: "#ff9a13",
            icon_prefix: "warning.png"
        },
    },
    metric: {
        "0": {
            state: "OK",
            label: "OK",
            secondry_color: '#62890a',
            color: "#88b917",
            icon_prefix: "ok.png",
            row_class_name: "metric_grid_row_ok"
        },
        "1": {
            state: "WARNING",
            label: "WARNING",
            secondry_color: '#a66713',
            color: "#ff9a13",
            icon_prefix: "warning.png",
            row_class_name: "metric_grid_row_warning"
        },
        "2": {
            state: "CRITICAL",
            label: "CRITICAL",
            secondry_color: '#ff2457',
            color: "#e00b3d",
            icon_prefix: "critical.png",
            row_class_name: "metric_grid_row_critical"
        },
        "3": {
            state: "UNKNOWN",
            label: "UNKNOWN",
            secondry_color: '#939393',
            color: "#bcbdc0",
            icon_prefix: "unknown.png",
            row_class_name: "metric_grid_row_unknown"
        },
        "4": {
            state: "PENDING",
            label: "PENDING",
            secondry_color: '#0e75a3',
            color: "#2AD1D4",
            icon_prefix: "pending.png",
            row_class_name: "metric_grid_row_pending"
        },
        "5": {
            state: "DOWN",
            label: "DOWN",
            secondry_color: '#ff2457',
            color: "#e00b3d",
            icon_prefix: "down.png"
        }
    }
}

export default States;