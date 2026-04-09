// src/components/DashboardSidebar.jsx
import React, { useState } from "react";
import {
  Waves,
  AlertTriangle,
  Clock,
  MapPin,
  List,
  MessageSquare,
} from "lucide-react";

const formatParamKey = (key) => {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase());
};

const AlertItem = ({ alert, onClick, isExpanded }) => {
  const {
    name,
    hazardType,
    description,
    level,
    reporterName,
    parameters,
    createdAt,
    additionalDetails,
    location,
  } = alert;
  const levelClass = (level || "medium").toLowerCase();

  return (
    <div className={`alert-item ${levelClass}`} onClick={() => onClick(alert)}>
      <div className="title">{name}</div>
      <div className="subtitle">
        {hazardType} • Reported by {reporterName || "Anonymous"}
      </div>
      <p className="message">{description}</p>
      {isExpanded && (
        <div className="alert-details">
          <div className="detail-item">
            <List size={16} /> <strong>Parameters:</strong>
            <div className="param-list">
              {Object.entries(parameters).map(([key, value]) => (
                <div key={key}>
                  <span>{formatParamKey(key)}:</span> {value}
                </div>
              ))}
            </div>
          </div>
          {additionalDetails && (
            <div className="detail-item">
              <MessageSquare size={16} /> <strong>Additional Details:</strong>
              <p>{additionalDetails}</p>
            </div>
          )}
          <div className="detail-item">
            <Clock size={16} /> <strong>Reported At:</strong>
            <span>{new Date(createdAt).toLocaleString()}</span>
          </div>
          <div className="detail-item">
            <MapPin size={16} /> <strong>Location:</strong>
            <span>
              {location.coordinates[1].toFixed(4)},{" "}
              {location.coordinates[0].toFixed(4)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const DashboardSidebar = ({ stats, alerts, onAlertClick, onReportClick }) => {
  const [expandedAlertId, setExpandedAlertId] = useState(null);

  const handleItemClick = (alert) => {
    onAlertClick(alert);
    setExpandedAlertId((prevId) => (prevId === alert._id ? null : alert._id));
  };

  return (
    <aside className="sidebar">
      <div className="stats-bar">
        <div className="stat-card">
          <div className="title">User Reports</div>
          <div className="value">{stats.reports}</div>
        </div>
        <div className="stat-card red">
          <div className="title">INCOIS Alerts</div>
          <div className="value">{stats.incois}</div>
        </div>
      </div>

      <div className="alerts-section">
        <h3>User Reports</h3>
        <div className="alerts-list">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <AlertItem
                key={alert._id}
                alert={alert}
                onClick={handleItemClick}
                isExpanded={expandedAlertId === alert._id}
              />
            ))
          ) : (
            <p style={{ color: "var(--text-secondary)", padding: "1rem" }}>
              No active user reports.
            </p>
          )}
        </div>
      </div>

      <button
        onClick={onReportClick}
        className="report-button"
        style={{ marginTop: "1rem", justifyContent: "center" }}
      >
        <AlertTriangle size={18} />
        <span>Report a Hazard</span>
      </button>
    </aside>
  );
};

export default DashboardSidebar;
