// models/MonitoringData.js
// -----------------------------------------------------------------------
// Stores every individual sensor reading as a time-series record.
// This is the historical dataset used for trend charts and for feeding
// the AI/ML prediction service.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const monitoringDataSchema = new mongoose.Schema(
  {
    sensor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
    },
    sensorId: {
      type: String,
      required: true, // denormalized for fast filtering/charting
    },
    rockDisplacement: { type: Number, required: true }, // mm
    groundVibration: { type: Number, required: true }, // mm/s
    rainfallLevel: { type: Number, required: true }, // mm
    slopeAngle: { type: Number, required: true }, // degrees
    temperature: { type: Number, required: true }, // Celsius
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index speeds up historical/time-range queries per sensor
monitoringDataSchema.index({ sensorId: 1, recordedAt: -1 });

module.exports = mongoose.model("MonitoringData", monitoringDataSchema);