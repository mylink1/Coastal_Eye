// src/components/MapView.jsx
import React, { useRef, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, GeoJSON, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix leaflet default icons when bundling with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
});

const levelColor = (level) => {
  switch ((level || 'medium').toLowerCase()) {
    case 'critical': return '#ef4444';
    case 'high': return '#f97316';
    case 'medium': return '#eab308';
    default: return '#3b82f6';
  }
};

function styleForFeature(feature) {
  const props = feature.properties || {};
  let color = '#3b82f6'; // Default blue
  if (props.incoisColor) {
      const c = props.incoisColor.toLowerCase();
      if(c === 'red') color = '#ef4444';
      else if(c === 'orange') color = '#f97316';
      else if(c === 'yellow') color = '#eab308';
  }
  else if (props.incoisCurrentsColor){
    const c = props.incoisCurrentsColor.toLowerCase();
    if(c === 'red') color = '#ef4444';
      else if(c === 'orange') color = '#f97316';
      else if(c === 'yellow') color = '#eab308';
  }
  return { color, fillColor: color, fillOpacity: 0.35, weight: 2 };
}

// Component to control map view changes from props
const MapController = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
}

export default function MapView({ hazards = [], incoisGeojson = null, center, zoom }) {
  const geoJsonRef = useRef();

  return (
    <div className="map-view">
    {/* Legend overlay: explains colors for hazard levels and INCOIS coast alerts */}
    <div className="map-legend" aria-hidden={false}>
      <div className="legend-title">Legend</div>
      <div className="legend-section">
        <div className="legend-section-title">Alerts</div>
        <div className="legend-item"><span className="legend-swatch" style={{background:'#ef4444'}}></span>Critical</div>
        <div className="legend-item"><span className="legend-swatch" style={{background:'#f97316'}}></span>High</div>
        <div className="legend-item"><span className="legend-swatch" style={{background:'#eab308'}}></span>Medium</div>
        <div className="legend-item"><span className="legend-swatch" style={{background:'#3b82f6'}}></span>Low / Other</div>
      </div>
      
    </div>
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
            <MapController center={center} zoom={zoom} />
            <TileLayer 
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            {hazards.map(h => {
                const coords = h.location?.coordinates || h.coordinates;
                if (!coords) return null;
                const [lng, lat] = coords;
                return (
                <CircleMarker key={h._id} center={[lat, lng]} radius={8} pathOptions={{ color: levelColor(h.level), fillColor: levelColor(h.level), fillOpacity: 0.8 }}>
                    <Popup>
                        <div className="popup-title">{h.name}</div>
                        <div className="popup-subtitle">{h.hazardType} • {h.level}</div>
                        <p className="popup-message">{h.description}</p>
                    </Popup>
                </CircleMarker>
                );
            })}

            {incoisGeojson && incoisGeojson.features && (
                <GeoJSON data={incoisGeojson} style={styleForFeature} onEachFeature={(f, layer) => {
                const p = f.properties || {};
                const title = p.District || p.district || '—';
                const parts = [`<div class="popup-title">${title}</div>`];
                if (p.incoisAlert) parts.push(`<div class="popup-subtitle">${p.incoisAlert}</div><p class="popup-message">${p.incoisMessage||''}</p>`);
                if (p.incoisCurrentsAlert) parts.push(`<div class="popup-subtitle" style="margin-top:6px">${p.incoisCurrentsAlert}</div><p class="popup-message">${p.incoisCurrentsMessage||''}</p>`);
                layer.bindPopup(parts.join(''));
                }} ref={geoJsonRef} />
            )}
        </MapContainer>
    </div>
  );
}