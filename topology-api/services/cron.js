const cron = require("node-cron");
const brokerData = require("../routes/broker/v3/broker_data.js");

let cronData = {
  hosts: [],
  services: [],
  hostgroups: [],
  servicegroups: [],
};

async function getHosts() {
  const hostsResponse = await brokerData.hosts();
  cronData.hosts = hostsResponse.data.map((host) => {
    return {
      ...host,
      services: cronData.services.filter((service) => service.name === host.name)
    }
  });
}

async function getServices() {
  const servicesResponse = await brokerData.services();
  cronData.services = servicesResponse.data;
}

async function getHostGroups() {
  const hostGroupsResponse = await brokerData.hostgroups();
  cronData.hostgroups = hostGroupsResponse.map((hg) => {
    return {
      ...hg,
      hosts: hg.hosts.map((host) => {
        return cronData.hosts.find((h) => h.name === host.name);
      })
    }
  });
}

async function getServiceGroups() {
  const serviceGroupsResponse = await brokerData.servicegroups();
  cronData.servicegroups = serviceGroupsResponse.map((sg) => {
    return {
      ...sg,
      services: sg.services.map((service) => {
        return cronData.services.find((s) => service["service description"] === s.description);
      })
    }
  });
}

async function startBrokerDataCron() {
  cron.schedule("*/15 * * * * *", async () => {
    await getHosts();
    await getServices();
    await getServiceGroups();
    await getHostGroups();
  });
}

function getCronData() {
  return cronData;
}

module.exports = {
  startBrokerDataCron,
  getCronData,
  cronData,
};