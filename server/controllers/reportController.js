// controllers/reportController.js
// -----------------------------------------------------------------------
// Generates report metadata by aggregating Predictions and Alerts over a
// date range, and stores it for record-keeping. The frontend's Reports
// page uses this summary data to render a downloadable PDF (jsPDF) —
// no PDF is generated/stored server-side, keeping the server stateless
// and lightweight.
// -----------------------------------------------------------------------

const Report = require("../models/Report");
const Prediction = require("../models/Prediction");
const Alert = require("../models/Alert");
const Sensor = require("../models/Sensor");
const asyncHandler = require("../utils/asyncHandler");

// @route   POST /api/reports/generate
// @access  Private
// Body: { title, type, from, to, notes }
const generateReport = asyncHandler(async (req, res) => {
  const { title, type = "custom", from, to, notes = "" } = req.body;

  const dateFilter = { createdAt: { $gte: new Date(from), $lte: new Date(to) } };

  const predictions = await Prediction.find(dateFilter);
  const alerts = await Alert.find(dateFilter);
  const sensors = await Sensor.find();

  const totalPredictions = predictions.length;
  const totalAlerts = alerts.length;
  const criticalAlerts = alerts.filter((a) => a.riskLevel === "Critical").length;
  const highAlerts = alerts.filter((a) => a.riskLevel === "High").length;
  const averageRiskScore =
    totalPredictions > 0
      ? Math.round((predictions.reduce((sum, p) => sum + p.riskScore, 0) / totalPredictions) * 100) / 100
      : 0;

  const zones = [...new Set(sensors.map((s) => s.location.zone))];

  const report = await Report.create({
    title,
    type,
    generatedBy: req.user._id,
    dateRange: { from, to },
    summary: {
      totalPredictions,
      totalAlerts,
      criticalAlerts,
      highAlerts,
      averageRiskScore,
      sensorsMonitored: sensors.length,
    },
    zones,
    notes,
  });

  res.status(201).json({ success: true, report, predictions, alerts });
});

// @route   GET /api/reports
// @access  Private
const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find().populate("generatedBy", "name email").sort({ createdAt: -1 });
  res.json({ success: true, count: reports.length, reports });
});

// @route   GET /api/reports/:id
// @access  Private
const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id).populate("generatedBy", "name email");
  if (!report) return res.status(404).json({ success: false, message: "Report not found" });
  res.json({ success: true, report });
});

// @route   DELETE /api/reports/:id
// @access  Private/Admin
const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) return res.status(404).json({ success: false, message: "Report not found" });
  res.json({ success: true, message: "Report deleted" });
});

module.exports = { generateReport, getReports, getReportById, deleteReport };