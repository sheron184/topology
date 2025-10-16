const express = require("express");
const router = express.Router();
const session = require("express-session");
const fs = require("fs");
const util = require("util");
const path = require("path");
const readFileAsync = util.promisify(fs.readFile);
const readDirAsync = util.promisify(fs.readdir);
const accessAsync = util.promisify(fs.access);
const CacheService = require("../services/cache-service.js")

const _ = require("lodash");
const logger = require("../logger");

const SIPMON_VERSION = "v2";

const { apiFunctions } = require(`./broker/${SIPMON_VERSION}/func/index`);
const { brokerData } = require(`./broker/${SIPMON_VERSION}/func/broker_data`);
const { aclFunc } = require("./acl.js");
const { acl } = require("../axios.js");
const {
  mapProcessFunctions,
} = require(`./broker/${SIPMON_VERSION}/func/worker.js`);

router.use(express.json());
router.use(
  session({ secret: "sipmontopologymodule", cookie: { maxAge: 60000 } })
);

// Get session_id from cookie header
function getSessionId(req) {
  const cookies = req.headers.cookie;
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

const mapsFolderPath = path.join(__dirname, "../maps");
const templatesPath = path.join(__dirname, "../templates");

if (!fs.existsSync(mapsFolderPath)) {
  fs.mkdirSync(mapsFolderPath);
}

const defaultHostResult = {
  0: {
    count: 0,
    items: [],
  },
  1: {
    count: 0,
    items: [],
  },
  2: {
    count: 0,
    items: [],
  },
};

const defaultServiceResult = {
  0: {
    count: 0,
    items: [],
  },
  1: {
    count: 0,
    items: [],
  },
  2: {
    count: 0,
    items: [],
  },
  3: {
    count: 0,
    items: [],
  },
};

function getTitleFromId(map_id) {
  const lastIndex = map_id.lastIndexOf("_");
  const extracted = map_id.substring(0, lastIndex);
  return extracted;
}

/**
 *
 * Main Entry Function For Fetching MAP
 *
 */
router.get("/fetch/:filename", async (req, res) => {
  let processedDataUpdated = false;
  const { filename } = req.params;
  const filePath = path.join(
    mapsFolderPath,
    `${getTitleFromId(filename)}.json`
  );

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    logger.error("File not found: " + filePath, {
      status: 404,
      method: req.method,
      url: req.url,
    });
    return res.status(404).json({ error: "File not found." }); // Safe error response
  }

  try {
    // Read the JSON file
    // const data = fs.readFileSync(filePath);
    // const jsonData = JSON.parse(data);
    const jsonData = CacheService.getTopology(filename);
    let payload = _.cloneDeep(jsonData);

    if (!jsonData.map.processed_data) {
      jsonData.map.processed_data = await processData(jsonData.map.nodes, jsonData.map.edges);
      processedDataUpdated = true;
    }

    // Process items
    const processObjects = await apiFunctions.processItems(
      jsonData.map.nodes,
      jsonData.map.edges,
      jsonData.map.processed_data,
      getSessionId(req),
      jsonData.map.ignore_state
    ).catch((error) => {
      logger.error('Error processing request', {
        message: error,
        status: 500,
        method: req.method,
        url: req.url,
      });
    });

    delete payload.map.nodes;
    delete payload.map.edges;

    // Fetch process from the API
    payload.map.nodes = processObjects.nodes;
    payload.map.edges = processObjects.edges;

    // Read configuration
    payload.config = JSON.parse(fs.readFileSync("MAPCONF.conf"));

    // Delete processed_data
    delete payload.map.processed_data;

    // Send the response
    res.json(payload);

    // Re-save the map if processed_data was added previously
    if (processedDataUpdated) {
      fs.writeFileSync(filePath, JSON.stringify(jsonData));
    }
  } catch (error) {
    // Handle errors (e.g., JSON parse errors)
    console.error("Error processing request:", error);
    res
      .status(500)
      .json({ error: "An error occurred while processing the request." });
  }
});

