const cors = require("cors");
const express = require("express");
const app = express();
const path = require("path");
const bodyParse = require("body-parser");
const fs = require("fs");
const { exec } = require("child_process");
const util = require("util");
const readFileAsync = util.promisify(fs.readFile);
const winston = require('winston');
const expressWinston = require('express-winston');
const logger = require('./logger'); // Import the logger
const chokidar = require("chokidar");
const mapsPath = path.join(__dirname, "maps");
const onStartUp = require("./services/on-startup.js");

require("dotenv").config();

const SIPMON_VERSION = "v2";

const corsOptions = {
  credentials: true,
  origin: function (origin, callback) {
    callback(null, true);
  },
};

// --------------------
// FIXED CHOKIDAR WATCH
// --------------------

app.use(bodyParse.json({ limit: "35mb" }));
app.use(express.json());
app.use(cors(corsOptions));

// ---------------------
// SESSION COOKIE CHECK
// ---------------------
function getSessionId(req) {
  const cookies = req.headers.cookie;
  if (!cookies) return null;

  const sp = cookies.split(";");
  let session_id = null;

  sp.forEach((s) => {
    const ssp = s.trim().split("=");
    if (ssp[0] === "PHPSESSID") {
      session_id = ssp[1];
    }
  });

  return session_id;
}

// Middleware: check PHPSESSID
app.use(function (req, res, next) {
  const session_id = getSessionId(req);
  if (session_id === null) {
    res.status(401).send("AUTH_ERROR");
  } else {
    next();
  }
});

// --------------------
// RUN ON STARTUP
// --------------------
onStartUp.startBrokerDataCron();

// -------------------
// ROUTES
// -------------------
const { mapRouter } = require(`./routes/maps`);
const utilsRouter = require(`./routes/utils`);
const { aclRouter } = require(`./routes/acl`);
const hostsRouter = require(`./routes/broker/${SIPMON_VERSION}/hosts`);
const servicesRouter = require(`./routes/broker/${SIPMON_VERSION}/services`);
const hostGroupRouter = require(`./routes/broker/${SIPMON_VERSION}/host_groups`);
const serviceGroupRouter = require(`./routes/broker/${SIPMON_VERSION}/service_groups`);
const metricsRouter = require(`./routes/broker/${SIPMON_VERSION}/metrics`);
const geoMapRouter = require(`./routes/broker/${SIPMON_VERSION}/geomaps`);
const performanceRouter = require(`./routes/broker/${SIPMON_VERSION}/performance`);
const templateRouter = require(`./routes/templates`);

app.use("/topologyapi/maps", mapRouter);
app.use("/topologyapi/acl", aclRouter);
app.use("/topologyapi/", utilsRouter);
app.use("/topologyapi/hosts", hostsRouter);
app.use("/topologyapi/services", servicesRouter);
app.use("/topologyapi/host_groups", hostGroupRouter);
app.use("/topologyapi/service_groups", serviceGroupRouter);
app.use("/topologyapi/metrics", metricsRouter);
app.use("/topologyapi/geomaps", geoMapRouter);
app.use("/topologyapi/performance", performanceRouter);
app.use("/topologyapi/templates", templateRouter);

// --------------------
// STATIC FILE SERVE
// --------------------
app.use(express.static("public"));
app.use(express.static("public/uploads"));

// --------------------
// LOGGING + ERRORS
// --------------------
app.use(expressWinston.errorLogger({
  winstonInstance: logger
}));

app.use((err, req, res, next) => {
  logger.error('Error occurred', {
    message: err.message,
    stack: err.stack,
    status: err.status || 500,
    method: req.method,
    url: req.url,
    headers: req.headers,
    body: req.body,
    query: req.query,
    response: err.response ? {
      status: err.response.status,
      headers: err.response.headers,
      data: err.response.data
    } : undefined
  });
  res.status(err.status || 500).json({ error: err.message });
});

module.exports = app;
