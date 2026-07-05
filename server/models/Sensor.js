// models/Sensor.js
// -----------------------------------------------------------------------
// Represents a physical sensor device installed at a location in the
// open-pit mine (e.g. on a slope/bench). Stores its latest reading and
// metadata. Historical readings are stored separately in MonitoringData.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const sensorSchema = new mongoose.Schema(
  {
    sensorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        "displacement",
        "vibration",
        "rainfall",
        "slope_angle",
        "temperature",
        "multi-parameter",
      ],
      default: "multi-parameter",
    },
    location: {
      zone: { type: String, required: true }, // e.g. "Bench 4 - North Wall"
      latitude: { type: Number },
      longitude: { type: Number },
      depth: { type: Number }, // meters below surface reference, if applicable
    },
    status: {
      type: String,
      enum: ["online", "offline", "maintenance", "fault"],
      default: "online",
    },
    // Most recent readings — updated every time new data arrives.
    // Kept here for fast dashboard access without querying MonitoringData.
    lastReading: {
      rockDisplacement: { type: Number, default: 0 }, // mm
      groundVibration: { type: Number, default: 0 }, // mm/s (PPV)
      rainfallLevel: { type: Number, default: 0 }, // mm
      slopeAngle: { type: Number, default: 0 }, // degrees
      temperature: { type: Number, default: 0 }, // Celsius
      recordedAt: { type: Date, default: Date.now },
    },
    installedOn: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sensor", sensorSchema);