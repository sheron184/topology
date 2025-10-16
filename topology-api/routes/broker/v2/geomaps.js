const express = require('express')
const { apiFunctions } = require('./func/index');
const { brokerData } = require('./func/broker_data');
const { DBData } = require('./func/db_data');
const { acl } = require('../../../axios');
const _ = require("lodash");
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

router.post('/process', async (req, res) => {
    const { data } = req.body;
    let objects = _.cloneDeep(data.objects);

    const all_hosts = await brokerData.hosts();
    const all_services = await brokerData.services();

    const promises = [
        apiFunctions.findHost(objects.host, all_hosts, all_services),
        apiFunctions.findService(objects.service, all_services),
        apiFunctions.getHostGroupState(objects.hostgroup, all_hosts),
        apiFunctions.getServiceGroupState(objects.servicegroup),
        DBData.findHost(objects.host, getSessionId(req)),
        DBData.findService(objects.service, getSessionId(req)),
        DBData.findHostGroup(objects.hostgroup, getSessionId(req)),
        DBData.findServiceGroup(objects.servicegroup, getSessionId(req)),
    ];

    const [
        host,
        service,
        hostgroup,
        servicegroup,
        hosts_db,
        services_db,
        hostgroup_db,
        servicegroup_db
    ] = await Promise.all(promises);


    objects.host = host.map((h) => {
        h.db_data = {
            geo_coords: hosts_db.filter((hst) => hst.host_name === h.be_data.name)[0].geo_coords
        };
        h.type = "host";
        h.display_prop = "host_name";
        h.key_prop = "host_id";
        return h;
    });
    objects.service = service.map((h) => {
        h.db_data = {
            geo_coords: services_db.filter((hst) => hst.service_id === h.be_data.service_id)[0].geo_coords
        };
        h.type = "service";
        h.key_prop = "service_id";
        h.display_prop = "service_description"
        return h;
    });
    objects.hostgroup = hostgroup.map((h) => {
        h.db_data = {
            geo_coords: hostgroup_db.filter((hst) => hst.hg_id === parseInt(h.group_id))[0].geo_coords
        };
        h.display_prop = "group_name";
        h.key_prop = "group_id";
        h.type = "hostgroup";
        return h;
    });
    objects.servicegroup = servicegroup.map((h) => {
        h.db_data = {
            geo_coords: servicegroup_db.filter((hst) => hst.sg_id === parseInt(h.group_id))[0].geo_coords
        };
        h.display_prop = "group_name";
        h.key_prop = "group_id";
        h.type = "servicegroup";
        return h;
    });

    res.json(objects);

});

module.exports = router;