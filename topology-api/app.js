const cors = require("cors");
const express = require("express");
const app = express();
const path = require("path");
const bodyParse = require("body-parser");
const fs = require("fs");
const cron = require("node-cron");
const { exec } = require("child_process");
const util = require("util");
const readFileAsync = util.promisify(fs.readFile);
const winston = require('winston');
const expressWinston = require('express-winston');
const logger = require('./logger'); // Import the logger

require("dotenv").config();

const SIPMON_VERSION = "v2";

const corsOptions = {
  credentials: true,
  origin: function (origin, callback) {
    callback(null, true);
  },
};

app.use(bodyParse.json({ limit: "35mb" }));
app.use(express.json());
app.use(cors(corsOptions));

// Get session_id from cookie header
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

// Handle CORS and req header must have cookie PHPSESSIONID
app.use(function (req, res, next) {
  const session_id = getSessionId(req);

  if (session_id === null) {
    res.status(401).send("AUTH_ERROR");
  } else {
    next();
  }
});

// Routers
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

app.use("/maps", mapRouter);
app.use("/acl", aclRouter);
app.use("/", utilsRouter);
app.use("/hosts", hostsRouter);
app.use("/services", servicesRouter);
app.use("/host_groups", hostGroupRouter);
app.use("/service_groups", serviceGroupRouter);
app.use("/metrics", metricsRouter);
app.use("/geomaps", geoMapRouter);
app.use("/performance", performanceRouter);
app.use("/templates", templateRouter);

// Define a route to serve images from the public/images folder
app.use(express.static("public"));
app.use(express.static("public/uploads"));

// Add express-winston error logging middleware after your routes
app.use(expressWinston.errorLogger({
  winstonInstance: logger
}));

// Error handling middleware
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