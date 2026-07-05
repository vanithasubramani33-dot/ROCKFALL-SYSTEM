// models/SystemLog.js
// -----------------------------------------------------------------------
// Generic audit log collection. Records important system events such as
// logins, failed login attempts, sensor status changes, prediction runs,
// and admin actions — useful for security audits and debugging.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const systemLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true, // e.g. "USER_LOGIN", "ALERT_GENERATED", "SENSOR_STATUS_CHANGE"
    },
    level: {
      type: String,
      enum: ["info", "warning", "error", "critical"],
      default: "info",
    },
    message: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
    },
  },
  { timestamps: true }
);

systemLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("SystemLog", systemLogSchema);
