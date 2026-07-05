// services/alertService.js
// -----------------------------------------------------------------------
// Bridges the prediction engine and the Alert collection. Whenever a
// prediction's risk level is High or Critical, this creates an Alert
// document and (optionally) fires an email notification.
// -----------------------------------------------------------------------

const Alert = require("../models/Alert");
const { sendAlertEmail } = require("./emailService");
const { logEvent } = require("../utils/logger");

async function generateAlertFromPrediction(prediction, sensor) {
  const message =
    prediction.riskLevel === "Critical"
      ? `Critical rockfall risk detected at ${sensor.location.zone}. Immediate evacuation and inspection recommended. Composite risk score: ${prediction.riskScore}/100.`
      : `High rockfall risk detected at ${sensor.location.zone}. Increased monitoring and on-site inspection recommended. Composite risk score: ${prediction.riskScore}/100.`;

  const alert = await Alert.create({
    prediction: prediction._id,
    sensor: sensor._id,
    sensorId: sensor.sensorId,
    zone: sensor.location.zone,
    riskLevel: prediction.riskLevel,
    message,
  });

  const emailResult = await sendAlertEmail({
    riskLevel: prediction.riskLevel,
    zone: sensor.location.zone,
    sensorId: sensor.sensorId,
    message,
    riskScore: prediction.riskScore,
  });

  if (emailResult.sent) {
    alert.emailSent = true;
    await alert.save();
  }

  await logEvent({
    action: "ALERT_GENERATED",
    level: prediction.riskLevel === "Critical" ? "critical" : "warning",
    message,
    metadata: { sensorId: sensor.sensorId, riskScore: prediction.riskScore },
  });

  return alert;
}

module.exports = { generateAlertFromPrediction };