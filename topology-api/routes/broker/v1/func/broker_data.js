const { broker } = require('../../../../axios.js');

// Initialize cache
const NodeCache = require("node-cache");
const brokerCache = new NodeCache({deleteOnExpire: true});

const cacheTime = 90; // 90 seconds

const brokerData = { 
    hosts: async () => {
        const data = brokerCache.get("centreon_realtime_hosts");

        if (data !== undefined) { 
            return data;
        }

        const payload = await broker.get('/index.php?object=centreon_realtime_hosts&action=list&limit=30000&viewType=all');
        brokerCache.set("centreon_realtime_hosts", payload.data, cacheTime);

        return payload.data;
    },

    services: async () => {
        const data = brokerCache.get("centreon_realtime_services");

        if (data !== undefined) {
            return data;
        }

        const payload = await broker.get('/index.php?object=centreon_realtime_services&action=list&limit=100000&viewType=all');
        brokerCache.set("centreon_realtime_services", payload.data, cacheTime);

        return payload.data;
    },

    hostgroups: async () => {
        const data = brokerCache.get("centreon_realtime_hostgroups");

        if (data !== undefined) {
            return data;
        }

        const payload = await broker.post('/index.php?action=action&object=centreon_clapi', {
            "action": "show",
            "object": "HG"
        });

        brokerCache.set("centreon_realtime_hostgroups", payload.data.result, cacheTime);
        return payload.data.result;

    },

    servicegroups: async () => {
        const data = brokerCache.get("centreon_realtime_servicegroups");

        if (data !== undefined) {
            return data;
        }

        const payload = await broker.post('/index.php?action=action&object=centreon_clapi', {
            "action": "show",
            "object": "SG"
        });

        brokerCache.set("centreon_realtime_servicegroups", payload.data.result, cacheTime);
        return payload.data.result;
    },

    servicesOfAGroup: async (group) => {
        const data = brokerCache.get(`services_of_group_${group}`);

        if (data !== undefined) {
            return data;
        }

        const payload = await broker.post('/index.php?action=action&object=centreon_clapi', {
            "action": "getservice",
            "object": "SG",
            "values": group
        });

        brokerCache.set(`services_of_group_${group}`, payload.data.result, cacheTime);

        return payload.data.result;
    },

    hostsOfAGroup: async (group) => {
        const data = brokerCache.get(`hosts_of_group_${group}`);

        if (data !== undefined) {
            return data;
        }

        const payload = await broker.post('/index.php?action=action&object=centreon_clapi', {
            "action": "getmember",
            "object": "HG",
            "values": group
        });

        brokerCache.set(`hosts_of_group_${group}`, payload.data.result, cacheTime);

        return payload.data.result;
    }

}

module.exports.brokerData = brokerData;