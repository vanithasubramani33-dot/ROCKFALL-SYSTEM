// models/Alert.js
// -----------------------------------------------------------------------
// Stores alerts automatically generated whenever a prediction's risk
// level is High or Critical. Tracks acknowledgement/resolution workflow.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    prediction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prediction",
    },
    sensor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
    },
    sensorId: {
      type: String,
      required: true,
    },
    zone: {
      type: String,
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ["High", "Critical"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "acknowledged", "resolved"],
      default: "active",
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    acknowledgedAt: {
      type: Date,
    },
    resolvedAt: {
      type: Date,
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

alertSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Alert", alertSchema);