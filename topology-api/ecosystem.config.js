module.exports = {
  apps: [{
    name: "tbe",
    script: "node",
    args: "topology-backend.js 4000",
    instances: 1,
    env: {
      NODE_ENV: "production",
      BROKER_AUTH_TOKEN: "Nc0xofBdFLa7CSDFUaObcR/1StvRRylgGAfpvhPpjavmKWTJVEMkODSopBV/J938",
      ADMIN_USERNAME: "admin_api",
      ADMIN_PASSWORD: "Sanfran123P@ssw0rd",
    },
    env_production: {
      NODE_ENV: "production",
    }
  }]
};
