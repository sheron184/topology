const { exec } = require('child_process');
const util = require('node:util');
const execFile = util.promisify(require('node:child_process').execFile);

const helpers = {
    /**
     * Get the IP address of the server.
     */
    getIPAddress() {
        var interfaces = require('os').networkInterfaces();
        for (var devName in interfaces) {
            var iface = interfaces[devName];

            for (var i = 0; i < iface.length; i++) {
                var alias = iface[i];
                if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal)
                    return alias.address;
            }
        }
        return '0.0.0.0';
    },
    executeShellCommand(command, callback) {
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.error(`Error executing script: ${error.message}`);
                callback(error, null);
                return;
            }
            if (stderr) {
                console.error(`stderr: ${stderr}`);
                callback(stderr, null);
                return;
            }
            console.log(`stdout: ${stdout}`);
            callback(null, stdout);
        });
    },
    async executeFile(executablePath, args) {
        const { stdout } = await execFile(executablePath, args);
        console.log(stdout);
        return stdout;
        // execFile(executablePath, args, (error, stdout, stderr) => {
        //     console.log(`Executing ${executablePath} ${args}`);

        //     if (error) {
        //         console.error(`Error executing file: ${error.message}`);
        //         return;
        //     }

        //     if (stderr) {
        //         console.error(`Error output: ${stderr}`);
        //         return;
        //     }

        //     console.log(`Output: ${stdout}`);
        //     return stdout;
        // });
    },
    readJson(path) {
        const fs = require('fs');
        return JSON.parse(fs.readFileSync(path, 'utf8'));
    },
    generateId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 15);
        const uniqueID = `${timestamp}-${random}`;
        return uniqueID;
    },
    generateNodePositions(nodesWithCons, nodesWithOutConnections) {
        const positions = [];
        const levelSpacing = 50;  // Vertical distance between levels
        const levelSpacingChild = 50; // Vertical distance between levels
        const nodeSpacing = 50;   // Horizontal distance between nodes at the same level

        // Function to place nodes in a tree-like structure
        function placeNodes(nodes, startX, startY, depth = 0, withConnections = false) {
            let yGap = 0;
            let xGap = 0;
            const nodesPerLevel = 6;
            let count = 0;
            nodes.forEach((node, index) => {
                if (count === nodesPerLevel) {
                    yGap += levelSpacingChild;
                }

                if (!withConnections) {
                    yGap += levelSpacing;
                }
                // Calculate the position of the current node
                const nodeX = startX + xGap;
                const nodeY = startY + yGap;

                // Add the current node position
                positions.push({ id: node.id, x: nodeX, y: nodeY, nodeIndex: node.nodeIndex });
                xGap += nodeSpacing;
                // yGap = !(withConnections && count < nodesPerLevel) ? yGap + nodeSpacing : yGap;

                count += 1;
                count = count > nodesPerLevel ? 0 : count;
            });
        }

        // Place nodes with connections at the top
        placeNodes(nodesWithCons, 600, -300, 0, false);

        // Place nodes without connections below the connected nodes
        placeNodes(nodesWithOutConnections, 100, 30, 50, true);

        return positions;
    },
    getAllDevices(group) {
        const devices = [];

        // Helper function to recursively extract devices
        const extractDevices = (devicesObj, parentIp = null, parentHostname = null, neighbors = false) => {
            for (const [ip, device] of Object.entries(devicesObj)) {
                const newDevice = {
                    hostname: device.hostname ?? device.details.hostname,
                    ip,
                    parentIp,
                    parentHostname,
                    local_interface: device.local_interface ?? null,
                    remote_interface: device.remote_interface ?? null
                };
                if (parentIp) {
                    newDevice.parentIp = parentIp;
                    newDevice.parentHostname = parentHostname;
                }
                devices.push(newDevice);
                // Recursively check neighbors
                if (Object.keys(device.neighbors ?? {}).length > 0 && !neighbors) {
                    for (const [neighborIp, neighborDevice] of Object.entries(device.neighbors)) {
                        extractDevices({ [neighborIp]: neighborDevice }, ip, device.hostname, true);
                    }
                } else if (device.details) {
                    if (Object.keys(device.details.neighbors ?? {}).length > 0 && neighbors) {
                        for (const [detailNeighborIp, detailNeighborDevice] of Object.entries(device.details.neighbors)) {
                            extractDevices({ [detailNeighborIp]: detailNeighborDevice }, ip, device.details.hostname, true);
                        }
                    }
                }
            }
        };
        // Iterate over the devices in the group
        group.devices.forEach(deviceObj => {
            extractDevices(deviceObj);
        });

        return devices;
    }
}

module.exports = helpers;