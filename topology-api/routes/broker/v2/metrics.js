const express = require('express')
const { acl } = require('../../../axios');
const router = express.Router();

router.use(express.json());

// Get session_id from cookie header
function getSessionId(req) {
    const cookies = req.headers.cookie;
    const sp = cookies.split(';');
    let session_id = null;

    sp.forEach(s => {
        const ssp = s.trim().split('=');
        if (ssp[0] === 'PHPSESSID') {
            session_id = ssp[1];
        }
    });

    return session_id;
}

router.get('/:metric_name', async (req, res) => {
    const metric_name = req.params.metric_name;

    const resp = await acl.post('/', {
        session_id: getSessionId(req),
        data: {
            "metric_name": metric_name
        }
    });

    res.json(resp.data);
});

router.get('/find/:service_id', async (req, res) => {
    const service_id = req.params.service_id;

    const resp = await acl.post('/', {
        session_id: getSessionId(req),
        action: "findMetricsOfService",
        data: {
            service_id
        }
    });

    res.json(resp.data);
});

router.get('/state/:metric_id', async (req, res) => {
    const metric_id = req.params.metric_id;

    const resp = await acl.post('/', {
        session_id: getSessionId(req),
        action: "findMetric",
        data: {
            metric_id
        }
    });

    res.json(resp.data);
});

router.post('/metric_table', async (req, res) => {
    const data = req.body;

    // If all the metrics are selected
    if (data.show_all_metrics) {
        const resp = await acl.post('/', {
            session_id: getSessionId(req),
            action: "findMetricsOfService",
            data: {
                service_id: data.service_id
            }
        });
        res.json(resp.data);
        return;
    }

    const resp = await acl.post('/', {
        session_id: getSessionId(req),
        action: "getMultipleMetrics",
        data: {
            metrics: data.selected_metrics.map((mt) => {
                return {
                    metric_name: mt.label,
                    metric_id: mt.id
                }
            })
        }
    });

    res.json(resp.data);

});

// router.get('/perfdata/:host_name/:service_description', async (req, res) => {
//     const service_description = req.params.service_description;
//     const host_name = req.params.host_name;

//     if (!service_description || !host_name) {
//         res.sendStatus(400);
//         return;
//     }

//     const service = await brokerData.singleService(host_name, service_description);
//     const serviceMacros = await brokerData.macrosOfService(host_name, service_description);
//     const warningMacro = serviceMacros.filter((macro) => macro["macro name"] === "WARNING")[0];
//     const criticalMacro = serviceMacros.filter((macro) => macro["macro name"] === "CRITICAL")[0];

//     if (service.perfdata) {
//         const perfdata = service.perfdata;
//         const metricData = perfdata.split(" ");
//         let metrics = metricData.map((mt) => {
//             let name;
//             let value;

//             const matches_metricName = mt.match(/'([^']+)'/);

//             let valuesRegex = /=(.*?);/g;
//             let matches_metricValue;
//             let extractedValue = [];

//             while ((matches_metricValue = valuesRegex.exec(mt)) !== null) {
//                 extractedValue.push(matches_metricValue[1].trim());
//             }

//             if (matches_metricName && matches_metricName.length > 1) {
//                 name = matches_metricName[1];
//             }

//             return {
//                 name,
//                 extractedValue: extractedValue[0]
//             }
//         });

//         metrics = metrics.map((mt) => {
//             let numValue = mt.extractedValue.match(/\d+/);
//             let state = 0;

//             if (numValue) {
//                 mt.extractedValue = parseInt(numValue[0]);

//                 const warningMacroValue = parseInt(warningMacro["macro value"]);
//                 const criticalMacroValue = parseInt(criticalMacro["macro value"]);

//                 if (warningMacroValue) {
//                     if (numValue > warningMacroValue) {
//                         state = 2;
//                     }
//                 }

//                 if (criticalMacroValue) {
//                     if (numValue > criticalMacroValue) {
//                         state = 1;
//                     }
//                 }

//             }
//             mt.state = state;

//             return mt;
//         });

//         res.json({
//             perfdata,
//             metrics
//         });

//         return;
//     }

//     res.send("No perfdata found");

// });

module.exports = router;