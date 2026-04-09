# 🌊 CoastalEye — Ocean Hazard Monitoring System

A full-stack, real-time ocean hazard monitoring platform that combines citizen-reported hazards with official INCOIS (Indian National Centre for Ocean Information Services) coastal alerts on an interactive map.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Frontend Pages & Components](#frontend-pages--components)
- [Real-Time Events (Socket.IO)](#real-time-events-socketio)
- [INCOIS Integration](#incois-integration)
- [Hazard Types & Parameters](#hazard-types--parameters)
- [Deployment](#deployment)

---

## Overview

CoastalEye is a community-driven coastal safety platform built for India's coastline. It allows citizens to report ocean hazards (tsunamis, storm surges, high waves, rip currents, etc.) in real time, while simultaneously displaying official district-level alerts sourced from INCOIS. All data is visualised on an interactive Leaflet map with colour-coded severity indicators.

---

## Features

- **Interactive Map Dashboard** — Leaflet-based map centred on India, showing both user-submitted hazard markers and INCOIS district polygon overlays.
- **Citizen Hazard Reporting** — Structured, type-specific reporting forms with GPS location capture, media uploads (photos/videos), and dynamic parameter dropdowns.
- **INCOIS Official Alerts** — Automatic polling of INCOIS HWA (High Wave Alert), SSA (Storm Surge Alert), and Currents data, merged with district boundary polygons and displayed as colour-coded regions.
- **Real-Time Updates** — Socket.IO pushes new hazard reports and INCOIS data refreshes to all connected clients instantly.
- **Live Weather Widget** — Navbar displays current temperature, wind speed, and weather description for the user's location via OpenWeatherMap.
- **Dashboard Sidebar** — Lists all user reports with expandable detail cards (parameters, coordinates, timestamp). Clicking a report pans the map to that location.
- **Reporting Guidelines Page** — Educates users on responsible reporting with clear do/don't rules.
- **Media Uploads** — Up to 6 files per report stored on the server and served as static assets.
- **Weather Snapshot** — Each hazard report automatically captures a weather snapshot at the reported coordinates at submission time.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                     │
│  MapView │ DashboardSidebar │ ReportPage │ Guidelines   │
└────────────────────┬────────────────────────────────────┘
                     │  HTTP (Axios) + WebSocket (Socket.IO)
┌────────────────────▼────────────────────────────────────┐
│               Express.js Backend (Node.js)              │
│  /api/hazards  │  /api/incois/alerts  │  /api/weather   │
└──────┬─────────────────────┬──────────────────┬─────────┘
       │                     │                  │
  MongoDB (Mongoose)   INCOIS APIs        OpenWeatherMap API
  (Hazard documents)   (HWA/SSA/Currents) (Weather proxy)
```

---

## Project Structure

```
coastal_eye/
├── backend-main/                  # Node.js / Express API server
│   ├── models/
│   │   └── Hazard.js              # Mongoose schema for hazard reports
│   ├── routes/
│   │   ├── hazards.js             # CRUD + file upload for hazard reports
│   │   └── incois.js              # INCOIS data fetcher, merger & poller
│   ├── uploads/                   # Uploaded media files (auto-created)
│   ├── server.js                  # App entry point, Socket.IO, MongoDB connect
│   └── package.json
│
└── OceanHazardMonitoringSystem-main/   # React + Vite frontend
    ├── src/
    │   ├── components/
    │   │   ├── MapView.jsx             # Leaflet map with hazard markers & GeoJSON layer
    │   │   ├── DashboardSidebar.jsx    # Stats bar + expandable alert list
    │   │   ├── Navbar.jsx              # Top nav with weather widget & links
    │   │   ├── HazardForm.jsx          # Simple hazard form (legacy/alternate)
    │   │   ├── HWAAlertsLayer.jsx      # Standalone INCOIS GeoJSON layer component
    │   │   └── ReportHazardModal.jsx   # Hazard-type selection modal
    │   ├── pages/
    │   │   ├── ReportPage.jsx          # Full report form with map location picker
    │   │   └── Guidelines.jsx          # Reporting rules & guidelines page
    │   ├── App.jsx                     # Root component, routing, socket listeners
    │   ├── main.jsx                    # React DOM entry point
    │   ├── styles.css                  # Global styles
    │   └── Guidelines.css             # Guidelines page styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Tech Stack

### Backend
| Package | Version | Purpose |
|---|---|---|
| Node.js | ≥18 | Runtime |
| Express | ^4.18 | HTTP server & routing |
| Mongoose | ^7.0 | MongoDB ODM |
| Socket.IO | ^4.7 | Real-time WebSocket events |
| Multer | ^2.0 | Multipart file uploads |
| Axios | ^1.4 | HTTP client for INCOIS & OpenWeather |
| dotenv | ^16.0 | Environment variable loading |
| nodemon | ^2.0 | Dev auto-restart |

### Frontend
| Package | Version | Purpose |
|---|---|---|
| React | ^18.2 | UI framework |
| Vite | ^5.0 | Build tool & dev server |
| React Router DOM | ^7.9 | Client-side routing |
| React Leaflet / Leaflet | ^4.2 / ^1.9 | Interactive maps |
| Socket.IO Client | ^4.7 | Real-time event subscription |
| Axios | ^1.4 | HTTP requests to backend |
| React Toastify | ^11.0 | Toast notifications |
| Framer Motion | ^12.0 | Animations |
| Lucide React | ^0.544 | Icon library |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- A running MongoDB instance (local or Atlas)
- OpenWeatherMap API key (free tier works)

---

### Backend Setup

```bash
cd backend-main
npm install
```

Create a `.env` file (see [Environment Variables](#environment-variables)), then:

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

The server starts on **port 4000** by default.

---

### Frontend Setup

```bash
cd OceanHazardMonitoringSystem-main
npm install
```

Create a `.env` file:

```env
VITE_API_BASE=http://localhost:4000
```

Then:

```bash
# Development
npm run dev        # Starts on http://localhost:5173

# Production build
npm run build      # Output in dist/
npm run preview    # Preview the production build
```

---

## Environment Variables

### Backend (`backend-main/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGO_URI` | ✅ | — | MongoDB connection string |
| `OPENWEATHER_API_KEY` | ✅ | — | OpenWeatherMap API key |
| `PORT` | ❌ | `4000` | HTTP server port |
| `UPLOAD_DIR` | ❌ | `./uploads` | Directory for uploaded media files |
| `INCOIS_POLL_MS` | ❌ | `300000` (5 min) | INCOIS polling interval in milliseconds |

### Frontend (`OceanHazardMonitoringSystem-main/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE` | ❌ | `https://backend-rcpj.onrender.com` | Backend base URL |

---

## API Reference

### Hazards

#### `GET /api/hazards`
Returns all hazard reports sorted by newest first.

**Response:** `200 OK` — Array of Hazard documents.

---

#### `POST /api/hazards`
Creates a new hazard report. Accepts `multipart/form-data`.

**Form Fields:**

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | ✅ | Report title |
| `lat` | number | ✅ | Latitude |
| `lng` | number | ✅ | Longitude |
| `hazardType` | string | ❌ | One of: `Tsunami`, `Storm Surge`, `Swell Surge`, `High Waves`, `Strong Currents`, `Other` |
| `level` | string | ❌ | One of: `Low`, `Medium`, `High`, `Critical` |
| `reporterName` | string | ❌ | Reporter's name |
| `description` | string | ❌ | Free-text description |
| `parameters` | JSON string | ❌ | Stringified object of hazard-specific parameters |
| `additionalDetails` | string | ❌ | Extra free-text notes |
| `media` | file(s) | ❌ | Up to 6 image/video files |

**Response:** `201 Created` — Saved Hazard document. Also emits `newHazard` via Socket.IO.

---

### INCOIS

#### `GET /api/incois/alerts`
Returns the latest cached INCOIS GeoJSON merged with district polygons.

**Response:**
```json
{
  "fetchedAt": "2025-01-01T00:00:00.000Z",
  "geojson": {
    "type": "FeatureCollection",
    "features": [ ... ]
  }
}
```

Each feature's `properties` includes:

| Property | Source |
|---|---|
| `incoisAlert` | HWA / SSA alert level |
| `incoisMessage` | HWA / SSA alert message |
| `incoisColor` | `red` / `orange` / `yellow` |
| `incoisIssueDate` | Issue date of the HWA/SSA alert |
| `incoisSource` | `HWA` or `SSA` |
| `incoisCurrentsAlert` | Currents alert level |
| `incoisCurrentsMessage` | Currents alert message |
| `incoisCurrentsColor` | `red` / `orange` / `yellow` |
| `incoisCurrentsIssueDate` | Issue date of the Currents alert |

---

### Weather Proxy

#### `GET /api/weather?lat={lat}&lon={lon}`
Proxies a request to OpenWeatherMap and returns current weather for the given coordinates. Prevents exposing the API key to the browser.

**Response:** OpenWeatherMap `weather` endpoint JSON (metric units).

---

### Static Media

#### `GET /uploads/{filename}`
Serves uploaded media files directly.

---

## Data Models

### Hazard (`models/Hazard.js`)

```js
{
  reporterName:     String,
  name:             String,          // required
  description:      String,
  hazardType:       String,          // enum: Tsunami | Storm Surge | Swell Surge | High Waves | Strong Currents | Other
  level:            String,          // enum: Low | Medium | High | Critical
  parameters:       Mixed,           // { paramKey: "selected option", ... }
  additionalDetails: String,
  media: [{
    filename: String,
    url:      String,                // e.g. /uploads/filename.jpg
    mimetype: String,
    size:     Number
  }],
  location: {
    type:        "Point",
    coordinates: [Number]            // [longitude, latitude]
  },
  weatherSnapshot:  Mixed,           // Snapshot of OpenWeatherMap response at report time
  createdAt:        Date
}
```

A `2dsphere` index is applied to `location` for geospatial queries.

---

## Frontend Pages & Components

### Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Main view with map, sidebar, and navbar |
| Report Page | `/report/:hazardType` | Full structured report form for a specific hazard type |
| Guidelines | `/about` | Reporting rules and responsible use guidelines |

### Components

| Component | Description |
|---|---|
| `App.jsx` | Root component. Manages global state (hazards, INCOIS data, weather), Socket.IO listeners, and routing. |
| `Navbar.jsx` | Top navigation bar with logo, live weather widget (temperature, wind speed), and nav links. |
| `MapView.jsx` | Leaflet map rendering hazard `CircleMarker`s (colour-coded by severity) and INCOIS district `GeoJSON` polygons. Includes a map legend. Responds to `center`/`zoom` prop changes to pan/zoom programmatically. |
| `DashboardSidebar.jsx` | Left sidebar showing total report count, INCOIS alert count, and a scrollable list of user reports. Clicking a report expands its details and pans the map to it. |
| `ReportHazardModal.jsx` | Modal overlay for selecting a hazard type before navigating to the full report form. |
| `ReportPage.jsx` | Full-page report form. Includes reporter name, title, dynamic hazard-specific parameter dropdowns, media upload, additional details textarea, and an embedded Leaflet map for clicking to set location. |
| `HazardForm.jsx` | Simpler, self-contained hazard form component (name, description, level, GPS location). Used as an alternative/legacy entry point. |
| `HWAAlertsLayer.jsx` | Standalone Leaflet GeoJSON layer component for INCOIS HWA alerts (alternative implementation). |
| `Guidelines.jsx` | Static page listing what to submit, what not to submit, and consequences of rule violations. |

---

## Real-Time Events (Socket.IO)

| Event | Direction | Payload | Description |
|---|---|---|---|
| `newHazard` | Server → Client | Hazard document | Emitted when a new hazard report is saved. Frontend prepends it to the list and shows a toast. |
| `incoisUpdate` | Server → Client | GeoJSON FeatureCollection | Emitted after each INCOIS poll cycle. Frontend updates the map layer and shows a toast. |
| `connection` | Client → Server | — | On connect, the server immediately sends the last cached INCOIS GeoJSON if available. |

---

## INCOIS Integration

The backend polls three INCOIS endpoints every 5 minutes (configurable via `INCOIS_POLL_MS`):

| Endpoint | Data |
|---|---|
| `sarat.incois.gov.in/.../hwassalatestdata` | High Wave Alert (HWA) and Storm Surge Alert (SSA) by district |
| `samudra.incois.gov.in/.../districtpolygons` | GeoJSON district boundary polygons for India's coastline |
| `samudra.incois.gov.in/.../currentslatestdata` | Strong Currents alerts by district |

The merge logic:
1. Parses `HWAJson`, `SSAJson`, and `CurrentsJson` arrays (which may be double-serialised JSON strings).
2. Builds district-keyed lookup tables, resolving conflicts by choosing the most recent `IssueDate`.
3. Merges alert properties onto each polygon feature by normalised district name matching.
4. If polygon data is unavailable, returns a geometry-less FeatureCollection of alert properties.
5. Caches the result in memory and on the `io` object for immediate delivery to new socket connections.

---

## Hazard Types & Parameters

Each hazard type has a set of structured observation parameters presented as dropdowns on the report form:

| Hazard Type | Parameters |
|---|---|
| **Tsunami** | Initial Warning Sign, Water Appearance, Estimated Water Level, Current Status |
| **Storm Surge** | Prevailing Weather, Nature of Water Rise, Inland Extent of Flooding |
| **Swell Surge** | Weather During Event, Wave Behaviour, Impact |
| **High Waves** | Wave Condition, Estimated Wave Height, Impact on Shore |
| **Strong Currents** | Type of Observation, Visible Signs, Perceived Strength |
| **Other** | Observed Phenomenon, Suspected Source, Impact Observed, Area Affected, Urgency, Evidence Available, Recommended Action |

---

## Deployment

The frontend is pre-configured to connect to a hosted backend at `https://backend-rcpj.onrender.com`. Override this with the `VITE_API_BASE` environment variable for your own deployment.

### Recommended Stack
- **Backend:** Render, Railway, or any Node.js-compatible host
- **Database:** MongoDB Atlas (free tier sufficient for development)
- **Frontend:** Vercel, Netlify, or Render static site

### Production Checklist
- [ ] Set `MONGO_URI` to a production MongoDB Atlas connection string
- [ ] Set `OPENWEATHER_API_KEY` to a valid API key
- [ ] Set `VITE_API_BASE` to your deployed backend URL
- [ ] Ensure `UPLOAD_DIR` points to a persistent volume (not ephemeral storage)
- [ ] Configure CORS on the backend if the frontend domain differs from the default wildcard `*`
