const { acl } = require("../../../../axios.js");

/**
 * 
 * @param {*} session_id 
 * @param {*} func 
 */

async function makeRequest(session_id, func, data) {
    const resp = await acl.post('/', {
        session_id,
        action: func,
        data
    });

    return resp.data;
}

const DBData = {
    /**
     * 
     * @param {*} host_id 
     * @param {*} session_id 
     */
    findHost: async (host_id, session_id) => {
        const resp = await makeRequest(session_id, "findHost", {
            host_id
        });

        return resp;
    },
    findService: async (service_id, session_id) => {
        const resp = await makeRequest(session_id, "findService", {
            service_id
        });

        return resp;
    },
    findHostGroup: async (group_id, session_id) => {
        const resp = await makeRequest(session_id, "findHostGroup", {
            hg_id: group_id
        });

        return resp;
    },
    findServiceGroup: async (group_id, session_id) => {
        const resp = await makeRequest(session_id, "findServiceGroup", {
            sg_id: group_id
        });

        return resp;
    }
};

module.exports.DBData = DBData;