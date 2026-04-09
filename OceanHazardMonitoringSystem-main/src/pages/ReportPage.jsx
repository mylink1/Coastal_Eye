// src/pages/ReportPage.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { toast } from "react-toastify";
import {
  ChevronLeft,
  Send,
  MapPin,
  UploadCloud,
  X,
  File,
  Image as ImageIcon,
  Mic,
} from "lucide-react";

// --- LEAFLET ICON FIX ---
// This ensures Leaflet icons work correctly with modern bundlers like Vite.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL(
    "leaflet/dist/images/marker-icon-2x.png",
    import.meta.url
  ).href,
  iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url).href,
  shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url)
    .href,
});

// --- NEW HAZARD DEFINITIONS ---
// This object now contains the detailed parameters and options you specified.
const HAZARD_DEFINITIONS = {
  Tsunami: [
    {
      key: "initialWarningSign",
      label: "Initial Warning Sign",
      options: [
        "Sudden and unusual withdrawal of the sea.",
        "Loud, train-like roar from the ocean.",
        "Ground shaking (earthquake) felt before the wave.",
        "Approaching wall of water was the first sign.",
        "Official warning or community alarm.",
      ],
    },
    {
      key: "waterAppearance",
      label: "Water Appearance",
      options: [
        "Like a very fast-rising tide.",
        "A single, large breaking wave.",
        "A series of large waves.",
        "A wall of churning, muddy water.",
        "Water is full of debris (trees, building parts).",
      ],
    },
    {
      key: "estimatedLevel",
      label: "Estimated Water Level / Wave Height",
      options: [
        "Reached the top of the beach.",
        "Flooded coastal roads.",
        "Reached the height of a person.",
        "Reached the height of a single-story building.",
        "Taller than a coconut tree.",
      ],
    },
    {
      key: "currentStatus",
      label: "Current Status",
      options: [
        "The first wave is currently flooding the area.",
        "Multiple waves are arriving.",
        "Water has pulled back after the first wave.",
        "Water has receded, leaving extensive flooding.",
      ],
    },
  ],
  "Storm Surge": [
    {
      key: "prevailingWeather",
      label: "Prevailing Weather",
      options: [
        "Extreme wind and heavy rain (cyclonic conditions).",
        "Strong winds but little rain.",
        "Heavy rain but moderate winds.",
        "The storm has passed, but water is high.",
      ],
    },
    {
      key: "natureOfRise",
      label: "Nature of Water Rise",
      options: [
        "A gradual but steady rise in sea level.",
        "A rapid rise in sea level.",
        "High water combined with large, wind-driven waves.",
        "The water level is no longer rising.",
      ],
    },
    {
      key: "inlandExtent",
      label: "Inland Extent of Flooding",
      options: [
        "Flooding is limited to the immediate coastline.",
        "Water has crossed coastal roads and barriers.",
        "Water is flooding homes and shops near the coast.",
        "Water has reached far inland (e.g., > 500 meters).",
      ],
    },
  ],
  "Swell Surge": [
    {
      key: "weatherDuring",
      label: "Weather During the Event",
      options: [
        "Calm, clear, and sunny.",
        "Lightly cloudy with no significant wind.",
        "No local storm or rain.",
        "I am not sure.",
      ],
    },
    {
      key: "waveBehaviour",
      label: "Wave Behaviour",
      options: [
        "Sudden and unexpected large waves.",
        "A series of large waves flooding the coast.",
        "The event was a single, sudden rush of water.",
        "Waves are continuing to arrive unexpectedly.",
      ],
    },
    {
      key: "impact",
      label: "Impact",
      options: [
        "Minor flooding on beaches and coastal roads.",
        "Water entered homes and shops near the coast.",
        "Caused damage to boats or coastal structures.",
        "Made the coastline temporarily inaccessible.",
      ],
    },
  ],
  "High Waves": [
    {
      key: "waveCondition",
      label: "Wave Condition",
      options: [
        "Waves are very tall but breaking normally.",
        "Waves are chaotic and moving in many directions.",
        "Waves are crashing over seawalls or breakwaters.",
        "The sea is covered in white foam/whitecaps.",
      ],
    },
    {
      key: "estimatedWaveHeight",
      label: "Estimated Wave Height",
      options: [
        "Taller than a person.",
        "As tall as a small fishing boat.",
        "As tall as a one-story house.",
        "Cannot estimate, but dangerously large.",
      ],
    },
    {
      key: "impactOnShore",
      label: "Impact on the Shore",
      options: [
        "Causing severe beach erosion.",
        "Throwing large rocks and debris ashore.",
        "Making fishing or any sea activity impossible.",
        "No significant damage, but the sea is rough.",
      ],
    },
  ],
  "Strong Currents": [
    {
      key: "typeOfObservation",
      label: "Type of Observation",
      options: [
        "From the shore, watching the water's movement.",
        "From a boat or while fishing.",
        "Experienced directly while in the water.",
        "Noticed near a river mouth or tidal inlet.",
      ],
    },
    {
      key: "visibleSigns",
      label: "Visible Signs of the Current",
      options: [
        "A clear channel of water flowing out to sea (Rip Current).",
        "Boats or buoys are straining against their anchors.",
        "Floating objects are moving very quickly.",
        "No visible sign, but the pull is very strong.",
      ],
    },
    {
      key: "perceivedStrength",
      label: "Perceived Strength",
      options: [
        "Noticeable pull, but manageable.",
        "Strong enough to make swimming difficult.",
        "Dangerously strong; impossible to swim against.",
        "Strong enough to be a hazard to small boats.",
      ],
    },
  ],
  Other: [
    {
      key: "observedPhenomenon",
      label: "Observed Phenomenon",
      options: [
        "Unusual color or sheen on the water (possible oil/algae)",
        "Strong chemical or fuel smell near shore",
        "Large numbers of dead or distressed marine life",
        "Floating containers or large debris field",
        "Volcanic ash, pumice, or mud entering the sea",
        "Unusual foam or persistent scum on the surface",
        "Unidentified loud noise or explosion offshore",
        "Other / I am not sure",
      ],
    },
    {
      key: "suspectedSource",
      label: "Suspected Source / Cause",
      options: [
        "Ship or fuel spill",
        "Algal bloom / red tide",
        "Industrial or sewage discharge",
        "Undersea landslide or sediment disturbance",
        "Volcanic activity or ashfall",
        "Maritime accident (e.g., sinking vessel)",
        "Human activity (construction, dredging)",
        "Unknown / Not sure",
      ],
    },
    {
      key: "impactObserved",
      label: "Impact Observed",
      options: [
        "Wildlife affected (dead/injured)",
        "Beaches contaminated or unusable",
        "Strong odors affecting nearby areas",
        "Navigation or fishing disrupted",
        "Localized shoreline contamination only",
        "No visible impact yet",
        "Other / Not sure",
      ],
    },
    {
      key: "areaExtent",
      label: "Area Affected",
      options: [
        "Limited to intertidal / immediate beach area",
        "Extends along several kilometres of coastline",
        "Harbours, marinas or infrastructure affected",
        "Offshore / open sea (not near shore)",
        "Widespread coastal impact",
        "Unknown",
      ],
    },
    {
      key: "urgency",
      label: "Urgency / Immediate Danger",
      options: [
        "Immediate danger — evacuate and seek help",
        "Hazardous — keep people away and notify authorities",
        "Caution — monitor and report to authorities",
        "No immediate danger but document and follow up",
        "Unsure",
      ],
    },
    {
      key: "evidenceAvailable",
      label: "Evidence Available",
      options: [
        "Photos or video available (can upload)",
        "Only witness description (no media)",
        "Local authority or media report exists",
        "No evidence available",
      ],
    },
    {
      key: "recommendedAction",
      label: "Recommended Action (if known)",
      options: [
        "Call emergency / maritime authorities immediately",
        "Notify local environmental or coastal agency",
        "Warn public and keep area clear",
        "Collect samples / measurements if safe to do so",
        "Monitor official channels and wait for instructions",
        "No action / Unsure",
      ],
    },
  ],
};

