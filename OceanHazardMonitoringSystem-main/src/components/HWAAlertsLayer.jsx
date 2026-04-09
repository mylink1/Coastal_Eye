// frontend/src/components/HWAAlertsLayer.jsx

import React, { useState, useEffect } from 'react';
import { GeoJSON, Popup } from 'react-leaflet';
import axios from 'axios';

function HWAAlertsLayer({ apiBase }) {
  const [geoData, setGeoData] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // load GeoJSON
    import('../components/data/india')
      .then(mod => {
        setGeoData(mod.default || mod);
      })
      .catch(err => {
        console.error('Error loading geojson', err);
      });
  }, []);

  useEffect(() => {
    // initial fetch alerts
    axios.get(`${apiBase}/api/hwa-alerts`)
      .then(res => {
        setAlerts(res.data.alerts || []);
      })
      .catch(err => console.error(err));

    // setup Socket.IO listener
    const ioClient = require('socket.io-client')(apiBase);
    ioClient.on('hwaAlerts', (data) => {
      if (data.alerts) {
        setAlerts(data.alerts);
      }
    });
    return () => {
      ioClient.off('hwaAlerts');
    };
  }, [apiBase]);

  function getAlertForDistrict(feature) {
    const districtName = feature.properties.DISTRICT?.toLowerCase().trim();
    const stateName = feature.properties.STATE?.toLowerCase().trim();

    // find matching alert
    const match = alerts.find(a => {
      if (!a) return false;
      return a.district?.toLowerCase().trim() === districtName
             && a.state?.toLowerCase().trim() === stateName;
    });
    return match;
  }

  function style(feature) {
    const alert = getAlertForDistrict(feature);
    if (alert) {
      return {
        fillColor: alert.color || 'orange',
        color: alert.color || 'orange',
        weight: 1,
        fillOpacity: 0.5
      };
    } else {
      return {
        fillColor: '#ffffff00',
        color: '#888888',
        weight: 0.5,
        fillOpacity: 0
      };
    }
  }

  function onEachFeature(feature, layer) {
    const alert = getAlertForDistrict(feature);
    if (alert) {
      layer.bindPopup(`
        <strong>${feature.properties.DISTRICT}, ${feature.properties.STATE}</strong><br/>
        Alert Level: ${alert.alert}<br/>
        Message: ${alert.message}<br/>
        Issued: ${alert.issueDate}
      `);
    }
  }

  if (!geoData) return null;

  return (
    <GeoJSON data={geoData} style={style} onEachFeature={onEachFeature} />
  );
}

export default HWAAlertsLayer;
