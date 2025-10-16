module.exports = {
  apps: [{
    name: "sipmon-topology-dashboard-be",
    script: "node",  
    args: "topology-backend.js 4000",  
    instances: 1,  
    env: {
      NODE_ENV: "development",
    },
    env_production: {
      NODE_ENV: "production",
    }
  }]
};
