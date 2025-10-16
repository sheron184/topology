const NodeCache = require("node-cache");
const chokidar = require("chokidar");
const path = require("path");
const fs = require("fs");
const mapsPath = path.join(__dirname, "..", "maps");

const cache = new NodeCache({ stdTTL: 600 });

const CacheService = {
  getTopology: (key) => {
    const filename = key.includes(".json") ? key : `${key.split('_')[0]}.json`;
    // Check if the key is already in cache
    const data = cache.get(filename);
    // If data is found in cache, return it
    if (data) {
      // Log cache hit
      console.log(`Cache hit for ${filename}`);
      return data;
    }
    // If not found in cache, read from file and update cache
    console.log(`Cache miss for ${filename}, reading from file`);
    // Ensure the key is formatted correctly for the file system
    const topologyPath = path.join(mapsPath, filename);
    const map = fs.readFileSync(topologyPath, "utf8");
    const json = JSON.parse(map);
    // Store the data in cache
    console.log(`Caching data for ${key}`);
    cache.set(filename, json, 0);
    return json;
  },
  setTopology: (key, value) => {
    // Store the data in cache
    console.log(`Setting cache for ${key}`);
    cache.set(key, value, 0);
  },
}

const watcher = chokidar.watch(mapsPath, {
  persistent: true,
  ignoreInitial: true,
  awaitWriteFinish: true,
  usePolling: true,
  interval: 1000,
  binaryInterval: 3000,
});

watcher.on("change", (filePath) => {
  const fileName = path.basename(filePath);
  if (fileName.endsWith(".json")) {
    console.log(`File changed: ${fileName}`);
    const key = fileName.replace(".json", "");
    try {
      const data = fs.readFileSync(filePath, "utf8");
      const json = JSON.parse(data);
      CacheService.setTopology(fileName, json);
      console.log(`Cache updated for ${key}`);
    } catch (error) {
      console.error(`Error updating cache for ${key}:`, error);
    }
  }
});

module.exports = CacheService;