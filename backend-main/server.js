require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const path = require('path');

const createHazardRouter = require('./routes/hazards');
const incoisRouterFactory = require('./routes/incois'); // ensure this file exists

const app = express();
const server = http.createServer(app);
app.use(cors());
const io = socketIo(server, {
  cors: { origin: '*' }
});

app.use(express.json());

// serve uploaded media statically
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI missing in .env');
  process.exit(1);
}
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB connected');
}).catch(err => {
  console.error('Mongo connect error', err);
  process.exit(1);
});

// Routes
app.use('/api/hazards', createHazardRouter(io));
app.use('/api/incois', incoisRouterFactory(io));

// Weather proxy endpoint: GET /api/weather?lat=..&lon=..
app.get('/api/weather', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lon = parseFloat(req.query.lon);
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) return res.status(500).json({ error: 'OPENWEATHER_API_KEY not set on server' });
  if (Number.isNaN(lat) || Number.isNaN(lon)) return res.status(400).json({ error: 'lat and lon are required' });
  try {
    const axios = require('axios');
    const r = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { lat, lon, appid: key, units: 'metric' },
      timeout: 8000
    });
    return res.json(r.data);
  } catch (err) {
    console.warn('Weather proxy failed', err.message || err);
    return res.status(502).json({ error: 'Failed to fetch weather' });
  }
});

// Socket.IO: send incois cached geojson if available on connect
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  if (io.incoisGeojson) {
    socket.emit('incoisUpdate', io.incoisGeojson);
  }
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
