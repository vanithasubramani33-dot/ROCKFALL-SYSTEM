// components/DashboardLayout.jsx
// -----------------------------------------------------------------------
// Shared shell for every authenticated page: sidebar + topbar + content
// area. Polls the active alert count periodically so the bell badge in
// the topbar stays current across the whole app.
// -----------------------------------------------------------------------

import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import api from "../api/axiosInstance";

const DashboardLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeAlertCount, setActiveAlertCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const { data } = await api.get("/alerts/active/count");
        setActiveAlertCount(data.count);
      } catch {
        // non-critical — fail silently, badge just won't update
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-basalt-50 dark:bg-basalt-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} activeAlertCount={activeAlertCount} pageTitle={title} />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
