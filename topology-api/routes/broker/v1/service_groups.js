const { now } = require('lodash')
const { broker } = require('../../../axios')
const express = require('express')
const router = express.Router()
const { apiFunctions } = require('./func/index');

router.use(express.json())

router.get('/', async (req, res) => {
    await broker.post('/index.php?action=action&object=centreon_clapi', {
        "action": "show",
        "object": "SG"
    }).then(response => {

        res.send(response.data.result);

    }).catch(error => {
        res.status(500)
        res.send("failed")
    });
});

router.get('/get_state/:group_name', async (req, res) => {
    const group_name = req.params.group_name;

    try {
        const payload = await apiFunctions.getServiceGroupState(group_name);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

module.exports = router;