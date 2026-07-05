// models/Report.js
// -----------------------------------------------------------------------
// Tracks metadata about generated reports (e.g. weekly safety summary,
// incident report). The actual PDF is generated on-demand client-side
// or can be regenerated from this stored metadata + a date range query.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["daily", "weekly", "monthly", "incident", "custom"],
      default: "custom",
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dateRange: {
      from: { type: Date, required: true },
      to: { type: Date, required: true },
    },
    summary: {
      totalPredictions: { type: Number, default: 0 },
      totalAlerts: { type: Number, default: 0 },
      criticalAlerts: { type: Number, default: 0 },
      highAlerts: { type: Number, default: 0 },
      averageRiskScore: { type: Number, default: 0 },
      sensorsMonitored: { type: Number, default: 0 },
    },
    zones: [{ type: String }],
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);