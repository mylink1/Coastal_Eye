import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {Mic} from 'lucide-react';
// Enhanced notification component
function NotificationToast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    success: { bg: '#059669', icon: '✅' },
    error: { bg: '#dc2626', icon: '❌' },
    warning: { bg: '#d97706', icon: '⚠️' },
    info: { bg: '#0ea5e9', icon: 'ℹ️' }
  };

  const { bg, icon } = config[type] || config.info;

  return (
    <div style={{
      position: 'fixed',
      top: 20,
      right: 20,
      zIndex: 10000,
      background: bg,
      color: 'white',
      padding: '16px 24px',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
      animation: 'slideInRight 0.3s ease-out',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.2)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      maxWidth: '400px'
    }}>
      <span style={{ fontSize: '18px' }}>{icon}</span>
      <span style={{ flex: 1 }}>{message}</span>
      <button 
        onClick={onClose}
        style={{
          // background: 'rgba(255,255,255,0.2)',
          border: 'none',
          color: 'white',
          fontSize: '16px',
          cursor: 'pointer',
          padding: '4px 8px',
          borderRadius: '6px',
          transition: 'all 0.2s'
        }}
        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.3)'}
        onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.2)'}
      >
        ×
      </button>
    </div>
  );
}

// Loading spinner component
function LoadingSpinner({ size = 20, color = '#3b82f6' }) {
  return (
    <div style={{
      width: size,
      height: size,
      border: `2px solid transparent`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }} />
  );
}

// Location status component
function LocationStatus({ coords, loadingGeo }) {
  if (loadingGeo) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
        borderRadius: '12px',
        border: '1px solid rgba(59, 130, 246, 0.2)'
      }}>
        <LoadingSpinner size={16} />
        <span style={{ color: '#3b82f6', fontSize: '14px' }}>
          🌍 Acquiring your location...
        </span>
      </div>
    );
  }

  if (coords) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px',
        background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(16, 185, 129, 0.1))',
        borderRadius: '12px',
        border: '1px solid rgba(34, 197, 94, 0.2)',
        animation: 'fadeIn 0.3s ease-out'
      }}>
        <div style={{
          width: '12px',
          height: '12px',
          background: '#22c55e',
          borderRadius: '50%',
          animation: 'pulse 2s infinite'
        }} />
        <div>
          <div style={{ color: '#059669', fontWeight: '600', fontSize: '14px' }}>
            📍 Location Confirmed
          </div>
          <div style={{ color: '#065f46', fontSize: '13px', marginTop: '2px' }}>
            {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px',
      // background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(245, 158, 11, 0.1))',
      borderRadius: '12px',
      border: '1px solid rgba(251, 191, 36, 0.2)',
      borderStyle: 'dashed'
    }}>
      <span style={{ fontSize: '20px' }}>📍</span>
      <div>
        <div style={{ color: '#d97706', fontWeight: '600', fontSize: '14px' }}>
          Location Required
        </div>
        <div style={{ color: '#92400e', fontSize: '13px', marginTop: '2px' }}>
          Click on map or use GPS to set location
        </div>
      </div>
    </div>
  );
}

