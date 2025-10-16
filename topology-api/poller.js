// poller.js
import { setData } from "./store.js";
import axios from "axios";

async function fetchCentreonData() {
  try {
    const res = await axios.get("http://centreon/api/latest/monitoring/hosts", {
      headers: { "centreon-auth-token": "YOUR_TOKEN" }
    });
    setData({ hosts: res.data, services: [] });
    console.log("Centreon data updated");
  } catch (err) {
    console.error(err.message);
  }
}

// 💥 THIS LINE runs immediately when server starts
fetchCentreonData();

// 💥 THIS sets up the repeated polling
setInterval(fetchCentreonData, 15000);
