const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
  filename: String,
  url: String,
  mimetype: String,
  size: Number
}, { _id: false });

const HazardSchema = new mongoose.Schema({
  reporterName: { type: String },
  name: { type: String, required: true },
  description: { type: String },
  hazardType: {
    type: String,
    enum: ['Tsunami','Storm Surge','Swell Surge','High Waves','Strong Currents','Other'],
    default: 'Other'
  },
  level: { type: String, enum: ['Low','Medium','High','Critical'], default: 'Low' },
  parameters: { type: mongoose.Schema.Types.Mixed }, // object: { parameterName: value, ... }
  additionalDetails: { type: String },
  media: [MediaSchema],
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  weatherSnapshot: { type: mongoose.Schema.Types.Mixed }, // store weather API response (small)
  createdAt: { type: Date, default: Date.now }
});

HazardSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Hazard', HazardSchema);
