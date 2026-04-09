const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const axios = require('axios');
const Hazard = require('../models/Hazard');

const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');

// ensure upload dir exists
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.round(Math.random()*1e6)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// helper: fetch weather snapshot (OpenWeather)
async function fetchWeatherSnapshot(lat, lon) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) return null;
  try {
    const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { lat, lon, appid: key, units: 'metric' },
      timeout: 8000
    });
    // keep only needed fields to save space
    const w = res.data;
    return {
      dt: w.dt,
      name: w.name,
      main: w.main,
      weather: w.weather,
      wind: w.wind,
      sys: w.sys
    };
  } catch (err) {
    console.warn('Weather fetch failed', err.message || err);
    return null;
  }
}

// GET all hazards
module.exports = (io) => {
  router.get('/', async (req, res) => {
    try {
      const hazards = await Hazard.find().sort({ createdAt: -1 }).lean();
      res.json(hazards);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create hazard (multipart/form-data) with optional files
  // Fields expected:
  // - reporterName, name, description, hazardType, level, additionalDetails
  // - lat, lng (numbers)
  // - parameters (stringified JSON) OR parameters.<paramName> form fields
  router.post('/', upload.array('media', 6), async (req, res) => {
    try {
      // extract fields
      const {
        reporterName, name, description, hazardType = 'Other',
        level = 'Low', additionalDetails
      } = req.body;

      const lat = parseFloat(req.body.lat);
      const lng = parseFloat(req.body.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return res.status(400).json({ error: 'lat and lng are required and must be numbers' });
      }

      // parse parameters: prefer a single JSON 'parameters' field; fallback to any parameters.* fields
      let parameters = {};
      if (req.body.parameters) {
        try { parameters = JSON.parse(req.body.parameters); } catch (e) {
          // if not JSON, treat as a simple string under default key
          parameters = { note: req.body.parameters };
        }
      } else {
        // collect fields starting with "parameters."
        Object.keys(req.body).forEach(k => {
          if (k.startsWith('parameters.')) {
            const pName = k.replace(/^parameters\./, '');
            parameters[pName] = req.body[k];
          }
        });
      }

      // process uploaded files
      const media = (req.files || []).map(f => ({
        filename: f.filename,
        url: `/uploads/${f.filename}`,
        mimetype: f.mimetype,
        size: f.size
      }));

      // fetch weather snapshot for the report location
      const weatherSnapshot = await fetchWeatherSnapshot(lat, lng);

      const hazard = new Hazard({
        reporterName, name, description,
        hazardType, level, parameters,
        additionalDetails,
        media,
        location: { type: 'Point', coordinates: [lng, lat] },
        weatherSnapshot
      });

      const saved = await hazard.save();

      // broadcast via socket.io
      if (io) io.emit('newHazard', saved);

      res.status(201).json(saved);
    } catch (err) {
      console.error('Create hazard failed', err);
      res.status(500).json({ error: err.message || 'Server error' });
    }
  });

  return router;
};
