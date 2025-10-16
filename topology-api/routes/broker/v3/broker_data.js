const { broker } = require("../../../axios.js");

const brokerData = {
  hosts: async () => {
    const response = await broker.get("/index.php?object=centreon_realtime_hosts&action=list&limit=10000");
    return response;
  },
  services: async () => {
    const response = await broker.get("/index.php?object=centreon_realtime_services&action=list&limit=10000");
    // console.log("Fetched services data from broker v2", response.data);
    return response;
  },
  hostgroups: async () => {
    const response = await broker.post("/index.php?action=action&object=centreon_clapi", {
      action: "show",
      object: "HG",
    });
    const p = await Promise.all(response.data.result.map(async (hg) => {
      const hosts = await brokerData.hostsOfHg(hg.name);
      return { ...hg, hosts };
    }));
    return p;
  },
  servicegroups: async () => {
    const response = await broker.post("/index.php?action=action&object=centreon_clapi", {
      action: "show",
      object: "SG",
    });

    return await Promise.all(response.data.result.map(async (sg) => {
      const services = await brokerData.servicesOfSg(sg.name);
      return { ...sg, services };
    }));
  },
  hostsOfHg: async (hgName) => {
    const response = await broker.post("/index.php?action=action&object=centreon_clapi", {
      action: "getmember",
      object: "HG",
      values: hgName,
    });
    return response.data.result;
  },
  servicesOfSg: async (sgName) => {
    const response = await broker.post("/index.php?action=action&object=centreon_clapi", {
      action: "getservice",
      object: "SG",
      values: sgName,
    });
    return response.data.result;
  }
}

module.exports = brokerData;