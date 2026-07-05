// pages/Dashboard.jsx
// -----------------------------------------------------------------------
// Dashboard Overview: the landing page after login. Aggregates data from
// /api/dashboard/stats and /api/dashboard/trend into stat cards, a risk
// distribution doughnut chart, a 7-day sensor trend line chart, and
// recent alerts/predictions feeds.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Radio, BellRing, AlertOctagon, Gauge, Activity } from "lucide-react";
import { format } from "date-fns";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";

ChartJS.register(ArcElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

const RISK_COLORS = { Low: "#3fa66e", Medium: "#e8a532", High: "#dd6b20", Critical: "#dc2626" };

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, trendRes] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/dashboard/trend?days=7"),
        ]);
        setStats(statsRes.data);
        setTrend(trendRes.data.trend);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard Overview">
        <Loader />
      </DashboardLayout>
    );
  }

  const { stats: s, recentAlerts, recentPredictions } = stats;

  const doughnutData = {
    labels: Object.keys(s.riskDistribution),
    datasets: [
      {
        data: Object.values(s.riskDistribution),
        backgroundColor: Object.keys(s.riskDistribution).map((k) => RISK_COLORS[k]),
        borderWidth: 0,
      },
    ],
  };

  const lineData = {
    labels: trend.map((t) => format(new Date(t._id), "dd MMM")),
    datasets: [
      {
        label: "Avg. Displacement (mm)",
        data: trend.map((t) => Math.round(t.avgDisplacement * 100) / 100),
        borderColor: "#e8a532",
        backgroundColor: "rgba(232,165,50,0.12)",
        tension: 0.35,
        fill: true,
      },
      {
        label: "Avg. Vibration (mm/s)",
        data: trend.map((t) => Math.round(t.avgVibration * 100) / 100),
        borderColor: "#0ea5e9",
        backgroundColor: "rgba(14,165,233,0.08)",
        tension: 0.35,
        fill: true,
      },
    ],
  };

  return (
    <DashboardLayout title="Dashboard Overview">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Radio} label="Sensors Online" value={`${s.onlineSensors}/${s.totalSensors}`} accent="info" sublabel={`${s.offlineSensors} offline`} />
        <StatCard icon={BellRing} label="Active Alerts" value={s.activeAlerts} accent="high" sublabel={`${s.criticalAlerts} critical`} />
        <StatCard icon={Gauge} label="Avg. Risk Score" value={`${s.averageRiskScore}/100`} accent="ochre" />
        <StatCard icon={Activity} label="Readings (24h)" value={s.recentReadingsCount} accent="low" sublabel="across all sensors" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="panel p-5 lg:col-span-1">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">
            Current Risk Distribution
          </h3>
          <div className="h-56 flex items-center justify-center">
            <Doughnut
              data={doughnutData}
              options={{
                plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } } },
                cutout: "65%",
              }}
            />
          </div>
        </div>

        <div className="panel p-5 lg:col-span-2">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">
            7-Day Sensor Trend (Network Average)
          </h3>
          <div className="h-56">
            <Line
              data={lineData}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="panel p-5">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Recent Alerts</h3>
          <div className="space-y-3">
            {recentAlerts.length === 0 && <p className="text-sm text-basalt-400">No alerts recorded yet.</p>}
            {recentAlerts.map((a) => (
              <div key={a._id} className="flex items-center gap-3 text-sm">
                <AlertOctagon
                  className={`h-4 w-4 shrink-0 ${a.riskLevel === "Critical" ? "text-risk-critical" : "text-risk-high"}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-basalt-800 dark:text-basalt-200 truncate">{a.message}</p>
                  <p className="text-xs text-basalt-400">{format(new Date(a.createdAt), "dd MMM, HH:mm")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">
            Recent AI Predictions
          </h3>
          <div className="space-y-3">
            {recentPredictions.length === 0 && <p className="text-sm text-basalt-400">No predictions run yet.</p>}
            {recentPredictions.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-mono text-xs text-basalt-500">{p.sensorId}</p>
                  <p className="text-basalt-800 dark:text-basalt-200">
                    {p.riskLevel} — score {p.riskScore}/100
                  </p>
                </div>
                <span className="text-xs text-basalt-400">{format(new Date(p.createdAt), "HH:mm")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
