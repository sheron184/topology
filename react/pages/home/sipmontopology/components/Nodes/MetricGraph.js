import React, { useState, useEffect, useRef } from "react";
import { Line } from "react-chartjs-2";
import { useStore } from "reactflow";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { CircularProgress } from "@mui/material";
import * as utils from "./utils/index";
import '@reactflow/node-resizer/dist/style.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const MetricsGraph = ({ data, pollingInterval = 30000 }) => {
  const node = useStore((s) => s.nodeInternals.get(data.id));
  const baseURL = `${window.location.protocol}://${window.location.hostname}:4000/performance`;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState("Metrics");
  const [heightWidth, setHeightWidth] = useState([0, 0]);

  const bgColor = utils.getRandomColor();
  const borderColor = utils.getRandomColor();

  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Metrics Data",
        data: [],
        fill: false,
        backgroundColor: bgColor,
        borderColor: borderColor,
      },
    ],
  });

  const isMounted = useRef(true);

  const fetchMetrics = async () => {
    setHeightWidth([node.height, node.width]);
    const hostId = node?.data?.general?.host_id;
    const serviceId = node?.data?.general?.service_id;
    const metricName = node?.data?.general?.metric_name;

    if (!hostId || !serviceId || !metricName) return;

    setLoading(true);
    try {
      const response = await axios.get(`${baseURL}/hosts/${hostId}/services/${serviceId}/metrics`, {
        withCredentials: true,
      });

      const matchingMetric = response.data.metrics.find((metric) => metric.metric === metricName);

      setTitle(utils.capitalizeWords(response.data.global.title) || "Metrics");

      if (matchingMetric) {
        if (isMounted.current) {
          const allTimes = response.data.times || [];
          const interval = Math.ceil(allTimes.length / 10); // *!Adjust the interval as needed
          const selectedTimes = allTimes.filter((_, index) => index % interval === 0);

          const formattedTimes = selectedTimes.map(time => new Date(time).toLocaleString());

          const newChartData = {
            labels: formattedTimes,
            datasets: [
              {
                ...chartData.datasets[0],
                data: matchingMetric.data ? matchingMetric.data.map(value => Math.abs(value)) : [],
                label: metricName,
                borderColor: borderColor,
              },
            ],
          };
          setChartData(newChartData);
          setError(null);
        }
      } else {
        setError(`Metric ${metricName} not found in response`);
      }
    } catch (error) {
      setError("Failed to fetch metrics. Please try again.");
      console.error("Metrics fetch failed:", error);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    fetchMetrics();
    const interval = setInterval(fetchMetrics, pollingInterval);

    return () => {
      isMounted.current = false;
      clearInterval(interval);
    };
  }, [node?.data?.general?.host_id, node?.data?.general?.service_id]);

  return (
    <div
      style={{
        width: heightWidth[1],
        height: heightWidth[0],
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div className="chart-container" style={{ position: "relative", width: "100%", height: "100%" }}>
        {loading && (
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
            <CircularProgress />
          </div>
        )}
        {error && (
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", color: "red" }}>
            {error}
          </div>
        )}
        {!loading && !error && (
          <Line
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              animation: true,
              scales: {
                x: {
                  display: true,
                  title: {
                    display: true
                  }
                },
                y: {
                  display: true,
                  title: {
                    display: true,
                    text: 'Value'
                  }
                }
              },
              plugins: {
                legend: { position: 'top' },
                title: {
                  display: true,
                  text: `${title}`,
                },
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default MetricsGraph;