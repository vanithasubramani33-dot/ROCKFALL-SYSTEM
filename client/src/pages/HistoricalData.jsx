// pages/HistoricalData.jsx
// -----------------------------------------------------------------------
// Historical Data Charts and Graphs page. Lets the user pick a sensor and
// view its displacement/vibration/rainfall/slope/temperature history as
// interactive line charts over the last N readings.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { Chart as ChartJS, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend } from "chart.js";
import { Line } from "react-chartjs-2";
import { format } from "date-fns";
import DashboardLayout from "../components/DashboardLayout";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);

const METRICS = [
  { key: "rockDisplacement", label: "Rock Displacement (mm)", color: "#e8a532" },
  { key: "groundVibration", label: "Ground Vibration (mm/s)", color: "#dd6b20" },
  { key: "rainfallLevel", label: "Rainfall Level (mm)", color: "#0ea5e9" },
  { key: "slopeAngle", label: "Slope Angle (°)", color: "#8b5cf6" },
  { key: "temperature", label: "Temperature (°C)", color: "#dc2626" },
];

const HistoricalData = () => {
  const [sensors, setSensors] = useState([]);
  const [selectedSensorId, setSelectedSensorId] = useState("");
  const [history, setHistory] = useState([]);
  const [limit, setLimit] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/sensors").then(({ data }) => {
      setSensors(data.sensors);
      if (data.sensors.length > 0) setSelectedSensorId(data.sensors[0].sensorId);
    });
  }, []);

  useEffect(() => {
    if (!selectedSensorId) return;
    setLoading(true);
    api
      .get(`/sensors/history/${selectedSensorId}?limit=${limit}`)
      .then(({ data }) => setHistory(data.history))
      .finally(() => setLoading(false));
  }, [selectedSensorId, limit]);

  const labels = history.map((h) => format(new Date(h.recordedAt), "dd MMM HH:mm"));

  return (
    <DashboardLayout title="Historical Monitoring Data">
      <div className="flex flex-wrap items-end gap-3 mb-5">
        <div>
          <label className="label-text">Sensor</label>
          <select value={selectedSensorId} onChange={(e) => setSelectedSensorId(e.target.value)} className="input-field !w-56">
            {sensors.map((s) => (
              <option key={s._id} value={s.sensorId}>
                {s.sensorId} — {s.location?.zone}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-text">Readings to show</label>
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="input-field !w-40">
            <option value={20}>Last 20</option>
            <option value={50}>Last 50</option>
            <option value={100}>Last 100</option>
            <option value={200}>Last 200</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : history.length === 0 ? (
        <div className="panel p-10 text-center text-basalt-400 text-sm">No historical data available for this sensor yet.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {METRICS.map(({ key, label, color }) => (
            <div key={key} className="panel p-5">
              <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">{label}</h3>
              <Line
                data={{
                  labels,
                  datasets: [
                    {
                      label,
                      data: history.map((h) => h[key]),
                      borderColor: color,
                      backgroundColor: `${color}1f`,
                      tension: 0.3,
                      pointRadius: 0,
                      fill: true,
                    },
                  ],
                }}
                options={{
                  plugins: { legend: { display: false } },
                  scales: { x: { ticks: { maxTicksLimit: 6, font: { size: 10 } } }, y: { beginAtZero: true } },
                }}
              />
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default HistoricalData;
