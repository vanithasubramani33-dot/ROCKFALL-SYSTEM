// services/predictionService.js
// -----------------------------------------------------------------------
// AI/ML ROCKFALL PREDICTION MODULE
// -----------------------------------------------------------------------
// This module implements a weighted multi-factor risk-scoring model
// inspired by real geotechnical early-warning systems (e.g. radar-based
// slope monitoring, InSAR displacement thresholds, and rainfall-induced
// failure literature). It is deliberately implemented as an explainable
// rule-based statistical model (no opaque black box) so that the
// reasoning behind every prediction can be displayed to the user.
//
// HOW IT WORKS
// 1. Each of the 5 sensor inputs is normalized to a 0-1 "danger score"
//    using empirically-informed thresholds for open-pit slope failure.
// 2. Each normalized score is multiplied by a domain-informed weight
//    (displacement and vibration matter most; temperature least).
// 3. The weighted scores are summed into a single composite riskScore
//    (0-100).
// 4. The composite score is mapped to one of 4 categorical risk levels.
// 5. A confidence percentage is derived from how far the composite
//    score sits from the nearest decision boundary (predictions near a
//    threshold are reported with lower confidence; predictions deep
//    inside a band are reported with higher confidence) — this mirrors
//    how probabilistic classifiers report confidence.
//
// NOTE FOR ACADEMIC SUBMISSION:
// This rule-based engine can be swapped for a trained ML model (e.g.
// Random Forest / XGBoost / LSTM trained on the sample dataset in
// /server/seed/sampleData.js) without changing the controller or API
// contract — only the body of `runPrediction()` would need to call out
// to a Python microservice or a serialized model instead. The function
// signature and output shape are kept model-agnostic for this reason.
// -----------------------------------------------------------------------

// ---- Threshold configuration (tunable "knowledge base" of the model) ----
const THRESHOLDS = {
  rockDisplacement: { safe: 5, warning: 15, danger: 30 }, // mm
  groundVibration: { safe: 2, warning: 5, danger: 10 }, // mm/s (Peak Particle Velocity)
  rainfallLevel: { safe: 10, warning: 40, danger: 80 }, // mm (cumulative 24h)
  slopeAngle: { safe: 35, warning: 45, danger: 55 }, // degrees
  temperature: { safe: 25, warning: 35, danger: 42 }, // Celsius (extreme heat -> thermal cracking)
};

// Relative importance of each factor in the composite score (sums to 1.0)
const WEIGHTS = {
  rockDisplacement: 0.32,
  groundVibration: 0.26,
  rainfallLevel: 0.2,
  slopeAngle: 0.16,
  temperature: 0.06,
};

/**
 * Converts a raw sensor value into a normalized danger score between 0 and 1
 * using a piecewise-linear ramp through the safe -> warning -> danger bands.
 */
function normalizeFactor(value, { safe, warning, danger }) {
  const v = Number(value);
  if (Number.isNaN(v) || v <= safe) return 0;
  if (v >= danger) return 1;

  if (v <= warning) {
    // Ramp from 0 -> 0.5 between "safe" and "warning"
    return 0.5 * ((v - safe) / (warning - safe));
  }
  // Ramp from 0.5 -> 1 between "warning" and "danger"
  return 0.5 + 0.5 * ((v - warning) / (danger - warning));
}

/**
 * Maps a composite 0-100 risk score to a categorical risk level.
 */
function classifyRisk(score) {
  if (score < 25) return "Low";
  if (score < 50) return "Medium";
  if (score < 75) return "High";
  return "Critical";
}

/**
 * Confidence is highest when the score sits in the middle of its band
 * (far from a boundary) and lowest right at a boundary, simulating the
 * behaviour of a probabilistic classifier's decision margin.
 */
function calculateConfidence(score) {
  // Only the *decision* boundaries between classes matter here (25/50/75).
  // 0 and 100 are absolute extremes, not class transitions — a score of 0
  // or 100 sits as deep inside its band as possible and should therefore
  // report HIGH confidence, not low.
  const boundaries = [25, 50, 75];
  let nearestDistance = Infinity;

  for (const b of boundaries) {
    const dist = Math.abs(score - b);
    if (dist < nearestDistance) nearestDistance = dist;
  }

  // Max meaningful distance from any boundary within a 25-point band is 12.5
  const normalizedDistance = Math.min(nearestDistance / 12.5, 1);
  // Confidence ranges from 60% (right at a boundary) to 98% (band center)
  const confidence = 60 + normalizedDistance * 38;
  return Math.round(confidence * 10) / 10;
}

/**
 * Main entry point: runs the AI/ML prediction model against a single
 * sensor reading and returns a full structured result.
 *
 * @param {Object} inputs
 * @param {number} inputs.rockDisplacement - mm
 * @param {number} inputs.groundVibration - mm/s
 * @param {number} inputs.rainfallLevel - mm
 * @param {number} inputs.slopeAngle - degrees
 * @param {number} inputs.temperature - Celsius
 * @returns {Object} prediction result
 */
function runPrediction(inputs) {
  const factors = ["rockDisplacement", "groundVibration", "rainfallLevel", "slopeAngle", "temperature"];

  const normalized = {};
  const weightedContribution = {};
  let riskScore = 0;

  for (const factor of factors) {
    const norm = normalizeFactor(inputs[factor], THRESHOLDS[factor]);
    normalized[factor] = norm;
    const contribution = norm * WEIGHTS[factor] * 100;
    weightedContribution[factor] = Math.round(contribution * 100) / 100;
    riskScore += contribution;
  }

  riskScore = Math.min(100, Math.round(riskScore * 100) / 100);
  const riskLevel = classifyRisk(riskScore);
  const confidence = calculateConfidence(riskScore);

  return {
    riskScore,
    riskLevel,
    confidence,
    contributingFactors: {
      displacement: weightedContribution.rockDisplacement,
      vibration: weightedContribution.groundVibration,
      rainfall: weightedContribution.rainfallLevel,
      slopeAngle: weightedContribution.slopeAngle,
      temperature: weightedContribution.temperature,
    },
    modelVersion: "rule-based-v1.0",
    shouldAlert: riskLevel === "High" || riskLevel === "Critical",
  };
}

module.exports = {
  runPrediction,
  normalizeFactor,
  classifyRisk,
  calculateConfidence,
  THRESHOLDS,
  WEIGHTS,
};