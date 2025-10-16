const express = require('express')
const router = express.Router()
const { apiFunctions } = require('./func/index');

router.use(express.json())

router.get('/', async (req, res) => {
    try {
        const payload = await apiFunctions.getAllHosts();
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

router.get('/find/:id', async (req, res) => {
    const host_id = req.params.id;
    
    try {
        const payload = await apiFunctions.findHost(host_id);
        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }

});

module.exports = router;