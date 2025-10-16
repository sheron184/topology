const express = require('express')
const router = express.Router()
const { apiFunctions } = require('./func/index');
const { centreon_clapi } = require('./func/centreon_clapi');
const { brokerData } = require('./func/broker_data');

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
        const promises = [
            brokerData.hostsOfAGroup(group_name),
            brokerData.hosts()
        ]

        const [hosts_of_group, hosts] = await Promise.all(promises);
        const payload = apiFunctions.hostGroupSummary(hosts_of_group.map((h) => {
            return {
                host_id: h.id,
                host_name: h.name
            }
        }), null);

        res.json(payload);

    } catch (error) {
        res.status(500);
        console.log(error);
    }
});

router.get('/get_hosts/:group_name', async (req, res) => {
    const group_name = req.params.group_name;
    // const p = await centreon_clapi.hostsOfAGroup(group_name);
    const p = await brokerData.hostsOfAGroup(group_name);
    res.json(p)
});

module.exports = router;