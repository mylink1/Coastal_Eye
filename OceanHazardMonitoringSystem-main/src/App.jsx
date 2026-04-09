import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, NavLink } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import io from "socket.io-client";
import axios from "axios";
import MapView from "./components/MapView";
import ReportPage from "./pages/ReportPage";
import DashboardSidebar from "./components/DashboardSidebar";
import ReportHazardModal from "./components/ReportHazardModal";
import Navbar from "./components/Navbar";
import Guidelines from "./pages/Guidelines";
const API_BASE = import.meta.env.VITE_API_BASE || "https://backend-rcpj.onrender.com";

const socket = io(API_BASE);

// The main dashboard view with the corrected top-down layout

const DashboardLayout = ({
  weather,
  hazards,
  incoisGeojson,
  onReportClick,
}) => {
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);

  const [mapZoom, setMapZoom] = useState(5);

  const handleAlertClick = (alert) => {
    if (alert.location && alert.location.coordinates) {
      const [lng, lat] = alert.location.coordinates;

      setMapCenter([lat, lng]);

      setMapZoom(13);
    }
  };

  return (
    <div className="app-container">
      <Navbar weather={weather} />

      <div className="content-area">
        <DashboardSidebar
          stats={{
            reports: hazards.length,
            incois: incoisGeojson?.features?.length || 0,
          }}
          alerts={hazards}
          onAlertClick={handleAlertClick}
          onReportClick={onReportClick}
        />

        <main className="main-content">
          <MapView
            hazards={hazards}
            incoisGeojson={incoisGeojson}
            center={mapCenter}
            zoom={mapZoom}
          />
        </main>
      </div>
    </div>
  );
};

export default function App() {
  // State and logic remain unchanged

  const [hazards, setHazards] = useState([]);

  const [incoisGeojson, setIncoisGeojson] = useState(null);

  const [weather, setWeather] = useState(null);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/hazards`)
      .then((res) => setHazards(res.data))
      .catch(console.warn);

    axios
      .get(`${API_BASE}/api/incois/alerts`)
      .then((res) => {
        if (res.data && res.data.geojson) setIncoisGeojson(res.data.geojson);
      })
      .catch((err) => console.warn("INCOIS load failed", err.message));

    socket.on("newHazard", (h) => {
      setHazards((prev) => [h, ...prev]);

      toast.info(`New report: ${h.name} (${h.hazardType})`, {
        position: "top-right",
        autoClose: 8000,
      });
    });

    socket.on("incoisUpdate", (geojson) => {
      setIncoisGeojson(geojson);

      toast.warn("INCOIS alerts have been updated.", {
        autoClose: 4000,
        position: "top-right",
      });
    });

    return () => {
      socket.off("newHazard");

      socket.off("incoisUpdate");
    };
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;

        try {
          const res = await axios.get(`${API_BASE}/api/weather`, {
            params: { lat, lon },
          });

          setWeather(res.data);
        } catch (err) {
          console.warn("Weather fetch failed", err.message);
        }
      },
      (err) => {
        console.warn("Geolocation failed", err.message);
      },
      { timeout: 8000 }
    );
  }, []);

  return (
    <>
      <ToastContainer />

      {isReportModalOpen && (
        <ReportHazardModal onClose={() => setIsReportModalOpen(false)} />
      )}

      <Routes>
        <Route
          path="/report/:hazardType"
          element={
            <ReportPage
              apiBase={API_BASE}
              onReportSaved={(h) => {
                setHazards((prev) => [h, ...prev]);

                toast.success("Report submitted successfully!");

                navigate("/");
              }}
            />
          }
        />

        <Route path="/about" element={<Guidelines />} />

        <Route
          path="/*"
          element={
            <DashboardLayout
              weather={weather}
              hazards={hazards}
              incoisGeojson={incoisGeojson}
              onReportClick={() => setIsReportModalOpen(true)}
            />
          }
        />
      </Routes>
    </>
  );
}
