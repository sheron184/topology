require("dotenv").config();
const fs = require("node:fs");
const axios = require("axios");
const querystring = require("querystring");
const helpers = require("./lib/helpers");
const https = require("https");

const agent = new https.Agent({
  rejectUnauthorized: false
});

const SIPMON_VERSION = "v2";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SIPMON_IP = helpers.getIPAddress();
const PROTOCOL = process.env.PROTOCOL || "http";

const BASE_URL = `${PROTOCOL}://${SIPMON_IP}/sipmon/api`;
const BASE_URL_V2 = `${PROTOCOL}://${SIPMON_IP}/sipmon/api/latest`;

let AUTH_TOKEN = null;

const broker = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "centreon-auth-token": AUTH_TOKEN,
  },
});

const brokerV2 = axios.create({
  baseURL: `${BASE_URL_V2}`,
  headers: {
    "Content-Type": "application/json",
    "X-AUTH-TOKEN": process.env.BROKER_AUTH_TOKEN,
  },
});

const loginInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
});

const acl = axios.create({
  baseURL: `${PROTOCOL}://${SIPMON_IP}/sipmon/modules/sipmontopology/ajax/ajax.php`,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Requests a new API token from the latest login endpoint.
 *
 * @async
 * @function requestApiToken
 * @returns {Promise<string>} - A promise that resolves to the new API token.
 * @throws Will throw an error if the request fails.
 */
const requestApiToken = async () => {
  try {
    const response = await loginInstance.post(`/latest/login`, {
      "security": {
        "credentials": {
          "login": ADMIN_USERNAME,
          "password": ADMIN_PASSWORD
        }
      }
    });

    const apiToken = response.data.security.token;
    process.env.API_KEY = apiToken;
    return apiToken;
  } catch (error) {
    console.error("Error in requestApiToken:", error.response ? error.response.data : error.message);
    throw new Error("Error requesting API token!");
  }
};

/**
 * Intercepts failed Axios requests and retries them after re-authentication.
 *
 * This interceptor handles cases where the server responds with a 401 (Unauthorized)
 * or 403 (Forbidden) status code. It attempts to re-authenticate using predefined
 * credentials and retries the original request with a new authentication token.
 *
 * @async
 * @function axiosRetryInterceptor
 * @param {Object} error - The error object from the failed Axios request.
 * @param {Object} error.config - The original request configuration.
 * @param {Object} error.response - The response object from the failed request.
 * @param {number} error.response.status - The HTTP status code of the response.
 * @returns {Promise} - A promise that resolves to the result of the retried request
 *                      or rejects with an error message.
 *
 * @example
 * axios.interceptors.response.use(
 *   response => response,
 *   axiosRetryInterceptor
 * );
 *
 * @throws Will throw an error if re-authentication fails or if the original request
 *         fails again after re-authentication.
 */

const axiosRetryInterceptor = async (error) => {
  const originalRequest = error.config;
  if (error.response) {
    if (
      error.response.status === 401 ||
      (error.response.status === 403 && !originalRequest._retry)
    ) {
      originalRequest._retry = true;

      try {

        if (AUTH_TOKEN) {
          originalRequest.headers["centreon-auth-token"] = `${AUTH_TOKEN}`;
          return axios(originalRequest);
        }

        // Re-authenticate
        const formData = querystring.stringify({
          username: ADMIN_USERNAME,
          password: ADMIN_PASSWORD,
        });

        const config = {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        };

        const response = await axios.post(
          `${BASE_URL}/index.php?action=authenticate`,
          formData,
          config
        );
        const newAuthToken = response.data.authToken;
        console.log("Obtained new auth token:", newAuthToken);

        process.env.BROKER_AUTH_TOKEN = newAuthToken;
        AUTH_TOKEN = newAuthToken;

        originalRequest.headers["centreon-auth-token"] = `${newAuthToken}`;

        return axios(originalRequest);
      } catch (authError) {
        return Promise.reject("Error connecting to broker!");
      }
    }
  }

  return Promise.reject(error);
};

/**
 * Intercepts failed Axios requests and retries them after re-authentication using the latest login endpoint.
 *
 * This interceptor handles cases where the server responds with a 401 (Unauthorized)
 * or 403 (Forbidden) status code. It attempts to re-authenticate using predefined
 * credentials and retries the original request with a new API token.
 *
 * @async
 * @function axiosRetryInterceptorLatest
 * @param {Object} error - The error object from the failed Axios request.
 * @param {Object} error.config - The original request configuration.
 * @param {Object} error.response - The response object from the failed request.
 * @param {number} error.response.status - The HTTP status code of the response.
 * @returns {Promise} - A promise that resolves to the result of the retried request
 *                      or rejects with an error message.
 *
 * @example
 * axios.interceptors.response.use(
 *   response => response,
 *   axiosRetryInterceptorLatest
 * );
 *
 * @throws Will throw an error if re-authentication fails or if the original request
 *         fails again after re-authentication.
 */

const axiosRetryInterceptorLatest = async (error) => {
  const originalRequest = error.config;
  if (error.response) {
    if (
      error.response.status === 401 ||
      (error.response.status === 403 && !originalRequest._retry)
    ) {
      originalRequest._retry = true;

      try {
        const newApiToken = await requestApiToken();

        originalRequest.headers["X-AUTH-TOKEN"] = `${newApiToken}`;

        return axios(originalRequest);
      } catch (authError) {
        console.error("axios.js ln 170:", authError);
        return Promise.reject("Error requesting new API token!");
      }
    }
  }

  return Promise.reject(error);
};

broker.interceptors.response.use(null, axiosRetryInterceptor);
// broker.interceptors.response.use(null, axiosRetryInterceptorLatest);

brokerV2.interceptors.response.use(null, axiosRetryInterceptorLatest);

module.exports.broker = broker;
module.exports.acl = acl;
module.exports.requestApiToken = requestApiToken;
module.exports.brokerV2 = brokerV2; 