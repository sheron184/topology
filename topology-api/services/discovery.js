const helpers = require('../lib/helpers');

class Discovery {
    constructor() {
    }


    snmpV2cDiscovery(ip) {
        // Execute shell script
        const result = helpers.executeShellCommand(`sh /usr/share/centreon/www/modules/sipmontopology/topology-api/bin/snmpv2_discovery.sh ${ip}`);
        console.log(result);
        return result;
    }

    snmpV3Discovery(ip, username, auth_password, priv_password, auth_protocol, priv_protocol) {
        // Execute shell script
        const result = helpers.executeShellCommand(`sh /usr/share/centreon/www/modules/sipmontopology/topology-api/bin/snmpv3_discovery.sh ${ip} ${username} ${auth_password} ${auth_protocol} ${priv_password} ${priv_protocol}`);
        console.log(result);
        return result;
    }
}

module.exports = new Discovery();