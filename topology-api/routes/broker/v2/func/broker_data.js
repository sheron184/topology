const fs = require("fs");
const util = require("util");
const readFileAsync = util.promisify(fs.readFile);
const logger = require("../../../../logger.js");
const { broker, requestApiToken } = require("../../../../axios.js");
const { getCronData } = require("../../../../services/cron.js");

// Initialize cache
const NodeCache = require("node-cache");
const brokerCache = new NodeCache({ deleteOnExpire: true });

const cacheTime = 0; // 5 seconds

function readCronData() {
  // const rd = await readFileAsync(`/opt/sipmontopology/cron_data.json`, "utf8");
  // const json = JSON.parse(rd);
  // return json;
  return getCronData();
}

/**
 * @namespace brokerData
 * @description Provides various methods to interact with the broker API for retrieving and caching data related to hosts, services, host groups, and service groups.
 *
 * @property {Function} singleService - Fetches data for a single service based on host name and service description.
 * @property {Function} singleHost - Fetches data for a single host based on host name.
 * @property {Function} hosts - Retrieves a list of all hosts from cron data.
 * @property {Function} services - Retrieves a list of all services from cron data.
 * @property {Function} hostgroups - Retrieves a list of all host groups from cron data.
 * @property {Function} servicegroups - Retrieves a list of all service groups from cron data.
 * @property {Function} servicesOfAHost - Fetches all services associated with a specific host.
 * @property {Function} servicesOfAHostCron - Filters services of a host from a given list of services.
 * @property {Function} servicesOfAGroup - Fetches all services associated with a specific group.
 * @property {Function} hostsOfAGroup - Fetches all hosts associated with a specific group.
 * @property {Function} macrosOfService - Fetches macros of a specific service based on host name and service description.
 * @property {Function} hostsFromBroker - Fetches a list of all hosts directly from the broker.
 * @property {Function} servicesFromBroker - Fetches a list of all services directly from the broker.
 * @property {Function} hostGroupsFromBroker - Fetches a list of all host groups directly from the broker.
 * @property {Function} serviceGroupsFromBroker - Fetches a list of all service groups directly from the broker.
 * @property {Function} getPerformanceMetrics - Fetches performance metrics for a specific service within a given time range.
 */
