const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    riskCategory: { type: String, enum: ['low', 'medium', 'high', 'extreme'], default: 'medium' },
    coordinates: [
      {
        lat: { type: Number },
        lng: { type: Number },
      },
    ],
    sensors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sensor' }],
    isActive: { type: Boolean, default: true },
    lastAssessment: { type: Date },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Zone', zoneSchema);
