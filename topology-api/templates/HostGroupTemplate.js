const { brokerData } = require('../routes/broker/v2/func/broker_data.js');
const discovery = require('../services/discovery.js');
class HostGroupTemplate {
    constructor(template) {
        this.id = 'HostGroupTemplate';
        this.name = 'Host Group Template';
        this.description = 'Generate topology using host group.';
        this.template = template;
        this.params = {
            group_name: '',
            group_id: ''
        };
    }
    async generateNodes(data) {
        this.params.group_name = data.group_name;
        this.params.group_id = data.group_id;
        let hosts = await brokerData.hostsOfAGroupFromCronData(this.params.group_name);
        hosts = hosts.map((host) => {
            return {
                host_id: host.id,
                host_name: host.name,
                host_address: host.address
            }
        });
        return hosts;
    }
    generateEdges() {

    }
}

module.exports = HostGroupTemplate;