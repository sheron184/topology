const { exec } = require('child_process');

const SIPMON_PASSWORD = process.env.ADMIN_PASSWORD;

function execCmd(cmd) {
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                console.error(`Error executing command: ${error.message}`);
                reject(error);
            } else {
                console.log(stdout)
                resolve(stdout.trim());
            }
        });
    });
}

function processString(input) {
    const lines = input.split('\n');
    const [keys, ...data] = lines.map(line => line.split(';'));

    const result = data.map(lineData => {
        return keys.reduce((entry, key, index) => {
            entry[key] = lineData[index];
            return entry;
        }, {});
    });

    return result;
}

const centreon_clapi = {
    hostsOfAGroup: async (group_name) => {
        try {
            const result = await execCmd(`centreon -u admin_api -p '${SIPMON_PASSWORD}' -o HG -a getmember -v '${group_name}'`);
            return processString(result);
        } catch (error) {
            console.error('Error in hostsOfAGroup:', error.message);
            return null;
        }
    },
    contactGroups: async () => {
        try {
            const result = await execCmd(`centreon -u admin_api -p '${SIPMON_PASSWORD}' -o CG -a show`);
            const json = processString(result);
            return await Promise.all(json.map(async (group) => {
                const contactResult = await execCmd(`centreon -u admin_api -p '${SIPMON_PASSWORD}' -o CG -a getcontact -v "${group.name}"`);
                group.contacts = processString(contactResult);
                return group;
            }));
        } catch (error) {
            console.error('Error in hostsOfAGroup:', error.message);
            return null;
        }
    }
}

module.exports.centreon_clapi = centreon_clapi; 