export default function HazardForm({ apiBase, onLocalAdd }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('Low');
  const [coords, setCoords] = useState(null);
  const [loadingGeo, setLoadingGeo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
  };

  useEffect(() => {
    // Try to get user's geolocation on load
    if (navigator.geolocation) {
      setLoadingGeo(true);
      navigator.geolocation.getCurrentPosition((pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingGeo(false);
        showNotification('Location acquired automatically! 📍', 'success');
      }, (err) => {
        setLoadingGeo(false);
        console.log('Geolocation denied or unavailable');
      }, { timeout: 8000, enableHighAccuracy: true });
    }
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!name.trim()) errors.name = 'Name is required';
    if (!description.trim()) errors.description = 'Description is required';
    if (!coords) errors.location = 'Location is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      showNotification('Geolocation is not supported by this browser', 'error');
      return;
    }

    setLoadingGeo(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingGeo(false);
        showNotification('Location updated! 🎯', 'success');
        setFormErrors(prev => ({ ...prev, location: undefined }));
      },
      (err) => {
        setLoadingGeo(false);
        const errorMessages = {
          1: 'Location access denied. Please allow location access.',
          2: 'Location unavailable. Please try again.',
          3: 'Location request timed out. Please try again.'
        };
        showNotification(errorMessages[err.code] || 'Failed to get location', 'error');
      },
      { timeout: 10000, enableHighAccuracy: true, maximumAge: 60000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('Please fill in all required fields', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        level,
        lat: coords.lat,
        lng: coords.lng
      };

      const res = await axios.post(`${apiBase}/api/hazards`, payload);
      onLocalAdd(res.data);
      
      // Reset form
      setName('');
      setDescription('');
      setLevel('Low');
      setFormErrors({});
      
      showNotification(`Hazard "${name}" reported successfully! 🚨`, 'success');
    } catch (err) {
      console.error(err);
      const errorMsg = err?.response?.data?.error || err.message || 'Failed to submit hazard';
      showNotification(`Submission failed: ${errorMsg}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const levelConfig = {
    Low: { color: '#059669', bg: 'rgba(34, 197, 94, 0.1)', border: 'rgba(34, 197, 94, 0.2)', icon: '🟢' },
    Medium: { color: '#d97706', bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.2)', icon: '🟡' },
    High: { color: '#ea580c', bg: 'rgba(251, 146, 60, 0.1)', border: 'rgba(251, 146, 60, 0.2)', icon: '🟠' },
    Critical: { color: '#dc2626', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.2)', icon: '🔴' }
  };

  return (
    <div style={{
      // background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.95))',
      // backdropFilter: 'blur(20px)',
      border: '1px solid rgba(203, 213, 225, 0.3)',
      borderRadius: '24px',
      padding: '32px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
      maxWidth: '500px',
      margin: '0 auto'
    }}>
      {/* Enhanced CSS */}
      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
          50% { box-shadow: 0 0 30px rgba(59, 130, 246, 0.5); }
        }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          fontSize: '28px',
          fontWeight: '800',
          // background: 'linear-gradient(135deg, #1e40af, #7c3aed)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          // WebkitTextFillColor: 'transparent',
          marginBottom: '8px'
        }}>
          🌊 Report Maritime Hazard
        </div>
        <div style={{
          fontSize: '14px',
          color: '#64748b',
          fontWeight: '500'
        }}>
          Help keep our waters safe by reporting hazards
        </div>
      </div>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Name Input */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Hazard Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={e => {
              setName(e.target.value);
              if (formErrors.name) setFormErrors(prev => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g., Submerged debris, Strong currents"
            style={{
              
            background: '#111829',
              width: '100%',
              padding: '16px',
              borderRadius: '12px',
              border: formErrors.name ? '2px solid #ef4444' : '2px solid rgba(203, 213, 225, 0.3)',
              fontSize: '16px',
              // background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              outline: 'none',
              transition: 'all 0.2s ease',
              boxSizing: 'border-box'
            }}
            onFocus={e => {
              e.target.style.borderColor = '#3b82f6';
              e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
            }}
            onBlur={e => {
              e.target.style.borderColor = formErrors.name ? '#ef4444' : 'rgba(203, 213, 225, 0.3)';
              e.target.style.boxShadow = 'none';
            }}
          />
          {formErrors.name && (
            <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ⚠️ {formErrors.name}
            </div>
          )}
        </div>

        {/* Description Input */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Description *
          </label>
          
          <textarea
            value={description}
            onChange={e => {
              setDescription(e.target.value);
              if (formErrors.description) setFormErrors(prev => ({ ...prev, description: undefined }));
            }}
            rows={4}
            placeholder="Describe the hazard, its location details, and any relevant information..."
            style={{
              
            background: '#111829',
              width: '100%',
              padding: '16px',
              borderRadius: '12px',
              border: formErrors.description ? '2px solid #ef4444' : '2px solid rgba(203, 213, 225, 0.3)',
              fontSize: '16px',
              // background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              outline: 'none',
              transition: 'all 0.2s ease',
              resize: 'vertical',
              minHeight: '100px',
              fontFamily: 'inherit',
              boxSizing: 'border-box'
            }}
            onFocus={e => {
              e.target.style.borderColor = '#3b82f6';
              e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
            }}
            onBlur={e => {
              e.target.style.borderColor = formErrors.description ? '#ef4444' : 'rgba(203, 213, 225, 0.3)';
              e.target.style.boxShadow = 'none';
            }}
          />
          
          {formErrors.description && (
            <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ⚠️ {formErrors.description}
            </div>
          )}
        </div>

        {/* Hazard Level Select */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Hazard Level
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            {Object.entries(levelConfig).map(([lvl, config]) => (
              <label
                key={lvl}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  borderRadius: '12px',
                  border: `2px solid ${level === lvl ? config.color : 'rgba(203, 213, 225, 0.3)'}`,
                  // background: level === lvl ? config.bg : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  transform: level === lvl ? 'scale(1.02)' : 'scale(1)',
                  boxShadow: level === lvl ? `0 0 20px ${config.color}30` : 'none'
                }}
              >
                <input
                  type="radio"
                  name="level"
                  value={lvl}
                  checked={level === lvl}
                  onChange={e => setLevel(e.target.value)}
                  style={{ display: 'none' }}
                />
                <span style={{ fontSize: '18px' }}>{config.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontWeight: '600',
                    color: level === lvl ? config.color : '#374151',
                    fontSize: '14px'
                  }}>
                    {lvl}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Location Section */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Location *
          </label>
          
          <LocationStatus coords={coords} loadingGeo={loadingGeo} />
          
          {formErrors.location && (
            <div style={{ 
              color: '#ef4444', 
              fontSize: '12px', 
              marginTop: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px' 
            }}>
              ⚠️ {formErrors.location}
            </div>
          )}

          <button
            type="button"
            onClick={requestLocation}
            disabled={loadingGeo}
            style={{
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              background: loadingGeo ? '#9ca3af' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: loadingGeo ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
            onMouseEnter={e => {
              if (!loadingGeo) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.4)';
              }
            }}
            onMouseLeave={e => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
            }}
          >
            {loadingGeo ? (
              <>
                <LoadingSpinner size={16} color="white" />
                Getting Location...
              </>
            ) : (
              <>
                🎯 Use My Location
              </>
            )}
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || !coords}
          style={{
            padding: '18px',
            background: submitting ? '#9ca3af' : (!coords ? '#e5e7eb' : 'linear-gradient(135deg, #dc2626, #991b1b)'),
            color: submitting || !coords ? '#6b7280' : 'white',
            border: 'none',
            borderRadius: '16px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: submitting || !coords ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            boxShadow: submitting || !coords ? 'none' : '0 8px 25px rgba(220, 38, 38, 0.3)',
            animation: coords && !submitting ? 'glow 3s ease-in-out infinite' : 'none'
          }}
          onMouseEnter={e => {
            if (!submitting && coords) {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 12px 30px rgba(220, 38, 38, 0.4)';
            }
          }}
          onMouseLeave={e => {
            if (!submitting && coords) {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(220, 38, 38, 0.3)';
            }
          }}
        >
          {submitting ? (
            <>
              <LoadingSpinner size={20} color="currentColor" />
              Submitting Report...
            </>
          ) : (
            <>
              🚨 Submit Hazard Report
            </>
          )}
        </button>

        {/* Help Text */}
        <div style={{
          padding: '16px',
          // background: 'rgba(59, 130, 246, 0.05)',
          borderRadius: '12px',
          border: '1px solid rgba(59, 130, 246, 0.1)',
          fontSize: '13px',
          color: '#475569',
          textAlign: 'center'
        }}>
          💡 <strong>Tip:</strong> Click anywhere on the map to set a specific location, or use the GPS button to use your current location.
        </div>
      </form>

      {/* Notifications */}
      {notification && (
        <NotificationToast
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
}