// pages/Alerts.jsx
// -----------------------------------------------------------------------
// Alert Notification Center. Lists all alerts with filtering by status,
// and supports the acknowledge → resolve workflow.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import AlertItem from "../components/AlertItem";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const FILTERS = ["all", "active", "acknowledged", "resolved"];

const Alerts = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const params = filter !== "all" ? `?status=${filter}` : "";
    const { data } = await api.get(`/alerts${params}`);
    setAlerts(data.alerts);
  };

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleAcknowledge = async (id) => {
    await api.put(`/alerts/${id}/acknowledge`);
    load();
  };

  const handleResolve = async (id) => {
    await api.put(`/alerts/${id}/resolve`);
    load();
  };

  return (
    <DashboardLayout title="Alert Notification Center">
      <div className="flex gap-2 mb-5 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
              filter === f
                ? "bg-ochre-500 text-basalt-950"
                : "bg-basalt-100 dark:bg-basalt-800 text-basalt-600 dark:text-basalt-300 hover:bg-basalt-200 dark:hover:bg-basalt-700"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : alerts.length === 0 ? (
        <div className="panel p-10 text-center text-basalt-400 text-sm">No {filter !== "all" ? filter : ""} alerts found.</div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <AlertItem
              key={alert._id}
              alert={alert}
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
              isAdmin={user?.role === "admin"}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default Alerts;
