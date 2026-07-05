// components/SensorCard.jsx
import React from "react";
import { Radio, Droplets, Activity, Triangle, Thermometer, Wifi, WifiOff } from "lucide-react";
import RiskCoreSample from "./RiskCoreSample";

const statusDot = {
  online: "bg-risk-low",
  offline: "bg-basalt-400",
  maintenance: "bg-ochre-500",
  fault: "bg-risk-critical",
};

const SensorCard = ({ sensor, prediction, onRunPrediction, loadingPrediction }) => {
  const r = sensor.lastReading || {};

  return (
    <div className="panel p-4 lg:p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${statusDot[sensor.status]}`} />
            <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white">{sensor.name}</h3>
          </div>
          <p className="text-xs font-mono text-basalt-500 dark:text-basalt-400 mt-0.5">
            {sensor.sensorId} · {sensor.location?.zone}
          </p>
        </div>
        {sensor.status === "online" ? (
          <Wifi className="h-4 w-4 text-risk-low" />
        ) : (
          <WifiOff className="h-4 w-4 text-basalt-400" />
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
        <div className="flex items-center gap-2 text-basalt-600 dark:text-basalt-300">
          <Activity className="h-3.5 w-3.5 text-ochre-500" /> Displacement: <span className="font-mono">{r.rockDisplacement ?? "—"} mm</span>
        </div>
        <div className="flex items-center gap-2 text-basalt-600 dark:text-basalt-300">
          <Radio className="h-3.5 w-3.5 text-ochre-500" /> Vibration: <span className="font-mono">{r.groundVibration ?? "—"} mm/s</span>
        </div>
        <div className="flex items-center gap-2 text-basalt-600 dark:text-basalt-300">
          <Droplets className="h-3.5 w-3.5 text-ochre-500" /> Rainfall: <span className="font-mono">{r.rainfallLevel ?? "—"} mm</span>
        </div>
        <div className="flex items-center gap-2 text-basalt-600 dark:text-basalt-300">
          <Triangle className="h-3.5 w-3.5 text-ochre-500" /> Slope: <span className="font-mono">{r.slopeAngle ?? "—"}°</span>
        </div>
        <div className="flex items-center gap-2 text-basalt-600 dark:text-basalt-300 col-span-2">
          <Thermometer className="h-3.5 w-3.5 text-ochre-500" /> Temp: <span className="font-mono">{r.temperature ?? "—"} °C</span>
        </div>
      </div>

      <div className="border-t border-basalt-100 dark:border-basalt-800 pt-4 flex items-center justify-between gap-3">
        {prediction ? (
          <RiskCoreSample
            riskScore={prediction.riskScore}
            riskLevel={prediction.riskLevel}
            confidence={prediction.confidence}
            height={64}
          />
        ) : (
          <p className="text-xs text-basalt-400">No prediction run yet</p>
        )}
        <button
          onClick={() => onRunPrediction(sensor)}
          disabled={loadingPrediction}
          className="btn-secondary !px-3 !py-2 text-xs shrink-0"
        >
          {loadingPrediction ? "Running..." : "Run AI Prediction"}
        </button>
      </div>
    </div>
  );
};

export default SensorCard;
