// controllers/sensorController.js
// -----------------------------------------------------------------------
// CRUD operations for sensor devices, plus an endpoint to ingest a new
// reading (which updates the sensor's lastReading snapshot and writes a
// MonitoringData history record).
// -----------------------------------------------------------------------

const Sensor = require("../models/Sensor");
const MonitoringData = require("../models/MonitoringData");
const asyncHandler = require("../utils/asyncHandler");
const { logEvent } = require("../utils/logger");

// @route   GET /api/sensors
// @access  Private
const getSensors = asyncHandler(async (req, res) => {
  const sensors = await Sensor.find().sort({ createdAt: -1 });
  res.json({ success: true, count: sensors.length, sensors });
});

// @route   GET /api/sensors/:id
// @access  Private
const getSensorById = asyncHandler(async (req, res) => {
  const sensor = await Sensor.findById(req.params.id);
  if (!sensor) return res.status(404).json({ success: false, message: "Sensor not found" });
  res.json({ success: true, sensor });
});

// @route   POST /api/sensors
// @access  Private/Admin
const createSensor = asyncHandler(async (req, res) => {
  const existing = await Sensor.findOne({ sensorId: req.body.sensorId });
  if (existing) {
    return res.status(400).json({ success: false, message: "A sensor with this ID already exists" });
  }

  const sensor = await Sensor.create(req.body);

  await logEvent({ action: "SENSOR_CREATED", message: `Sensor ${sensor.sensorId} registered`, user: req.user._id });

  res.status(201).json({ success: true, sensor });
});

// @route   PUT /api/sensors/:id
// @access  Private/Admin
const updateSensor = asyncHandler(async (req, res) => {
  const sensor = await Sensor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!sensor) return res.status(404).json({ success: false, message: "Sensor not found" });

  await logEvent({ action: "SENSOR_UPDATED", message: `Sensor ${sensor.sensorId} updated`, user: req.user._id });

  res.json({ success: true, sensor });
});

// @route   DELETE /api/sensors/:id
// @access  Private/Admin
const deleteSensor = asyncHandler(async (req, res) => {
  const sensor = await Sensor.findByIdAndDelete(req.params.id);
  if (!sensor) return res.status(404).json({ success: false, message: "Sensor not found" });

  await logEvent({ action: "SENSOR_DELETED", level: "warning", message: `Sensor ${sensor.sensorId} deleted`, user: req.user._id });

  res.json({ success: true, message: "Sensor deleted successfully" });
});

// @route   POST /api/sensors/:id/reading
// @access  Private
// Ingests a new raw reading for a sensor: updates the live snapshot AND
// appends a permanent record to the MonitoringData history collection.
const submitReading = asyncHandler(async (req, res) => {
  const sensor = await Sensor.findById(req.params.id);
  if (!sensor) return res.status(404).json({ success: false, message: "Sensor not found" });

  const { rockDisplacement, groundVibration, rainfallLevel, slopeAngle, temperature } = req.body;

  sensor.lastReading = {
    rockDisplacement,
    groundVibration,
    rainfallLevel,
    slopeAngle,
    temperature,
    recordedAt: new Date(),
  };
  sensor.status = "online";
  await sensor.save();

  const record = await MonitoringData.create({
    sensor: sensor._id,
    sensorId: sensor.sensorId,
    rockDisplacement,
    groundVibration,
    rainfallLevel,
    slopeAngle,
    temperature,
  });

  res.status(201).json({ success: true, sensor, record });
});

// @route   GET /api/sensors/:sensorId/history?limit=100
// @access  Private
const getSensorHistory = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const history = await MonitoringData.find({ sensorId: req.params.sensorId })
    .sort({ recordedAt: -1 })
    .limit(limit);

  res.json({ success: true, count: history.length, history: history.reverse() });
});

module.exports = {
  getSensors,
  getSensorById,
  createSensor,
  updateSensor,
  deleteSensor,
  submitReading,
  getSensorHistory,
};