// Map component to select location
function LocationSelector({ value, onChange }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return value ? <Marker position={[value.lat, value.lng]} /> : null;
}

// Main Report Page Component
export default function ReportPage({ apiBase, onReportSaved }) {
  const navigate = useNavigate();
  const { hazardType: hazardTypeFromUrl } = useParams();
  // Sanitize the URL parameter to match the keys in HAZARD_DEFINITIONS
  const hazardType = hazardTypeFromUrl.replace(/-/g, " ");

  // Form state
  const [reporterName, setReporterName] = useState("");
  const [title, setTitle] = useState("");
  const [parameters, setParameters] = useState({});
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [files, setFiles] = useState([]); // For file uploads
  const [location, setLocation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Effect to initialize parameters when hazardType changes
  useEffect(() => {
    if (!HAZARD_DEFINITIONS[hazardType]) {
      toast.error("Invalid hazard type specified.");
      navigate("/");
      return;
    }
    const defs = HAZARD_DEFINITIONS[hazardType] || [];
    setParameters(defs.reduce((acc, d) => ({ ...acc, [d.key]: "" }), {}));
  }, [hazardType, navigate]);

  // Effect to get user's geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () =>
          toast.info(
            "Could not get your location. Please select it on the map."
          ),
        { timeout: 8000 }
      );
    }
  }, []);

  // Handlers for file input
  const onFileChange = (e) => setFiles(Array.from(e.target.files));
  const removeFile = (idx) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));

  // Form submission logic
  const submit = async (e) => {
    e.preventDefault();
    if (!title) return toast.error("Please enter a title for the report.");
    if (!location)
      return toast.error("Please select a location by clicking on the map.");
    if (Object.values(parameters).some((v) => v === ""))
      return toast.error("Please fill all hazard-specific details.");

    setSubmitting(true);
    try {
      const formData = new FormData();
      // Append all form fields
      formData.append("name", title);
      formData.append("reporterName", reporterName);
      formData.append("hazardType", hazardType);
      formData.append("lat", location.lat);
      formData.append("lng", location.lng);
      formData.append("parameters", JSON.stringify(parameters));
      formData.append("additionalDetails", additionalDetails); // New field

      // Append all files under the 'media' key
      files.forEach((file) => {
        formData.append("media", file);
      });

      const res = await axios.post(`${apiBase}/api/hazards`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onReportSaved(res.data);
    } catch (err) {
      toast.error(
        "Submit failed: " + (err?.response?.data?.error || err.message)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const defs = HAZARD_DEFINITIONS[hazardType] || [];

  return (
    <div className="report-page-full">
      <header className="report-header">
        <Link to="/" className="back-link">
          <ChevronLeft size={20} /> Back to Dashboard
        </Link>
      </header>
      <div className="report-content">
        <div className="report-form-container">
          <h2>Report a Hazard</h2>
          <p className="hazard-subtitle">
            You are reporting: <strong>{hazardType}</strong>
          </p>
          <form onSubmit={submit}>
            {/* --- Basic Information --- */}
            <div className="form-grid">
              <div className="form-group">
                <label>Your Name (Optional)</label>
                <input
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="e.g., Ramesh Kumar"
                />
              </div>
              <div className="form-group">
                <label>Report Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g., High Waves at Marina Beach"
                />
              </div>
            </div>

            {/* --- Dynamic Hazard Parameters --- */}
            {defs.length > 0 && (
              <div className="hazard-params-section">
                {defs.map((d) => (
                  <div className="form-group" key={d.key}>
                    <label>{d.label}</label>
                    <select
                      value={parameters[d.key] || ""}
                      onChange={(e) =>
                        setParameters((p) => ({
                          ...p,
                          [d.key]: e.target.value,
                        }))
                      }
                      required
                    >
                      <option value="" disabled>
                        — Select an observation —
                      </option>
                      {d.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* --- Final Section (All Hazards) --- */}
            <div
              className="form-group full-width"
              style={{ marginTop: "1.5rem" }}
            >
              <label>Upload Photo/Video</label>
              <div className="file-upload-area">
                <UploadCloud size={32} color="var(--text-light)" />
                <p>Drag & drop files here, or click to browse</p>
                <input
                  type="file"
                  multiple
                  onChange={onFileChange}
                  title="File Upload"
                />
              </div>
              {files.length > 0 && (
                <div className="file-list">
                  {files.map((file, i) => (
                    <div key={i} className="file-item">
                      {file.type.startsWith("image/") ? (
                        <ImageIcon size={20} />
                      ) : (
                        <File size={20} />
                      )}
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                      <button type="button" onClick={() => removeFile(i)}>
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              className="form-group full-width"
              style={{ marginTop: "1rem" }}
            >
              <label>Is there anything else you want to describe?</label>
              <div className="textareaLabel">
                <textarea
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  rows={4}
                  placeholder="Add any other relevant details here..."
                />
                <button className="mic-button">
                  <Mic className="micIcon" />
                </button>
              </div>
            </div>

            {/* --- Form Actions --- */}
            <div className="report-actions">
              <button
                type="submit"
                className="submit-btn"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Report"}{" "}
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
        {/* --- Map Location Picker --- */}
        <div className="report-map-container">
          <div className="report-map">
            <MapContainer
              center={[location?.lat || 20.5937, location?.lng || 78.9629]}
              zoom={location ? 12 : 5}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              <LocationSelector onChange={setLocation} value={location} />
            </MapContainer>
          </div>
          <div
            style={{
              backgroundColor: "var(--bg-secondary)",
              padding: "1rem",
              borderRadius: "0.75rem",
              boxShadow: "var(--shadow-md)",
              textAlign: "center",
            }}
          >
            <MapPin
              size={20}
              style={{
                display: "inline-block",
                marginRight: "0.5rem",
                color: "var(--text-secondary)",
              }}
            />
            <span style={{ fontWeight: 600 }}>Selected Location: </span>
            {location
              ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
              : "Click on the map to set location"}
          </div>
        </div>
      </div>
    </div>
  );
}
