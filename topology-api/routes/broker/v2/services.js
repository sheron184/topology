const express = require('express')
const { apiFunctions } = require('./func/index');
const { brokerData } = require('./func/broker_data');
const router = express.Router()
const { broker } = require('../../../axios.js')

router.use(express.json())

router.get('/:host', async (req, res) => {
    const host_id = req.params.host;

    try {
        const payload = await apiFunctions.getServicesOfHost(host_id);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }

});

router.post('/find', async (req, res) => {
    const { host_name, service_description } = req.body;

    try {
        const payload = await apiFunctions.findService(`${service_description},${host_name}`);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

router.get('/', async (req, res) => {
    // const payload = await broker.get('/index.php?object=centreon_realtime_services&action=list&limit=100000&viewType=all');

    const resp = await brokerData.services();
    res.json(resp);
});

module.exports = router;