// pages/PredictionPanel.jsx
// -----------------------------------------------------------------------
// Dedicated AI/ML Rockfall Risk Prediction page. Lets the user pick a
// sensor and either use its last reading or enter custom values, then
// runs the model and displays the result with a contributing-factors
// breakdown chart for explainability — plus a feed of recent predictions.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";
import { BrainCircuit, Sparkles } from "lucide-react";
import { format } from "date-fns";
import DashboardLayout from "../components/DashboardLayout";
import RiskCoreSample from "../components/RiskCoreSample";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const FACTOR_LABELS = {
  displacement: "Rock Displacement",
  vibration: "Ground Vibration",
  rainfall: "Rainfall Level",
  slopeAngle: "Slope Angle",
  temperature: "Temperature",
};

const PredictionPanel = () => {
  const [sensors, setSensors] = useState([]);
  const [selectedSensorId, setSelectedSensorId] = useState("");
  const [form, setForm] = useState({ rockDisplacement: "", groundVibration: "", rainfallLevel: "", slopeAngle: "", temperature: "" });
  const [result, setResult] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadInitial = async () => {
    const [sensorsRes, predictionsRes] = await Promise.all([api.get("/sensors"), api.get("/predictions?limit=10")]);
    setSensors(sensorsRes.data.sensors);
    setRecent(predictionsRes.data.predictions);
    if (sensorsRes.data.sensors.length > 0) {
      setSelectedSensorId(sensorsRes.data.sensors[0].sensorId);
    }
  };

  useEffect(() => {
    loadInitial().finally(() => setLoading(false));
  }, []);

  const handleUseLastReading = () => {
    const sensor = sensors.find((s) => s.sensorId === selectedSensorId);
    if (!sensor) return;
    const r = sensor.lastReading;
    setForm({
      rockDisplacement: r.rockDisplacement,
      groundVibration: r.groundVibration,
      rainfallLevel: r.rainfallLevel,
      slopeAngle: r.slopeAngle,
      temperature: r.temperature,
    });
  };

  const handleRun = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/predictions/run", {
        sensorId: selectedSensorId,
        rockDisplacement: Number(form.rockDisplacement),
        groundVibration: Number(form.groundVibration),
        rainfallLevel: Number(form.rainfallLevel),
        slopeAngle: Number(form.slopeAngle),
        temperature: Number(form.temperature),
      });
      setResult(data.prediction);
      setRecent((prev) => [data.prediction, ...prev].slice(0, 10));
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.message || "Prediction failed");
    } finally {
      setSubmitting(false);
    }
  };

  const barData = result
    ? {
        labels: Object.keys(result.contributingFactors).map((k) => FACTOR_LABELS[k]),
        datasets: [
          {
            label: "Contribution to Risk Score",
            data: Object.values(result.contributingFactors),
            backgroundColor: "#e8a532",
            borderRadius: 6,
          },
        ],
      }
    : null;

  if (loading) {
    return (
      <DashboardLayout title="Rockfall Risk Prediction">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Rockfall Risk Prediction">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Input form */}
        <div className="panel p-5 lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <BrainCircuit className="h-5 w-5 text-ochre-500" />
            <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white">Run AI Prediction</h3>
          </div>

          {error && <p className="text-sm text-risk-critical mb-3">{error}</p>}

          <form onSubmit={handleRun} className="space-y-3">
            <div>
              <label className="label-text">Sensor</label>
              <select value={selectedSensorId} onChange={(e) => setSelectedSensorId(e.target.value)} className="input-field">
                {sensors.map((s) => (
                  <option key={s._id} value={s.sensorId}>
                    {s.sensorId} — {s.location?.zone}
                  </option>
                ))}
              </select>
            </div>

            <button type="button" onClick={handleUseLastReading} className="btn-secondary w-full text-xs !py-2">
              <Sparkles className="h-3.5 w-3.5" /> Autofill from last sensor reading
            </button>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="label-text">Displacement (mm)</label>
                <input required type="number" step="0.1" min="0" value={form.rockDisplacement} onChange={(e) => setForm({ ...form, rockDisplacement: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Vibration (mm/s)</label>
                <input required type="number" step="0.1" min="0" value={form.groundVibration} onChange={(e) => setForm({ ...form, groundVibration: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Rainfall (mm)</label>
                <input required type="number" step="0.1" min="0" value={form.rainfallLevel} onChange={(e) => setForm({ ...form, rainfallLevel: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Slope Angle (°)</label>
                <input required type="number" step="0.1" min="0" max="90" value={form.slopeAngle} onChange={(e) => setForm({ ...form, slopeAngle: e.target.value })} className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="label-text">Temperature (°C)</label>
                <input required type="number" step="0.1" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} className="input-field" />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3 mt-2">
              {submitting ? "Analyzing..." : "Run Prediction"}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="panel p-5 lg:col-span-2">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Prediction Result</h3>
          {!result ? (
            <p className="text-sm text-basalt-400 py-16 text-center">Run a prediction to see the AI risk analysis here.</p>
          ) : (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <RiskCoreSample riskScore={result.riskScore} riskLevel={result.riskLevel} confidence={result.confidence} height={88} />
                {result.triggeredAlert && (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-risk-critical/10 text-risk-critical border border-risk-critical/30">
                    ⚠ Alert automatically generated
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-basalt-500 dark:text-basalt-400 mb-2">
                Contributing Factors Breakdown
              </p>
              <Bar
                data={barData}
                options={{
                  indexAxis: "y",
                  plugins: { legend: { display: false } },
                  scales: { x: { beginAtZero: true, title: { display: true, text: "Weighted contribution (pts of 100)" } } },
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="panel p-5 mt-5">
        <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Recent Predictions</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-basalt-400 text-center py-6">No predictions run yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-basalt-500 dark:text-basalt-400 border-b border-basalt-100 dark:border-basalt-800">
                  <th className="py-2 pr-4">Sensor</th>
                  <th className="py-2 pr-4">Risk Level</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Confidence</th>
                  <th className="py-2 pr-4">Time</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p._id} className="border-b border-basalt-50 dark:border-basalt-800/60">
                    <td className="py-2.5 pr-4 font-mono text-xs text-basalt-600 dark:text-basalt-300">{p.sensorId}</td>
                    <td className="py-2.5 pr-4 font-medium" style={{ color: { Low: "#3fa66e", Medium: "#e8a532", High: "#dd6b20", Critical: "#dc2626" }[p.riskLevel] }}>
                      {p.riskLevel}
                    </td>
                    <td className="py-2.5 pr-4 text-basalt-700 dark:text-basalt-300">{p.riskScore}/100</td>
                    <td className="py-2.5 pr-4 text-basalt-700 dark:text-basalt-300">{p.confidence}%</td>
                    <td className="py-2.5 pr-4 text-basalt-400">{format(new Date(p.createdAt), "dd MMM, HH:mm")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PredictionPanel;
