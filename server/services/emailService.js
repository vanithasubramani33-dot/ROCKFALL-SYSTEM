// services/emailService.js
// -----------------------------------------------------------------------
// Sends email notifications when a Critical/High alert is generated.
// Controlled by EMAIL_ENABLED in .env — when false, the function safely
// no-ops (useful for local dev / academic demos without SMTP creds).
// -----------------------------------------------------------------------

const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return transporter;
}

/**
 * Sends an alert notification email. Fails silently (logs only) so that
 * email outages never block alert creation in the database.
 */
async function sendAlertEmail({ riskLevel, zone, sensorId, message, riskScore }) {
  if (process.env.EMAIL_ENABLED !== "true") {
    console.log("ℹ️  Email notifications disabled (EMAIL_ENABLED=false) — skipping send.");
    return { sent: false, reason: "disabled" };
  }

  try {
    const mailer = getTransporter();
    const subject = `🚨 ${riskLevel.toUpperCase()} ROCKFALL RISK ALERT — ${zone}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
        <h2 style="color:${riskLevel === "Critical" ? "#dc2626" : "#ea580c"};">
          ${riskLevel} Risk Detected
        </h2>
        <p><strong>Zone:</strong> ${zone}</p>
        <p><strong>Sensor:</strong> ${sensorId}</p>
        <p><strong>Composite Risk Score:</strong> ${riskScore}/100</p>
        <p><strong>Details:</strong> ${message}</p>
        <p style="margin-top:24px; color:#64748b; font-size:12px;">
          This is an automated message from the AI-Based Rockfall Prediction
          and Alert System. Please verify on-site conditions and follow mine
          safety protocol immediately.
        </p>
      </div>`;

    await mailer.sendMail({
      from: `"Rockfall Alert System" <${process.env.EMAIL_USER}>`,
      to: process.env.ALERT_RECEIVER_EMAIL,
      subject,
      html,
    });

    return { sent: true };
  } catch (error) {
    console.error("⚠️  Failed to send alert email:", error.message);
    return { sent: false, reason: error.message };
  }
}

module.exports = { sendAlertEmail };