const brokerData = {
  singleService: async (host_name, service_description) => {
    const payload = await broker.get(
      `index.php?object=centreon_realtime_services&action=list&search=${service_description}&searchHost=${host_name}`
    ).catch(error => {
      logger.error("Error fetching service from broker", {
        message: error,
        status: 500,
        method: req.method,
        url: req.url,
      });
    });
    if (!payload || payload.data.length === 0) {
      return null;
    }
    return payload.data[0] ?? null;
  },
  singleHost: async (host_name) => {
    const data = brokerCache.get(`host_${host_name}_status`);

    if (data) {
      return data;
    }

    // return (await readCronData()).hosts.find((h) => h.name === host_name) || null;

    const payload = await broker.get(
      `index.php?object=centreon_realtime_hosts&action=list&search=${host_name}`
    ).catch(error => {
      logger.error(`Error fetching host:${host_name} from broker`, {
        message: error,
        status: 500,
      });
    });

    if (!payload) {
      return null;
    }

    brokerCache.set(`host_${host_name}_status`, payload.data[0], cacheTime);

    return payload.data[0];
  },
  hosts: async () => {
    try {
      const cron_data = readCronData();
      return cron_data.hosts;
    } catch (error) {
      logger.error("Error fetching hosts from cron_data", {
        message: error,
        status: 500,
      });
    }
  },
  services: async () => {
    try {
      const cron_data = readCronData();
      return cron_data.services;
    } catch (error) {
      logger.error("Error fetching services from cron_data", {
        message: error,
        status: 500,
      });
    }
  },
  hostgroups: async () => {
    try {
      return readCronData().hostgroups;
    } catch (error) {
      logger.error("Error fetching hostgroups from cron_data", {
        message: error,
        status: 500,
      });
    }
  },
  servicegroups: async () => {
    try {
      const cron_data = readCronData();
      return cron_data.servicegroups;
    } catch (error) {
      logger.error("Error fetching servicegroups from cron_data", {
        message: error,
        status: 500,
      });
    }
  },
  servicesOfAHost: async (host_name) => {
    const payload = await broker.get(
      `index.php?object=centreon_realtime_services&action=list&searchHost=${host_name}`
    ).catch(error => {
      logger.error(`Error fetching services of host:${host_name} from broker`, {
        message: error,
        status: 500,
      });
    });
    if (!payload || !payload.data) {
      return [];
    }
    return payload.data || [];
  },
  servicesOfAHostCron: (host_name, services) => {
    return services.filter((s) => s.host_name === host_name);
  },
  servicesOfAGroup: async (group) => {
    const data = brokerCache.get(`services_of_group_${group}`);

    if (data) {
      return data;
    }

    const payload = await broker.post(
      "/index.php?action=action&object=centreon_clapi",
      {
        action: "getservice",
        object: "SG",
        values: group,
      }
    ).catch(error => {
      logger.error(`Error fetching services of group:${group} from php API`, {
        message: error,
        status: 500,
      });
    });

    if (!payload || !payload.data || !payload.data.result) {
      return [];
    }

    brokerCache.set(
      `services_of_group_${group}`,
      payload.data.result,
      cacheTime
    );

    return payload.data.result;
  },
  hostsOfAGroup: async (group) => {
    const data = brokerCache.get(`hosts_of_group_${group}`);

    if (data) {
      return data;
    }

    const payload = await broker.post(
      "/index.php?action=action&object=centreon_clapi",
      {
        action: "getmember",
        object: "HG",
        values: group,
      }
    ).catch(error => {
      logger.error(`Error fetching hosts of group:${group} from php API`, {
        message: error,
        status: 500,
      });
    });

    if (!payload || !payload.data || !payload.data.result) {
      return [];
    }

    brokerCache.set(`hosts_of_group_${group}`, payload.data.result, cacheTime);

    return payload.data.result;
  },
  macrosOfService: async (host_name, service_description, req) => {
    const data = brokerCache.get(
      `macros_of_${host_name}_${service_description}`
    );

    if (data) {
      return data;
    }

    const payload = await broker.post(
      "/index.php?action=action&object=centreon_clapi",
      {
        action: "getmacro",
        object: "service",
        values: `${host_name};${service_description}`,
      }
    ).catch(error => {
      logger.error(
        `Error fetching macros of service:${service_description} from php API`,
        {
          message: error,
          status: 500,
        }
      );
    });

    if (!payload || !payload.data || !payload.data.result) {
      return [];
    }

    brokerCache.set(
      `macros_of_${host_name}_${service_description}`,
      payload.data.result,
      cacheTime
    );

    return payload.data.result;
  },
  hostsFromBroker: async () => {
    const payload = await broker.get(
      "/index.php?object=centreon_realtime_hosts&action=list&limit=30000&viewType=all"
    ).catch(error => {
      logger.error(`Error fetching hosts from broker`, {
        message: error,
        status: 500,
      });
    });

    if (!payload || !payload.data) {
      return [];
    }
    return payload.data;
  },
  servicesFromBroker: async () => {
    const payload = await broker.get(
      "/index.php?object=centreon_realtime_services&action=list&limit=100000&viewType=all"
    ).catch(error => {
      logger.error(`Error fetching services from broker`, {
        message: error,
        status: 500,
      });
    });
    if (!payload || !payload.data) {
      return [];
    }
    return payload.data;
  },
  hostGroupsFromBroker: async () => {
    const payload = await broker.post(
      "/index.php?action=action&object=centreon_clapi",
      {
        action: "show",
        object: "HG",
      }
    ).catch(error => {
      logger.error(`Error fetching host groups from broker`, {
        message: error,
        status: 500,
      });
    });
    if (!payload || !payload.data || !payload.data.result) {
      return [];
    }
    return payload.data.result;
  },
  serviceGroupsFromBroker: async () => {
    const payload = await broker.post(
      "/index.php?action=action&object=centreon_clapi",
      {
        action: "show",
        object: "SG",
      }
    ).catch(error => {
      logger.error(`Error fetching service groups from broker`, {
        message: error,
        status: 500,
      });
    });
    if (!payload || !payload.data || !payload.data.result) {
      return [];
    }
    return payload.data.result;
  },
  getPerformanceMetrics: async (host_id, service_id, start, end) => {
    try {
      const apiToken = process.env.API_KEY || await requestApiToken();
      const payload = await broker.get(
        `/latest/monitoring/hosts/${host_id}/services/${service_id}/metrics/performance`,
        {
          params: {
            start,
            end,
          },
          headers: {
            "X-AUTH-TOKEN": apiToken,
          },
        }
      );
      if (!payload || !payload.data) {
        throw new Error("No data received from performance metrics API");
      }
      return payload.data;
    } catch (error) {
      // Log the error for debugging purposes
      console.error("Error fetching performance metrics:", error);
      throw error;
    }
  },
  hostsOfAGroupFromCronData: async (group) => {
    const cron_data = readCronData();
    const hgs = cron_data.hostgroups;
    hg = hgs.filter((h) => h.name === group)[0];
    return hg.hosts;
  },
};

module.exports.brokerData = brokerData;