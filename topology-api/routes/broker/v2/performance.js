const express = require("express");
const router = express.Router();
const { brokerData } = require("./func/broker_data");

router.use(express.json());

router.get(
  "/hosts/:host_id/services/:service_id/metrics/performance",
  // /hosts/17/services/111/metrics/performance
  async (req, res) => {
    const { host_id, service_id } = req.params;
    const { start, end } = req.query;

    try {
      const metrics = await brokerData.getPerformanceMetrics(
        host_id,
        service_id,
        start,
        end
      );
      res.json(metrics);
    } catch (error) {
      res.status(500).json({
        error: "Failed to retrieve performance metrics",
        message: error.message,
        stack: error.stack,
        host_id,
        service_id,
        start,
        end,
      });
    }
  }
);

module.exports = router;
