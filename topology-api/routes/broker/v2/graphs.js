// const { centreon_api_latest } = require('./func/centreon_api_latest');
const axios = require('axios');
const express = require('express');
const router = express.Router();

router.use(express.json());

router.get('/', async (req, res) => {
    const payload = await axios.get('http://' + process.env.SIPMON_IP + '/sipmon/api/latest/monitoring/services?search=<string>&limit=10&page=1&sort_by=<string>', {
        headers: {
            'Content-Type': 'application/json',
            'X-AUTH-TOKEN': '9kftPl14foxTsYY3++tUVeMlgtblL1evPeCdt+8iUvi0JgATfR78Zyt6At4C4B1t' 
        },
    }).then(response => {
        res.json(response.data);
    }).catch(error => {
        console.log(error);
    });
    // res.send(payload);
});

module.exports = router;
 