// controllers/predictionController.js
// -----------------------------------------------------------------------
// Exposes the AI/ML prediction module over the API. Running a prediction:
//   1. Validates the sensor exists
//   2. Calls predictionService.runPrediction() with the supplied inputs
//   3. Persists the result in the Prediction collection
//   4. If risk is High/Critical, automatically creates an Alert
//      (and triggers email notification) via alertService
// -----------------------------------------------------------------------

const Sensor = require("../models/Sensor");
const Prediction = require("../models/Prediction");
const asyncHandler = require("../utils/asyncHandler");
const { runPrediction } = require("../services/predictionService");
const { generateAlertFromPrediction } = require("../services/alertService");
const { logEvent } = require("../utils/logger");

// @route   POST /api/predictions/run
// @access  Private
// Body: { sensorId, rockDisplacement, groundVibration, rainfallLevel, slopeAngle, temperature }
const runPredictionHandler = asyncHandler(async (req, res) => {
  const { sensorId, rockDisplacement, groundVibration, rainfallLevel, slopeAngle, temperature } = req.body;

  const sensor = await Sensor.findOne({ sensorId });
  if (!sensor) return res.status(404).json({ success: false, message: "Sensor not found" });

  const inputs = { rockDisplacement, groundVibration, rainfallLevel, slopeAngle, temperature };
  const result = runPrediction(inputs);

  const prediction = await Prediction.create({
    sensor: sensor._id,
    sensorId: sensor.sensorId,
    inputs,
    riskScore: result.riskScore,
    riskLevel: result.riskLevel,
    confidence: result.confidence,
    contributingFactors: result.contributingFactors,
    modelVersion: result.modelVersion,
    triggeredAlert: result.shouldAlert,
  });

  let alert = null;
  if (result.shouldAlert) {
    alert = await generateAlertFromPrediction(prediction, sensor);
  }

  await logEvent({
    action: "PREDICTION_RUN",
    message: `Prediction run for sensor ${sensor.sensorId}: ${result.riskLevel} risk (${result.riskScore}/100)`,
    user: req.user._id,
    metadata: inputs,
  });

  res.status(201).json({ success: true, prediction, alert });
});

// @route   GET /api/predictions?limit=50&sensorId=&riskLevel=
// @access  Private
const getPredictions = asyncHandler(async (req, res) => {
  const { limit = 50, sensorId, riskLevel } = req.query;
  const filter = {};
  if (sensorId) filter.sensorId = sensorId;
  if (riskLevel) filter.riskLevel = riskLevel;

  const predictions = await Prediction.find(filter).sort({ createdAt: -1 }).limit(parseInt(limit));
  res.json({ success: true, count: predictions.length, predictions });
});

// @route   GET /api/predictions/latest
// @access  Private
// Returns the most recent prediction per sensor — used for the dashboard's
// "current risk per zone" overview cards.
const getLatestPredictions = asyncHandler(async (req, res) => {
  const sensors = await Sensor.find();
  const latest = await Promise.all(
    sensors.map(async (sensor) => {
      const prediction = await Prediction.findOne({ sensorId: sensor.sensorId }).sort({ createdAt: -1 });
      return { sensor, prediction };
    })
  );
  res.json({ success: true, latest });
});

// @route   GET /api/predictions/:id
// @access  Private
const getPredictionById = asyncHandler(async (req, res) => {
  const prediction = await Prediction.findById(req.params.id);
  if (!prediction) return res.status(404).json({ success: false, message: "Prediction not found" });
  res.json({ success: true, prediction });
});

module.exports = {
  runPredictionHandler,
  getPredictions,
  getLatestPredictions,
  getPredictionById,
};