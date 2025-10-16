require("dotenv").config();
const fs = require("node:fs");
const axios = require("axios");
const querystring = require("querystring");
const helpers = require("./lib/helpers");

const SIPMON_VERSION = "v2";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SIPMON_IP = helpers.getIPAddress();

const BASE_URL = `http://${SIPMON_IP}/sipmon/api`;

const broker = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "centreon-auth-token": process.env.BROKER_AUTH_TOKEN,
  },
});

const acl = axios.create({
  baseURL: `http://${SIPMON_IP}/sipmon/modules/sipmontopology/ajax/ajax.php`,
  headers: {
    "Content-Type": "application/json",
  },
});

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

        process.env.BROKER_AUTH_TOKEN = newAuthToken;

        originalRequest.headers["centreon-auth-token"] = `${newAuthToken}`;

        return axios(originalRequest);
      } catch (authError) {
        return Promise.reject("Error connecting to broker!");
      }
    }
  }

  return Promise.reject(error);
};

broker.interceptors.response.use(null, axiosRetryInterceptor);

module.exports.broker = broker;
module.exports.acl = acl;