router.get("/test-worker-thread/:filename", async (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(
    mapsFolderPath,
    `${getTitleFromId(filename)}.json`
  );
  const data = fs.readFileSync(filePath);
  const jsonData = JSON.parse(data);
  let payload = _.cloneDeep(jsonData);

  // Process items
  const processObjects = await mapProcessFunctions.processItems(
    jsonData.map.nodes,
    jsonData.map.edges,
    jsonData.map.processed_data,
    getSessionId(req)
  );

  delete payload.map.nodes;
  delete payload.map.edges;

  // Fetch process from the API
  payload.map.nodes = processObjects.nodes;
  payload.map.edges = processObjects.edges;

  // Read configuration
  payload.config = JSON.parse(fs.readFileSync("MAPCONF.conf"));

  // Delete processed_data
  delete payload.map.processed_data;

  // Send the response
  res.json(payload);
});

// Map cron job
router.post('/ref/cron', async (req, res) => {
  try {
    const data = req.body;
    const pdt = await processData(data.nodes, data.edges);

    const filePath = path.join(mapsFolderPath, `${getTitleFromId(data.map_id)}.json`);
    const mapData = fs.readFileSync(filePath);
    const jsonData = JSON.parse(mapData);

    const stateData = await apiFunctions.processItems(
      data.nodes,
      data.edges,
      pdt,
      getSessionId(req),
      jsonData.map.ignore_state
    ).catch((error) => {
      logger.error('Error processing cron request', {
        message: error,
        status: 500,
        method: req.method,
        url: req.url,
      });
    });
    // Payload nodes and edges
    res.json({
      nodes: stateData.nodes,
      edges: stateData.edges,
    });
  } catch (e) {
    console.error('Error processing cron request:', e);
    res
      .status(500)
      .json({ error: "An error occurred while processing the cron request." });
  }

});

const backupsFolderPath = path.join(__dirname, "../map_backups");

const saveBackup = (filename, data) => {
  if (!fs.existsSync(backupsFolderPath)) {
    fs.mkdirSync(backupsFolderPath, { recursive: true });
  }
  const backupFilePath = path.join(backupsFolderPath, `${filename}.json`);
  fs.writeFileSync(backupFilePath, JSON.stringify(data, null, 2));
};

const validateMapData = (data) => {
  if (!data || !data.map.nodes || !data.map.edges) {
    return false;
  }
  if (!data.map.id || !data.map.title) {
    return false;
  }
  return true;
};


// Save map to json 
router.post("/save/:filename", async (req, res) => {
  const { filename } = req.params;
  const data = req.body;

  if (!validateMapData(data)) {
    return res.status(400).json({ error: "Invalid map data provided" });
  }

  const filePath = path.join(
    mapsFolderPath,
    `${getTitleFromId(filename)}.json`
  );
  const readMap = fs.readFileSync(filePath);
  const prevMap = JSON.parse(readMap);

  try {
    res.json({ message: `Data saved as ${getTitleFromId(filename)}.json` });

    // Process for perf-up
    const processed_data = await processData(data.map.nodes, data.map.edges);

    const newMapData = {
      map: {
        ...prevMap.map,
        processed_data,
        nodes: data.map.nodes.map((n) => {
          n.be_data = null;
          n.other_be_data = {
            services: [],
          };
          return n;
        }),
        edges: data.map.edges.map((e) => {
          e.be_data = null;
          e.other_be_data = {
            services: [],
          };
          return e;
        }),
      },
    };

    fs.writeFileSync(filePath, JSON.stringify(newMapData));

    // Validate and save backup
    if (validateMapData(newMapData)) {
      saveBackup(getTitleFromId(filename), newMapData);
    } else {
      console.warn("Map data validation failed, backup not saved.");
    }
  } catch (error) {
    console.error("Error saving data:", error);
    res.status(500).json({ error: "Error saving data" });
  }
});

