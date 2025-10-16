const express = require('express')
const router = express.Router()
const { apiFunctions } = require('./func/index');

router.use(express.json())

router.get('/', async (req, res) => {
    try {
        const payload = await apiFunctions.getHostGroups();
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

router.get('/get_state/:group_name', async (req, res) => {
    const group_name = req.params.group_name;

    try {
        const payload = await apiFunctions.getHostGroupState(group_name);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }

});

module.exports = router;