const axios = require('axios');

const SIPMON_IP = process.env.SIPMON_IP;

const centreon_api_latest = axios.create({
    baseURL: `http://${SIPMON_IP}/sipmon/api/`,
    headers: {
        'Content-Type': 'application/json',
        'X-AUTH-TOKEN': '9kftPl14foxTsYY3++tUVeMlgtblL1evPeCdt+8iUvi0JgATfR78Zyt6At4C4B1t' 
    },
});

module.exports.centreon_api_latest = centreon_api_latest;