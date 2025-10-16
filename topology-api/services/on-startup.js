const { startBrokerDataCron } = require("./cron.js");

const OnStartUp = {
  startBrokerDataCron: startBrokerDataCron
}

module.exports = OnStartUp;