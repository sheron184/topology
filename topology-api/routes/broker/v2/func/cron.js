class CronData {
  cronData = null;

  constructor() {
    this.cronData = null;
  }

  start() {
    // TODO: Implement cron job logic here 
    setInterval(() => {
      console.log('Cron job executed at', new Date().toISOString());
      // Add your cron job tasks here
    }, 15000); // Runs every 15 seconds
  }
}

module.exports = CronData;