// models/Prediction.js
// -----------------------------------------------------------------------
// Stores the output of the AI/ML rockfall prediction module each time it
// is run against sensor input. Includes risk level, confidence score,
// and the contributing factor breakdown for explainability.
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    sensor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
    },
    sensorId: {
      type: String,
      required: true,
    },
    inputs: {
      rockDisplacement: { type: Number, required: true },
      groundVibration: { type: Number, required: true },
      rainfallLevel: { type: Number, required: true },
      slopeAngle: { type: Number, required: true },
      temperature: { type: Number, required: true },
    },
    riskScore: {
      // Normalized 0-100 composite risk score from the model
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      required: true,
    },
    confidence: {
      // Model's confidence in this prediction, expressed as a percentage
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    contributingFactors: {
      // Per-factor weighted contribution, used for the explainability panel
      displacement: { type: Number, default: 0 },
      vibration: { type: Number, default: 0 },
      rainfall: { type: Number, default: 0 },
      slopeAngle: { type: Number, default: 0 },
      temperature: { type: Number, default: 0 },
    },
    modelVersion: {
      type: String,
      default: "rule-based-v1.0",
    },
    triggeredAlert: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

predictionSchema.index({ sensorId: 1, createdAt: -1 });

module.exports = mongoose.model("Prediction", predictionSchema);