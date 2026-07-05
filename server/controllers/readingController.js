const asyncHandler = require('../utils/asyncHandler');
const Reading = require('../models/Reading');
const Sensor = require('../models/Sensor');
const alertService = require('../services/alertService');
const predictionService = require('../services/predictionService');

// @desc   Get readings (with filters)
// @route  GET /api/readings
// @access Private
const getReadings = asyncHandler(async (req, res) => {
  const { sensorId, from, to, limit = 100, page = 1 } = req.query;
  const filter = {};

  if (sensorId) filter.sensorId = sensorId;
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = new Date(from);
    if (to) filter.timestamp.$lte = new Date(to);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Reading.countDocuments(filter);
  const readings = await Reading.find(filter)
    .sort({ timestamp: -1 })
    .limit(parseInt(limit))
    .skip(skip)
    .populate('sensor', 'name sensorId location');

  res.json({
    success: true,
    count: readings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    readings,
  });
});

// @desc   Get latest reading per sensor
// @route  GET /api/readings/latest
// @access Private
const getLatestReadings = asyncHandler(async (req, res) => {
  const sensors = await Sensor.find({ status: 'active' });
  const latestReadings = await Promise.all(
    sensors.map(async (s) => {
      const reading = await Reading.findOne({ sensorId: s.sensorId }).sort({ timestamp: -1 });
      return { sensor: s, reading };
    })
  );
  res.json({ success: true, readings: latestReadings });
});

// @desc   Ingest a new reading (from sensor device or simulation)
// @route  POST /api/readings
// @access Private/Admin,Operator
const createReading = asyncHandler(async (req, res) => {
  const { sensorId, vibration, rainfall, soilMoisture, displacement, temperature } = req.body;

  const sensor = await Sensor.findOne({ sensorId });
  if (!sensor) return res.status(404).json({ success: false, message: 'Sensor not found' });

  const reading = await Reading.create({
    sensor: sensor._id,
    sensorId,
    vibration,
    rainfall,
    soilMoisture,
    displacement,
    temperature,
  });

  // Update sensor lastReading time
  sensor.lastReading = new Date();
  await sensor.save({ validateBeforeSave: false });

  // Check thresholds → create alerts
  await alertService.checkThresholds(sensor, reading);

  // Run prediction
  const prediction = await predictionService.runPrediction(sensor, {
    vibration, rainfall, soilMoisture, displacement, temperature,
  });

  res.status(201).json({ success: true, reading, prediction });
});

// @desc   Get aggregated chart data for a sensor
// @route  GET /api/readings/chart/:sensorId
// @access Private
const getChartData = asyncHandler(async (req, res) => {
  const { sensorId } = req.params;
  const { hours = 24 } = req.query;

  const from = new Date(Date.now() - parseInt(hours) * 60 * 60 * 1000);
  const readings = await Reading.find({ sensorId, timestamp: { $gte: from } }).sort('timestamp');

  const chartData = {
    labels: readings.map((r) => new Date(r.timestamp).toISOString()),
    vibration: readings.map((r) => r.vibration),
    rainfall: readings.map((r) => r.rainfall),
    soilMoisture: readings.map((r) => r.soilMoisture),
    displacement: readings.map((r) => r.displacement),
    temperature: readings.map((r) => r.temperature),
  };

  res.json({ success: true, chartData });
});

module.exports = { getReadings, getLatestReadings, createReading, getChartData };
