const express = require('express')
const { apiFunctions } = require('./func/index');
const router = express.Router()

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

router.get('/find/:service_id', async (req, res) => {
    const service_id = req.params.service_id;
    
    try {
        const payload = await apiFunctions.findService(service_id);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

module.exports = router;