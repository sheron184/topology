import axios from 'axios';

const hostname = window.location.hostname;
const protocol = window.location.protocol;

const axiosExpress = axios.create({
    baseURL: `${protocol}//${hostname}:4000/topologyapi`,
    headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    },
    withCredentials: true
});

export { axiosExpress }