// Fetch maps by ACL rights
router.get("/acl/all", async (req, res) => {
  console.log("Fetching ACL maps");
  const states = req.query.states;
  const batch = parseInt(req.query.batch) ?? 0;

  const aclMaps = await acl.post("/", {
    action: "getAclMaps",
    session_id: getSessionId(req),
  });

  const batchMaps = getBatch(aclMaps.data, batch);
  const payload = await fetchMaps(
    batchMaps.map((m) => `${m.map_name}.json`),
    states
  );
  res.json(
    {
      data: payload.map((map) => {
        const aclData = aclMaps.data.filter(
          (acl) => acl.map_name === map.title
        )[0];
        if (aclData) {
          return {
            ...map,
            acl_data: aclData,
          };
        }
      }),
      batch: batchMaps.length,
    }
  );
});

router.get("/acl/all_db", async (req, res) => {
  const aclMaps = await acl.post("/", {
    action: "getAclMaps",
    session_id: getSessionId(req),
  });
  res.json(aclMaps.data);
});

// Fetch all maps from maps folder
router.get("/get/all", async (req, res) => {
  try {
    const files = await readDirAsync("maps");
    const payload = await fetchMaps(files, req.query.states);

    res.json(payload);
  } catch (err) {
    // Handle errors reading the directory
    console.error(`Error reading directory: ${err.message}`);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Search for a map
router.get("/search/:query", (req, res) => {
  const { query } = req.params;
  //const result = searchDashboard(query)

  res.send("");
});

// Create new map
router.post("/create/new", async (req, res) => {
  const { data } = req.body;

  if (!data.map.title) {
    res.sendStatus(400);
    return;
  }

  const mapName = await getDuplicatedMapName(data.map.title.replace(/\s/g, ""));
  const dateHashNum = Date.now();

  const create = await acl.post("/", {
    action: "createDashboard",
    session_id: getSessionId(req),
    data: {
      map: {
        ...data.map,
        id: mapName + "_" + dateHashNum,
      },
      session_id: getSessionId(req),
      title: mapName,
    },
  }).then((res) => {
    console.log(res)
  }).catch((err) => {
    console.error(err);
  });


  // Checking automate template
  if (data.map.template_id && data.map.template_params) {
    //generate nodes and edges
    const filePath = path.join(templatesPath, `${data.map.template_id}.js`);
    const module = require(filePath);
    const classInstance = new module();
    // Generate nodes and edges based on template parameters
    const { nodes, edges } = await classInstance.generateNodes(data.map.template_params);
    // Process nodes and edges for performance-up
    const processedData = await processData(nodes, edges);
    // Save map to file
    data.map.nodes = nodes;
    data.map.edges = edges;
    data.map.processed_data = processedData;
  }

  fs.writeFile(
    mapsFolderPath + `/${mapName}.json`,
    JSON.stringify({
      map: {
        ...data.map,
        title: mapName,
        id: mapName + "_" + dateHashNum,
      },
    }),
    (err) => {
      if (err) {
        res.send(err);
        return;
      }
    }
  );

  res.json({
    status: 200,
    msg: "OK",
    map: data.map
  });
});

// Delete map
router.delete("/delete/:map_id", (req, res) => {
  const { map_id } = req.params;

  acl.post("/", {
    session_id: getSessionId(req),
    action: "deleteDashboard",
    data: {
      map_id,
    },
  }).then((res) => {
    console.log(res)
  }).catch((err) => {
    console.error(err);
  });

  fs.unlink(`./maps/${getTitleFromId(map_id)}.json`, (err) => {
    if (err) {
      res.send(err);
      return;
    }

    res.send("success");
  });
});

// Rename map name
router.put('/rename/:map_id', async (req, res) => {
  const { title } = req.body;
  const { map_id } = req.params;

  const allMaps = await acl.post('/', {
    action: "getAllMaps",
    session_id: getSessionId(req)
  });

  const isDuplicateTitle = allMaps.data.filter((m) => m.name === title).length > 0;
  if (isDuplicateTitle) {
    res.send('Duplicate map name');
    return;
  }

  fs.readFile(
    `./maps/${getTitleFromId(map_id)}.json`,
    "utf8",
    async (err, fileData) => {
      if (err) {
        res.send(err);
        return;
      }

      let json = JSON.parse(fileData);

      var new_map_id = `${title}_${json.map.id.split("_")[json.map.id.split("_").length - 1]
        }`;

      json.map.title = title;
      json.map.id = new_map_id;

      // Rename dashboard in database
      await acl.post("/", {
        action: "renameDashboard",
        session_id: getSessionId(req),
        data: {
          title,
          map_id,
          new_map_id,
        },
      });

      fs.writeFile(
        `./maps/${getTitleFromId(map_id)}.json`,
        JSON.stringify(json),
        (err) => {
          if (err) {
            res.send(err);
            return;
          }

          fs.rename(
            `./maps/${getTitleFromId(map_id)}.json`,
            `./maps/${title}.json`,
            (err) => {
              if (err) {
                res.send(err);
                return;
              }
            }
          );

          res.send('success');
        });

    });
});

// Duplicate map
router.post("/duplicate/copy", async (req, res) => {
  const { data } = req.body;

  try {
    const rd = await readFileAsync(`./maps/${data.map_name}.json`, "utf8");
    const { map } = JSON.parse(rd);
    const t = await getDuplicatedMapName(data.map_name);
    const duplicatedMap = {
      ...map,
      title: t,
      id: t + "_" + data.uq,
    };

    // Add record to dashboard
    await acl.post("/", {
      action: "createDashboard",
      session_id: getSessionId(req),
      data: {
        map: duplicatedMap,
        session_id: getSessionId(req),
        title: duplicatedMap.title,
      },
    });

    fs.writeFile(
      `./maps/${t}.json`,
      JSON.stringify({
        map: duplicatedMap,
      }),
      (err) => {
        console.log(err);
      }
    );

    res.json(`Map ${data.map_name} duplicated`);
  } catch (error) {
    console.log(error);
    res.json(error.message);
    return;
  }
});

// Get map state
router.get("/get/state/:map", async (req, res) => {
  const { map } = req.params;

  const mapData = await readFileAsync(`./maps/${map}.json`, "utf8")
    .then((data) => {
      return data;
    })
    .catch((err) => {
      res.send({
        be_data: null,
        other_be_data: null,
      });
      return;
    });
  const json = JSON.parse(mapData);

  const state = await apiFunctions.getMapStateSoft(json.map.processed_data, json.map.ignore_state);
  res.json(state);
});

// Get map config
router.get("/config", (req, res) => {
  res.json(JSON.parse(fs.readFileSync("MAPCONF.conf")));
});

// Get map state
router.post("/state_type", async (req, res) => {
  const { data } = req.body;
  const filePath = `./maps/${getTitleFromId(data.map_id)}.json`;

  const mapData = await readFileAsync(filePath, "utf-8");
  const json = JSON.parse(mapData);

  json.map.state_type = data.state_type;
  fs.writeFileSync(filePath, JSON.stringify(json));

  res.send("State type saved.");
});

// State type
router.post("/get/state_type", async (req, res) => {
  const { data } = req.body;
  const filePath = `./maps/${getTitleFromId(data.map_id)}.json`;

  const mapData = await readFileAsync(filePath, "utf-8");
  const json = JSON.parse(mapData);

  res.json({
    state_type: json.map.state_type,
  });
});

// Ignore state
router.post('/ignore_state/:map_id', async (req, res) => {
  const { ignore_state } = req.body;
  const map_id = req.params.map_id;
  const filePath = path.join(mapsFolderPath, `${getTitleFromId(map_id)}.json`);

  const mapData = fs.readFileSync(filePath);
  const json = JSON.parse(mapData);
  json.map.ignore_state = ignore_state;
  fs.writeFileSync(filePath, JSON.stringify(json));

  res.send("Ignore state saved.");
});

// UTIL FUNCTIONS
async function getDuplicatedMapName(map_name) {
  const maps = await readDirAsync("maps");
  const exs = maps.filter((map) => map === map_name + ".json");
  // If no other maps found in same name
  if (exs.length === 0) return map_name;
  // Get dupicated name
  return await getMapName(exs.length + 1, map_name);
}

async function getMapName(len, name) {
  if (fs.existsSync(`./maps/${name}${len}.json`)) {
    return await getMapName(len + 1, name);
  } else {
    return `${name}${len}`;
  }
}

function getBatch(array, batchNumber) {
  const batchSize = 3;
  const start = batchNumber * batchSize;
  const end = start + batchSize;
  return array.slice(start, end);
}
/**
 * This function processes data for better performance
 */

async function setUpData(items, type, payload) {
  // Fetching services and hosts
  const promises = [
    brokerData.hosts(),
    brokerData.hostgroups(),
    brokerData.servicegroups(),
  ];
  const [all_hosts, all_host_groups, all_service_groups] = await Promise.all(
    promises
  );

  // Processing items
  for (var i = 0; i < items.length; i++) {
    const item = items[i];
    const itemType = type === "nodes" ? item.type : item.data.general.type;
    const itemIndex = type === "nodes" ? item.data.index : item.index;
    // Only for broker related items
    if (payload[type][itemType]) {
      switch (itemType) {
        case "host":
          if (item.data.general.host_name) {
            const host = all_hosts.filter(
              (h) => h.id == item.data.general.host_id
            )[0];
            if (host) {
              const servicesOfHost = host.services;
              const services = servicesOfHost.map((s) => {
                return {
                  host_name: s.name,
                  host_id: s.host_id,
                  service_id: s.service_id,
                  service_description: s.description,
                };
              });

              payload[type][itemType].push({
                index: itemIndex,
                object: type,
                host_name: item.data.general.host_name,
                host_id: item.data.general.host_id,
              });

              payload.services = payload.services.concat(services);

              payload.hosts.push({
                host_name: item.data.general.host_name,
                host_id: item.data.general.host_id,
              });
            } else {
              payload[type][itemType].push({
                index: itemIndex,
                object: type,
                host_name: item.data.general.host_name,
                host_id: item.data.general.host_id,
              });
              payload.hosts.push({
                host_name: item.data.general.host_name,
                host_id: item.data.general.host_id,
              });
            }
          }
          break;
        case "service":
          if (item.data.general.service_description) {
            payload[type][itemType].push({
              index: itemIndex,
              object: type,
              host_name: item.data.general.host_name,
              host_id: item.data.general.host_id,
              service_description: item.data.general.service_description,
              service_id: item.data.general.service_id,
            });

            payload.services.push({
              host_name: item.data.general.host_name,
              host_id: item.data.general.host_id,
              service_description: item.data.general.service_description,
              service_id: item.data.general.service_id,
            });
          }
          break;
        case "hostgroup":
          if (item.data.general.group_name) {
            const hg = all_host_groups.filter(
              (hgb) => hgb.id == item.data.general.group_id
            )[0];
            if (hg) {
              const hostsOfGroup = hg.hosts;
              const hosts = hostsOfGroup.map((h) => {
                return {
                  host_id: parseInt(h.id),
                  host_name: h.name,
                };
              });

              payload[type][itemType].push({
                index: itemIndex,
                object: type,
                group_name: item.data.general.group_name,
                group_id: item.data.general.group_id,
                hosts,
              });

              payload.hosts = payload.hosts.concat(hosts);
            }
          }
          break;
        case "servicegroup":
          const sg = all_service_groups.filter(
            (s) => s.id == item.data.general.group_id
          )[0];
          if (sg) {
            const servicesOfGroup = sg.services;
            const services = servicesOfGroup.map((s) => {
              return {
                host_id: parseInt(s["host_id"]),
                host_name: s["name"],
                service_id: parseInt(s["service_id"]),
                service_description: s["description"],
              };
            });
            if (item.data.general.group_name) {
              payload[type][itemType].push({
                index: itemIndex,
                object: type,
                group_name: item.data.general.group_name,
                group_id: item.data.general.group_id,
                services,
              });
              payload.services = payload.services.concat(services);
            }
          }
          break;
        case "metric":
          payload[type][itemType].push({
            index: itemIndex,
            object: type,
            metric_id: item.data.general.metric_id,
          });
          break;
        case "map":
          payload[type][itemType].push({
            index: itemIndex,
            object: type,
            map_id: item.data.general.map_id,
            map_name: item.data.general.map_name,
          });
          break;
      }
    }
  }
  // Remove duplicates
  payload.hosts = _.uniqBy(
    payload.hosts,
    (host) => `${host.host_name}_${host.host_id}`
  );
  payload.services = _.uniqBy(
    payload.services,
    (service) => `${service.host_name}_${service.service_description}`
  );

  // Get hosts and services ids arrays also remove duplicates
  payload.service_id_list = payload.services.map((s) => s.service_id);
  payload.host_id_list = payload.hosts.map((h) => h.host_id);

  return payload;
}

async function processData(nodes, edges) {
  let payload = {
    nodes: {
      host: [],
      service: [],
      hostgroup: [],
      servicegroup: [],
      map: [],
      metric: [],
    },
    edges: {
      host: [],
      service: [],
      hostgroup: [],
      servicegroup: [],
      map: [],
      metric: [],
    },
    hosts: [],
    services: [],
    host_id_list: [],
    service_id_list: [],
  };

  let result = await setUpData(nodes, "nodes", payload);
  result = await setUpData(edges, "edges", result);
  return result;
}

async function fetchMaps(files, states) {
  const result = await Promise.all(
    files.map(async (file) => {
      try {
        // await accessAsync(`./maps/${file}`, fs.constants.F_OK);
        if (!fs.existsSync(`./maps/${file}`)) {
          return null;
        }

        // let data = await readFileAsync(`./maps/${file}`, "utf8");
        let json = CacheService.getTopology(file);

        // Return null if the file is empty
        if (json === "") {
          return null;
        }

        // Parse to json
        // const json = JSON.parse(data);
        // Fail safes for reading a file
        // Will not include any json without the correct structure
        // Will not read any other file types
        if (
          path.extname(file) === ".json" &&
          Object.prototype.hasOwnProperty.call(json, "map") &&
          Object.prototype.hasOwnProperty.call(json.map, "id") &&
          Object.prototype.hasOwnProperty.call(json.map, "title") &&
          Object.prototype.hasOwnProperty.call(json.map, "state") &&
          Object.prototype.hasOwnProperty.call(json.map, "label")
        ) {
          if (states === "1") {
            let state = null;

            if (json.map.processed_data) {
              state = await apiFunctions.getMapStateSoft(json.map.processed_data, json.map.ignore_state);
            } else {
              const processedData = await processData(json.map.nodes, json.map.edges);
              state = await apiFunctions.getMapStateSoft(processedData, json.map.ignore_state);
              json.map.processed_data = processedData;
              fs.writeFileSync(`./maps/${file}`, JSON.stringify(json, null, 2));
            }
            return {
              ...json.map,
              state: state ? state.state : 2,
              label: state ? state.summary : 'UNKNOWN',
              hosts: state ? state.hostResult : defaultHostResult,
              services: state ? state.serviceResult : defaultServiceResult
            };
          } else {
            return json.map;
          }

        } else {
          return null;
        }
      } catch (err) {
        // Handle errors reading or parsing the file
        console.error(`Error reading file ${file}: ${err}`);
        return null;
      }
    }));

  const payload = result.filter((lemap) => lemap !== null);
  return payload;
}

module.exports.processData = processData;
module.exports.mapRouter = router;
