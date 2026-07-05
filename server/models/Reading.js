const mongoose = require('mongoose');

const readingSchema = new mongoose.Schema(
  {
    sensor: { type: mongoose.Schema.Types.ObjectId, ref: 'Sensor', required: true },
    sensorId: { type: String, required: true },
    timestamp: { type: Date, default: Date.now, index: true },
    vibration: { type: Number, default: null },       // m/s²
    rainfall: { type: Number, default: null },         // mm/hr
    soilMoisture: { type: Number, default: null },     // %
    displacement: { type: Number, default: null },     // mm
    temperature: { type: Number, default: null },      // °C
    rawData: { type: mongoose.Schema.Types.Mixed },
    quality: { type: String, enum: ['good', 'fair', 'poor'], default: 'good' },
  },
  { timestamps: true }
);

readingSchema.index({ sensor: 1, timestamp: -1 });
readingSchema.index({ sensorId: 1, timestamp: -1 });

module.exports = mongoose.model('Reading', readingSchema);
