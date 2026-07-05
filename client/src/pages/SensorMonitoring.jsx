// pages/SensorMonitoring.jsx
// -----------------------------------------------------------------------
// Real-time sensor monitoring panel. Lists every sensor as a live status
// card and lets the user submit a new reading (simulating IoT ingestion)
// or run the AI prediction model directly against the sensor's current
// values.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import SensorCard from "../components/SensorCard";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const emptySensorForm = { sensorId: "", name: "", zone: "" };
const emptyReadingForm = { rockDisplacement: "", groundVibration: "", rainfallLevel: "", slopeAngle: "", temperature: "" };

const SensorMonitoring = () => {
  const { user } = useAuth();
  const [sensors, setSensors] = useState([]);
  const [predictions, setPredictions] = useState({}); // sensorId -> latest prediction
  const [loading, setLoading] = useState(true);
  const [runningId, setRunningId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReadingModal, setShowReadingModal] = useState(null); // sensor being updated
  const [sensorForm, setSensorForm] = useState(emptySensorForm);
  const [readingForm, setReadingForm] = useState(emptyReadingForm);
  const [error, setError] = useState("");

  const loadSensors = async () => {
    const { data } = await api.get("/sensors");
    setSensors(data.sensors);

    const { data: latestData } = await api.get("/predictions/latest");
    const map = {};
    latestData.latest.forEach((item) => {
      if (item.prediction) map[item.sensor.sensorId] = item.prediction;
    });
    setPredictions(map);
  };

  useEffect(() => {
    loadSensors().finally(() => setLoading(false));
    const interval = setInterval(loadSensors, 45000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateSensor = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/sensors", {
        sensorId: sensorForm.sensorId,
        name: sensorForm.name,
        location: { zone: sensorForm.zone },
      });
      setShowAddModal(false);
      setSensorForm(emptySensorForm);
      loadSensors();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create sensor");
    }
  };

  const handleSubmitReading = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/sensors/${showReadingModal._id}/reading`, {
        rockDisplacement: Number(readingForm.rockDisplacement),
        groundVibration: Number(readingForm.groundVibration),
        rainfallLevel: Number(readingForm.rainfallLevel),
        slopeAngle: Number(readingForm.slopeAngle),
        temperature: Number(readingForm.temperature),
      });
      setShowReadingModal(null);
      setReadingForm(emptyReadingForm);
      loadSensors();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit reading");
    }
  };

  const handleRunPrediction = async (sensor) => {
    setRunningId(sensor._id);
    try {
      const r = sensor.lastReading;
      const { data } = await api.post("/predictions/run", {
        sensorId: sensor.sensorId,
        rockDisplacement: r.rockDisplacement,
        groundVibration: r.groundVibration,
        rainfallLevel: r.rainfallLevel,
        slopeAngle: r.slopeAngle,
        temperature: r.temperature,
      });
      setPredictions((prev) => ({ ...prev, [sensor.sensorId]: data.prediction }));
    } catch (err) {
      alert(err.response?.data?.message || "Prediction failed");
    } finally {
      setRunningId(null);
    }
  };

  return (
    <DashboardLayout title="Real-Time Sensor Monitoring">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-basalt-500 dark:text-basalt-400">
          {sensors.length} sensors registered · click a card to submit a new reading
        </p>
        {user?.role === "admin" && (
          <button onClick={() => setShowAddModal(true)} className="btn-primary text-sm">
            <Plus className="h-4 w-4" /> Add Sensor
          </button>
        )}
      </div>

      {loading ? (
        <Loader />
      ) : sensors.length === 0 ? (
        <div className="panel p-10 text-center text-basalt-400 text-sm">No sensors registered yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sensors.map((sensor) => (
            <div key={sensor._id} onClick={() => setShowReadingModal(sensor)} className="cursor-pointer">
              <SensorCard
                sensor={sensor}
                prediction={predictions[sensor.sensorId]}
                loadingPrediction={runningId === sensor._id}
                onRunPrediction={(s) => {
                  handleRunPrediction(s);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Add Sensor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-basalt-950/60 px-4">
          <div className="panel w-full max-w-md p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute right-4 top-4 text-basalt-400 hover:text-basalt-700">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-semibold text-basalt-900 dark:text-white mb-4">Register New Sensor</h3>
            {error && <p className="text-sm text-risk-critical mb-3">{error}</p>}
            <form onSubmit={handleCreateSensor} className="space-y-3">
              <div>
                <label className="label-text">Sensor ID</label>
                <input required value={sensorForm.sensorId} onChange={(e) => setSensorForm({ ...sensorForm, sensorId: e.target.value })} placeholder="SNS-007" className="input-field" />
              </div>
              <div>
                <label className="label-text">Sensor Name</label>
                <input required value={sensorForm.name} onChange={(e) => setSensorForm({ ...sensorForm, name: e.target.value })} placeholder="South Ramp Sensor" className="input-field" />
              </div>
              <div>
                <label className="label-text">Zone</label>
                <input required value={sensorForm.zone} onChange={(e) => setSensorForm({ ...sensorForm, zone: e.target.value })} placeholder="Bench 3 - South Wall" className="input-field" />
              </div>
              <button type="submit" className="btn-primary w-full mt-2">Create Sensor</button>
            </form>
          </div>
        </div>
      )}

      {/* Submit Reading Modal */}
      {showReadingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-basalt-950/60 px-4">
          <div className="panel w-full max-w-md p-6 relative">
            <button onClick={() => setShowReadingModal(null)} className="absolute right-4 top-4 text-basalt-400 hover:text-basalt-700">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-semibold text-basalt-900 dark:text-white mb-1">
              New Reading — {showReadingModal.name}
            </h3>
            <p className="text-xs font-mono text-basalt-500 mb-4">{showReadingModal.sensorId}</p>
            {error && <p className="text-sm text-risk-critical mb-3">{error}</p>}
            <form onSubmit={handleSubmitReading} className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Displacement (mm)</label>
                <input required type="number" step="0.1" min="0" value={readingForm.rockDisplacement} onChange={(e) => setReadingForm({ ...readingForm, rockDisplacement: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Vibration (mm/s)</label>
                <input required type="number" step="0.1" min="0" value={readingForm.groundVibration} onChange={(e) => setReadingForm({ ...readingForm, groundVibration: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Rainfall (mm)</label>
                <input required type="number" step="0.1" min="0" value={readingForm.rainfallLevel} onChange={(e) => setReadingForm({ ...readingForm, rainfallLevel: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Slope Angle (°)</label>
                <input required type="number" step="0.1" min="0" max="90" value={readingForm.slopeAngle} onChange={(e) => setReadingForm({ ...readingForm, slopeAngle: e.target.value })} className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="label-text">Temperature (°C)</label>
                <input required type="number" step="0.1" value={readingForm.temperature} onChange={(e) => setReadingForm({ ...readingForm, temperature: e.target.value })} className="input-field" />
              </div>
              <button type="submit" className="btn-primary w-full mt-2 col-span-2">Submit Reading</button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SensorMonitoring;
