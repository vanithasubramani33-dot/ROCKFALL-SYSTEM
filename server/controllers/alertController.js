// controllers/alertController.js
// -----------------------------------------------------------------------
// Endpoints for retrieving and managing the lifecycle of alerts:
// active -> acknowledged -> resolved.
// -----------------------------------------------------------------------

const Alert = require("../models/Alert");
const asyncHandler = require("../utils/asyncHandler");
const { logEvent } = require("../utils/logger");

// @route   GET /api/alerts?status=active
// @access  Private
const getAlerts = asyncHandler(async (req, res) => {
  const { status, riskLevel, limit = 100 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (riskLevel) filter.riskLevel = riskLevel;

  const alerts = await Alert.find(filter)
    .populate("acknowledgedBy", "name email")
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  res.json({ success: true, count: alerts.length, alerts });
});

// @route   GET /api/alerts/active/count
// @access  Private
const getActiveAlertCount = asyncHandler(async (req, res) => {
  const count = await Alert.countDocuments({ status: "active" });
  const criticalCount = await Alert.countDocuments({ status: "active", riskLevel: "Critical" });
  res.json({ success: true, count, criticalCount });
});

// @route   PUT /api/alerts/:id/acknowledge
// @access  Private
const acknowledgeAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert) return res.status(404).json({ success: false, message: "Alert not found" });

  alert.status = "acknowledged";
  alert.acknowledgedBy = req.user._id;
  alert.acknowledgedAt = new Date();
  await alert.save();

  await logEvent({ action: "ALERT_ACKNOWLEDGED", message: `Alert ${alert._id} acknowledged`, user: req.user._id });

  res.json({ success: true, alert });
});

// @route   PUT /api/alerts/:id/resolve
// @access  Private/Admin
const resolveAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert) return res.status(404).json({ success: false, message: "Alert not found" });

  alert.status = "resolved";
  alert.resolvedAt = new Date();
  await alert.save();

  await logEvent({ action: "ALERT_RESOLVED", message: `Alert ${alert._id} resolved`, user: req.user._id });

  res.json({ success: true, alert });
});

module.exports = { getAlerts, getActiveAlertCount, acknowledgeAlert, resolveAlert };