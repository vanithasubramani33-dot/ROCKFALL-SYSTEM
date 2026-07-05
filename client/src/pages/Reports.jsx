// pages/Reports.jsx
// -----------------------------------------------------------------------
// Report Generation page. Lets the user pick a date range and generate a
// summary report (stored server-side as metadata), then download it as
// a formatted PDF, and browse previously generated reports.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { FileDown, FilePlus2, Trash2 } from "lucide-react";
import { format, subDays } from "date-fns";
import DashboardLayout from "../components/DashboardLayout";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";
import { generateReportPDF } from "../utils/pdfGenerator";
import { useAuth } from "../context/AuthContext";

const Reports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({
    title: "Weekly Safety Summary",
    type: "weekly",
    from: format(subDays(new Date(), 7), "yyyy-MM-dd"),
    to: format(new Date(), "yyyy-MM-dd"),
    notes: "",
  });

  const load = async () => {
    const { data } = await api.get("/reports");
    setReports(data.reports);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const { data } = await api.post("/reports/generate", form);
      generateReportPDF(data);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  const handleRedownload = async (report) => {
    // Re-fetch underlying data isn't stored, so we regenerate a fresh
    // snapshot for the same date range and download immediately.
    try {
      const { data } = await api.post("/reports/generate", {
        title: report.title,
        type: report.type,
        from: report.dateRange.from,
        to: report.dateRange.to,
        notes: report.notes,
      });
      generateReportPDF(data);
    } catch {
      alert("Failed to regenerate PDF");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report record?")) return;
    await api.delete(`/reports/${id}`);
    load();
  };

  return (
    <DashboardLayout title="Report Generation">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <FilePlus2 className="h-5 w-5 text-ochre-500" />
            <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white">Generate New Report</h3>
          </div>
          <form onSubmit={handleGenerate} className="space-y-3">
            <div>
              <label className="label-text">Report Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="incident">Incident</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">From</label>
                <input required type="date" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">To</label>
                <input required type="date" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} className="input-field" />
              </div>
            </div>
            <div>
              <label className="label-text">Notes (optional)</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="input-field resize-none" />
            </div>
            <button type="submit" disabled={generating} className="btn-primary w-full !py-3">
              {generating ? "Generating..." : "Generate & Download PDF"}
            </button>
          </form>
        </div>

        <div className="panel p-5 lg:col-span-2">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Report History</h3>
          {loading ? (
            <Loader />
          ) : reports.length === 0 ? (
            <p className="text-sm text-basalt-400 text-center py-10">No reports generated yet.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 border-b border-basalt-100 dark:border-basalt-800 pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-basalt-800 dark:text-basalt-100 truncate">{r.title}</p>
                    <p className="text-xs text-basalt-400 mt-0.5">
                      {format(new Date(r.dateRange.from), "dd MMM")} – {format(new Date(r.dateRange.to), "dd MMM yyyy")} ·{" "}
                      {r.summary.totalAlerts} alerts · avg risk {r.summary.averageRiskScore}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => handleRedownload(r)} className="btn-secondary !px-3 !py-2 text-xs">
                      <FileDown className="h-4 w-4" /> PDF
                    </button>
                    {user?.role === "admin" && (
                      <button onClick={() => handleDelete(r._id)} className="text-basalt-400 hover:text-risk-critical p-2">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
