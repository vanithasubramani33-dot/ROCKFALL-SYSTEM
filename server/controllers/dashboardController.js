// controllers/dashboardController.js
// -----------------------------------------------------------------------
// Aggregates data across collections to power the Dashboard Overview page
// (stat cards, risk distribution, recent activity) in a single API call.
// -----------------------------------------------------------------------

const Sensor = require("../models/Sensor");
const Prediction = require("../models/Prediction");
const Alert = require("../models/Alert");
const MonitoringData = require("../models/MonitoringData");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalSensors = await Sensor.countDocuments();
  const onlineSensors = await Sensor.countDocuments({ status: "online" });
  const totalUsers = await User.countDocuments();
  const activeAlerts = await Alert.countDocuments({ status: "active" });
  const criticalAlerts = await Alert.countDocuments({ status: "active", riskLevel: "Critical" });

  // Risk level distribution across the most recent prediction per sensor
  const sensors = await Sensor.find();
  const latestPredictions = await Promise.all(
    sensors.map((s) => Prediction.findOne({ sensorId: s.sensorId }).sort({ createdAt: -1 }))
  );
  const validPredictions = latestPredictions.filter(Boolean);

  const riskDistribution = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  validPredictions.forEach((p) => {
    riskDistribution[p.riskLevel] = (riskDistribution[p.riskLevel] || 0) + 1;
  });

  const averageRiskScore =
    validPredictions.length > 0
      ? Math.round((validPredictions.reduce((sum, p) => sum + p.riskScore, 0) / validPredictions.length) * 100) / 100
      : 0;

  // Last 24 hours of monitoring data points for the trend sparkline
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentReadingsCount = await MonitoringData.countDocuments({ recordedAt: { $gte: oneDayAgo } });

  const recentAlerts = await Alert.find().sort({ createdAt: -1 }).limit(5);
  const recentPredictions = await Prediction.find().sort({ createdAt: -1 }).limit(5);

  res.json({
    success: true,
    stats: {
      totalSensors,
      onlineSensors,
      offlineSensors: totalSensors - onlineSensors,
      totalUsers,
      activeAlerts,
      criticalAlerts,
      averageRiskScore,
      recentReadingsCount,
      riskDistribution,
    },
    recentAlerts,
    recentPredictions,
  });
});

// @route   GET /api/dashboard/trend?days=7
// @access  Private
// Returns daily aggregated averages for chart trend lines (last N days)
const getTrendData = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const trend = await MonitoringData.aggregate([
    { $match: { recordedAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$recordedAt" } },
        avgDisplacement: { $avg: "$rockDisplacement" },
        avgVibration: { $avg: "$groundVibration" },
        avgRainfall: { $avg: "$rainfallLevel" },
        avgSlopeAngle: { $avg: "$slopeAngle" },
        avgTemperature: { $avg: "$temperature" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ success: true, trend });
});

module.exports = { getDashboardStats, getTrendData };
