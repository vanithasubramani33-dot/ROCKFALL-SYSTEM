const asyncHandler = require('../utils/asyncHandler');
const Zone = require('../models/Zone');
const Sensor = require('../models/Sensor');
const Prediction = require('../models/Prediction');

// @desc   Get all zones
// @route  GET /api/zones
// @access Private
const getZones = asyncHandler(async (req, res) => {
  const zones = await Zone.find().populate('sensors', 'sensorId name status batteryLevel');
  res.json({ success: true, count: zones.length, zones });
});

// @desc   Get zone with risk summary
// @route  GET /api/zones/:id
// @access Private
const getZone = asyncHandler(async (req, res) => {
  const zone = await Zone.findById(req.params.id).populate('sensors');
  if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });

  // Get latest predictions for zone sensors
  const sensorIds = zone.sensors.map((s) => s.sensorId);
  const predictions = await Promise.all(
    sensorIds.map((sid) => Prediction.findOne({ sensorId: sid }).sort({ timestamp: -1 }))
  );

  res.json({ success: true, zone, predictions: predictions.filter(Boolean) });
});

// @desc   Create zone
// @route  POST /api/zones
// @access Private/Admin
const createZone = asyncHandler(async (req, res) => {
  const zone = await Zone.create(req.body);
  res.status(201).json({ success: true, zone });
});

// @desc   Update zone
// @route  PUT /api/zones/:id
// @access Private/Admin,Operator
const updateZone = asyncHandler(async (req, res) => {
  const zone = await Zone.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });
  res.json({ success: true, zone });
});

// @desc   Delete zone
// @route  DELETE /api/zones/:id
// @access Private/Admin
const deleteZone = asyncHandler(async (req, res) => {
  await Zone.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Zone deleted' });
});

// @desc   Dashboard summary
// @route  GET /api/zones/dashboard
// @access Private
const getDashboard = asyncHandler(async (req, res) => {
  const [totalSensors, activeSensors, faultySensors] = await Promise.all([
    Sensor.countDocuments(),
    Sensor.countDocuments({ status: 'active' }),
    Sensor.countDocuments({ status: 'faulty' }),
  ]);

  const recentPredictions = await Prediction.find()
    .sort({ timestamp: -1 })
    .limit(10)
    .populate('sensor', 'name sensorId location');

  const highRisk = recentPredictions.filter((p) => ['high', 'critical'].includes(p.riskLevel));

  res.json({
    success: true,
    dashboard: { totalSensors, activeSensors, faultySensors, highRiskCount: highRisk.length, recentPredictions },
  });
});

module.exports = { getZones, getZone, createZone, updateZone, deleteZone, getDashboard };
