// src/components/ReportHazardModal.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves, Wind, Zap, CloudRain, X } from 'lucide-react';

const hazardTypes = [
  { id: 'Tsunami', label: 'Tsunami', icon: Waves, color: '#ef4444' },
  { id: 'Storm Surge', label: 'Storm Surge', icon: Wind, color: '#f97316' },
  { id: 'High Waves', label: 'High Waves', icon: Wind, color: '#eab308' },
  { id: 'Swell Surge', label: 'Swell Surge', icon: Waves, color: '#3b82f6' },
  { id: 'Strong Currents', label: 'Strong Currents', icon: Zap, color: '#8b5cf6' },
  { id: 'Other', label: 'Other', icon: CloudRain, color: '#6366f1' }
];

const ReportHazardModal = ({ onClose }) => {
    const navigate = useNavigate();

    const handleSelect = (hazardId) => {
        const urlFriendly = hazardId.replace(/\s+/g, '-');
        navigate(`/report/${urlFriendly}`);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Report Ocean Hazard</h2>
                <p>Select the type of hazard you are observing</p>
                <div className="hazard-grid">
                    {hazardTypes.map(hazard => {
                        const Icon = hazard.icon;
                        return (
                            <a key={hazard.id} className="hazard-option" onClick={() => handleSelect(hazard.id)}>
                                <div className="icon-wrapper" style={{ backgroundColor: hazard.color }}>
                                    <Icon size={24} />
                                </div>
                                <span className="label">{hazard.label}</span>
                            </a>
                        );
                    })}
                </div>
                <button className="modal-close-btn" onClick={onClose}>
                    <X size={18} color="#475569" />
                </button>
            </div>
        </div>
    );
};

export default ReportHazardModal;