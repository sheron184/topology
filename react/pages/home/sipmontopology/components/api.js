import axios from 'axios';

const hostname = window.location.hostname;
//const hostname = "192.168.59.233";

const axiosExpress = axios.create({
    baseURL: `http//${hostname}:4000`,
    headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    },
    withCredentials: true
});

export { axiosExpress }
//asdas