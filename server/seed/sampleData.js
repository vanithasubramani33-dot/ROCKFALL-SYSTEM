// seed/sampleData.js
// -----------------------------------------------------------------------
// Populates the database with a realistic sample dataset:
//   - 1 default admin account + 2 demo user accounts
//   - 6 sensors spread across different mine zones
//   - 14 days of synthetic historical monitoring data per sensor
//   - AI predictions run against that data (using the real prediction
//     service, not faked output) — so High/Critical alerts are
//     generated exactly as they would be in production
//
// Run with:  npm run seed   (from inside /server)
// WARNING: this clears existing data in the relevant collections first.
// -----------------------------------------------------------------------

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Sensor = require("../models/Sensor");
const MonitoringData = require("../models/MonitoringData");
const Prediction = require("../models/Prediction");
const Alert = require("../models/Alert");
const SystemLog = require("../models/SystemLog");

const { runPrediction } = require("../services/predictionService");

const ZONES = [
  { sensorId: "SNS-001", name: "North Wall Bench 4 Sensor", zone: "Bench 4 - North Wall", lat: 23.3441, lng: 85.3096 },
  { sensorId: "SNS-002", name: "South Slope Bench 2 Sensor", zone: "Bench 2 - South Slope", lat: 23.343, lng: 85.311 },
  { sensorId: "SNS-003", name: "East Pit Wall Sensor", zone: "Bench 6 - East Pit Wall", lat: 23.3455, lng: 85.3088 },
  { sensorId: "SNS-004", name: "West Ramp Sensor", zone: "Haul Ramp - West Access", lat: 23.342, lng: 85.3075 },
  { sensorId: "SNS-005", name: "Central Pit Floor Sensor", zone: "Pit Floor - Central Zone", lat: 23.3438, lng: 85.31 },
  { sensorId: "SNS-006", name: "Northeast Highwall Sensor", zone: "Bench 8 - Northeast Highwall", lat: 23.3462, lng: 85.3105 },
];

// Generates a pseudo-random reading, occasionally biased toward higher
// risk for some sensors so the demo dataset includes Medium/High/Critical
// examples rather than only "Low" risk noise.
function generateReading(dayIndex, riskBias) {
  const rand = (min, max) => Math.round((min + Math.random() * (max - min)) * 100) / 100;

  // riskBias: 0 = mostly safe, 1 = mostly elevated risk
  const bias = riskBias;
  return {
    rockDisplacement: rand(0.5 + bias * 15, 6 + bias * 25),
    groundVibration: rand(0.2 + bias * 4, 2.5 + bias * 8),
    rainfallLevel: rand(0 + bias * 20, 8 + bias * 60),
    slopeAngle: rand(28 + bias * 10, 38 + bias * 18),
    temperature: rand(20 + bias * 8, 32 + bias * 12),
  };
}

