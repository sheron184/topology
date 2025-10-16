const express = require('express');
const router = express.Router();
const { acl } = require('../axios.js');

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

router.post('/is_admin', async (req, res) => {
    await acl.post('/', {
        "action": "isAdmin",
        "session_id": getSessionId(req)
    }).then(resp => {
        res.json(resp.data);
    });
});

router.get('/user', async (req, res) => {
    console.log("Fetching user details");
    const session_id = getSessionId(req);
    const aclUser = await aclFunc.aclUser(session_id);
    if (aclUser === "ACCESS_DENIED") {
        res.status(401).send("ACCESS_DENIED");
        return;
    }

    res.json(aclUser);
});

router.get('/all_users', async (req, res) => {
    const aclUsers = await aclFunc.allusers(req);
    res.json(aclUsers);
});

router.get('/map_users/:map_id', async (req, res) => {
    const { map_id } = req.params;

    const resp = await aclFunc.mapUsers(map_id, req);
    res.json(resp);
});

router.post('/add_user', async (req, res) => {
    const { data } = req.body;
    const resp = await acl.post('/', { action: "addUser", session_id: getSessionId(req), data });

    res.json(resp.data);
});

router.post('/add_multi_users', async (req, res) => {
    const { data } = req.body;
    const resp = await acl.post('/', { action: "addMultiUsers", session_id: getSessionId(req), data });

    res.json(resp.data);
});

router.post('/save_users', async (req, res) => {
    const { data, map_id } = req.body;
    const resp = await acl.post('/', {
        action: "saveMapUsers",
        session_id: getSessionId(req),
        data, map_id
    });
    res.json(resp.data);
});

router.post('/edit_user', async (req, res) => {
    const { data } = req.body;
    const resp = await acl.post('/', {
        action: "editContact",
        session_id: getSessionId(req),
        data
    });
    res.json(resp.data);
});

router.delete('/delete_user/:user', async (req, res) => {
    const { user } = req.params;
    const resp = await acl.post('/', { action: "deleteMapUser", session_id: getSessionId(req), user });
    res.json(resp.data);
});

router.delete('/delete_cg/:cg_id', async (req, res) => {
    const { cg_id } = req.params;
    const resp = await acl.post('/', { action: "deleteMapCg", session_id: getSessionId(req), cg_id });
    res.json(resp.data);
});

router.get('/allowed/:map_id', async (req, res) => {
    const { map_id } = req.params;

    const resp = await acl.post('/', {
        session_id: getSessionId(req),
        action: "isMapAllowed",
        data: {
            map_id
        }
    });

    if (resp.data.allowed) {
        res.json({
            allowed: true,
            edit: resp.data.edit
        });
    } else {
        res.status(403).json({
            allowed: false
        });
    }
});

const aclFunc = {
    isAdmin: async (session_id) => {

    },
    aclUser: async (session_id) => {
        try {
            const resp = await acl.post('/', {
                "action": "fetchUser",
                "session_id": session_id
            });
            return resp.data;
        } catch (error) {
            return error;
        }

    },
    aclMaps: async (session_id) => {

    },
    allusers: async (req) => {
        return await acl.post('/', {
            "action": "getAllUsers",
            "session_id": getSessionId(req)
        }).then(resp => {
            return resp.data;
        }).catch(error => {
            console.log(error)
        });
    },
    mapUsers: async (map_id, req) => {
        return await acl.post('/', {
            "action": "getMapUsers",
            "map_id": map_id,
            "session_id": getSessionId(req)
        }).then(resp => {
            return resp.data;
        }).catch(error => {
            console.log(error)
        });
    }
}

module.exports.aclRouter = router;
module.exports.aclFunc = aclFunc;