async function seed() {
  await connectDB();
  console.log("🌱 Starting database seed...");

  // -------------------------------------------------------------------
  // Clear existing demo data
  // -------------------------------------------------------------------
  await Promise.all([
    User.deleteMany({}),
    Sensor.deleteMany({}),
    MonitoringData.deleteMany({}),
    Prediction.deleteMany({}),
    Alert.deleteMany({}),
    SystemLog.deleteMany({}),
  ]);
  console.log("🧹 Cleared existing collections");

  // -------------------------------------------------------------------
  // Users
  // -------------------------------------------------------------------
  const admin = await User.create({
    name: "System Administrator",
    email: process.env.DEFAULT_ADMIN_EMAIL || "admin@rockfall.com",
    password: process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123",
    role: "admin",
    designation: "Mine Safety Director",
  });

  const demoUser1 = await User.create({
    name: "Ravi Shankar",
    email: "ravi.shankar@rockfall.com",
    password: "User@123",
    role: "user",
    designation: "Site Safety Engineer",
  });

  const demoUser2 = await User.create({
    name: "Priya Menon",
    email: "priya.menon@rockfall.com",
    password: "User@123",
    role: "user",
    designation: "Geotechnical Analyst",
  });

  console.log(`👤 Created ${3} users (admin: ${admin.email} / password: ${process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123"})`);

  // -------------------------------------------------------------------
  // Sensors — assign a risk bias per sensor so the dataset has variety
  // -------------------------------------------------------------------
  const riskBiases = [0.05, 0.15, 0.6, 0.1, 0.3, 0.85]; // SNS-003 and SNS-006 run hot
  const sensors = [];
  for (let i = 0; i < ZONES.length; i++) {
    const z = ZONES[i];
    const sensor = await Sensor.create({
      sensorId: z.sensorId,
      name: z.name,
      type: "multi-parameter",
      location: { zone: z.zone, latitude: z.lat, longitude: z.lng, depth: 0 },
      status: "online",
    });
    sensors.push({ doc: sensor, bias: riskBiases[i] });
  }
  console.log(`📡 Created ${sensors.length} sensors`);

  // -------------------------------------------------------------------
  // 14 days of historical monitoring data + AI predictions per sensor
  // -------------------------------------------------------------------
  const DAYS = 14;
  const READINGS_PER_DAY = 4; // every 6 hours
  let totalReadings = 0;
  let totalPredictions = 0;
  let totalAlerts = 0;

  for (const { doc: sensor, bias } of sensors) {
    for (let day = DAYS; day >= 0; day--) {
      for (let r = 0; r < READINGS_PER_DAY; r++) {
        const reading = generateReading(day, bias);
        const recordedAt = new Date(Date.now() - day * 24 * 60 * 60 * 1000 - r * 6 * 60 * 60 * 1000);

        await MonitoringData.create({
          sensor: sensor._id,
          sensorId: sensor.sensorId,
          ...reading,
          recordedAt,
        });
        totalReadings++;

        // Run the real AI prediction service against this historical reading
        const result = runPrediction(reading);
        const prediction = await Prediction.create({
          sensor: sensor._id,
          sensorId: sensor.sensorId,
          inputs: reading,
          riskScore: result.riskScore,
          riskLevel: result.riskLevel,
          confidence: result.confidence,
          contributingFactors: result.contributingFactors,
          modelVersion: result.modelVersion,
          triggeredAlert: result.shouldAlert,
          createdAt: recordedAt,
        });
        totalPredictions++;

        if (result.shouldAlert) {
          await Alert.create({
            prediction: prediction._id,
            sensor: sensor._id,
            sensorId: sensor.sensorId,
            zone: sensor.location.zone,
            riskLevel: result.riskLevel,
            message: `${result.riskLevel} rockfall risk detected at ${sensor.location.zone}. Composite risk score: ${result.riskScore}/100.`,
            status: day > 2 ? "resolved" : day > 0 ? "acknowledged" : "active",
            acknowledgedBy: day > 2 ? demoUser1._id : undefined,
            createdAt: recordedAt,
          });
          totalAlerts++;
        }
      }
    }

    // Set the sensor's lastReading to its most recent generated value
    const lastRecord = await MonitoringData.findOne({ sensorId: sensor.sensorId }).sort({ recordedAt: -1 });
    if (lastRecord) {
      sensor.lastReading = {
        rockDisplacement: lastRecord.rockDisplacement,
        groundVibration: lastRecord.groundVibration,
        rainfallLevel: lastRecord.rainfallLevel,
        slopeAngle: lastRecord.slopeAngle,
        temperature: lastRecord.temperature,
        recordedAt: lastRecord.recordedAt,
      };
      await sensor.save();
    }
  }

  console.log(`📊 Generated ${totalReadings} historical readings`);
  console.log(`🤖 Generated ${totalPredictions} AI predictions`);
  console.log(`🚨 Generated ${totalAlerts} alerts (High/Critical risk events)`);

  await SystemLog.create({
    action: "DATABASE_SEEDED",
    level: "info",
    message: "Sample dataset seeded successfully",
    metadata: { totalReadings, totalPredictions, totalAlerts },
  });

  console.log("✅ Seed complete!");
  console.log("\n--- Demo Credentials ---");
  console.log(`Admin: ${admin.email} / ${process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123"}`);
  console.log(`User:  ${demoUser1.email} / User@123`);
  console.log(`User:  ${demoUser2.email} / User@123`);

  mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});