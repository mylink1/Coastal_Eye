/**
 * routes/incois.js
 *
 * Fetches and merges INCOIS HWA/SSA and Currents data with district polygons.
 * Exposes GET /api/incois/alerts and polls the upstream endpoints periodically,
 * emitting Socket.IO 'incoisUpdate' when data changes.
 *
 * Adds the following properties to each polygon.feature.properties:
 *   incoisAlert, incoisMessage, incoisColor, incoisIssueDate, incoisSource, incoisLatestDate
 *   incoisCurrentsAlert, incoisCurrentsMessage, incoisCurrentsColor, incoisCurrentsIssueDate, incoisCurrentsLatestDate
 *
 * The merge uses district name normalization. If polygons are not available, it will return a FeatureCollection
 * of properties (geometry null).
 */

const express = require('express');
const axios = require('axios');

const HWA_URL = 'https://sarat.incois.gov.in/incoismobileappdata/rest/incois/hwassalatestdata';
const POLY_URL = 'https://samudra.incois.gov.in/incoismobileappdata/rest/incois/districtpolygons';
const CURRENTS_URL = 'https://samudra.incois.gov.in/incoismobileappdata/rest/incois/currentslatestdata';

// Poll interval in ms (default 5 minutes)
const POLL_INTERVAL = process.env.INCOIS_POLL_MS ? parseInt(process.env.INCOIS_POLL_MS) : 5 * 60 * 1000;

module.exports = (io) => {
  const router = express.Router();

  // cached geojson in server memory
  let cachedGeojson = null;
  let lastFetchedAt = null;

  // robust parse JSON that may be provided as a JSON string
  function maybeParseJsonField(field) {
    if (!field) return null;
    if (typeof field === 'object') return field;
    try {
      return JSON.parse(field);
    } catch (e) {
      // try to unescape common problems
      try {
        return JSON.parse(field.replace(/\\"/g, '"'));
      } catch (e2) {
        console.warn('Failed to parse JSON field', e2.message);
        return null;
      }
    }
  }

  // Normalize district names for matching
  function norm(s) {
    return (s || '').toString().trim().toLowerCase().replace(/\s+/g, ' ');
  }

  // Convert a date-string like "20-09-2025" or "20250919" to numeric comparable value
  function dateToSortableInt(s) {
    if (!s) return 0;
    if (/^\d{8}$/.test(s)) return parseInt(s, 10); // YYYYMMDD
    if (/^\d{2}-\d{2}-\d{4}$/.test(s)) {
      const [d,m,y] = s.split('-'); return parseInt(`${y}${m}${d}`, 10);
    }
    const t = Date.parse(s);
    return isNaN(t) ? 0 : Math.floor(t / 1000);
  }

  async function fetchAndMerge() {
    try {
      // fetch all three endpoints in parallel
      const [hwaRes, polyRes, currentsRes] = await Promise.all([
        axios.get(HWA_URL, { timeout: 10000 }).catch(e => { console.warn('HWA fetch failed', e.message); return { data: {} }; }),
        axios.get(POLY_URL, { timeout: 15000 }).catch(e => { console.warn('POLY fetch failed', e.message); return null; }),
        axios.get(CURRENTS_URL, { timeout: 10000 }).catch(e => { console.warn('Currents fetch failed', e.message); return { data: {} }; })
      ]);

      const hwaData = hwaRes && hwaRes.data ? hwaRes.data : {};
      const polyData = polyRes && polyRes.data ? polyRes.data : null;
      const currentsData = currentsRes && currentsRes.data ? currentsRes.data : {};

      // Parse arrays (stringified JSON sometimes)
      const HWAJson = maybeParseJsonField(hwaData.HWAJson) || [];
      const SSAJson = maybeParseJsonField(hwaData.SSAJson) || [];
      const CurrentsJson = maybeParseJsonField(currentsData.CurrentsJson) || [];

      // Build lookups keyed by normalized district name
      const lookupHWA = {};      // holds one record per district from HWA/SSA
      const lookupCurrents = {}; // holds one record per district from Currents

      function ingestInto(lookup, arr, sourceLabel, latestDateField) {
        if (!Array.isArray(arr)) return;
        arr.forEach(item => {
          const districtRaw = item.District || item.district || item.DISTRICT || '';
          const key = norm(districtRaw);
          if (!key) return;
          const issue = item['Issue Date'] || item.IssueDate || item['IssueDate'] || item.Issue || null;
          const candidate = {
            Alert: item.Alert || item.alert || null,
            Message: item.Message || item.message || null,
            Color: item.Color || item.color || null,
            IssueDate: issue || null,
            source: sourceLabel || null,
            LatestDate: latestDateField || null,
            raw: item
          };
          const existing = lookup[key];
          if (!existing) {
            lookup[key] = candidate;
          } else {
            // choose newest by IssueDate if available
            const a = dateToSortableInt(candidate.IssueDate || candidate.LatestDate);
            const b = dateToSortableInt(existing.IssueDate || existing.LatestDate);
            if (a >= b) lookup[key] = candidate;
          }
        });
      }

      ingestInto(lookupHWA, HWAJson, 'HWA', hwaData.LatestHWADate || hwaData.LatestDate || null);
      ingestInto(lookupHWA, SSAJson, 'SSA', hwaData.LatestSSADate || null);
      ingestInto(lookupCurrents, CurrentsJson, 'Currents', currentsData.LatestCurrentsDate || null);

      // Merge into polygon features (if available)
      let outputGeojson = null;
      if (polyData && polyData.type === 'FeatureCollection' && Array.isArray(polyData.features)) {
        outputGeojson = JSON.parse(JSON.stringify(polyData)); // deep-ish clone
        outputGeojson.features = outputGeojson.features.map((feat) => {
          const props = feat.properties || {};
          const districtName = props.District || props.district || props.DISTRICT || '';
          const key = norm(districtName);
          const matchedHWA = lookupHWA[key];
          const matchedCurrents = lookupCurrents[key];

          // Attach HWA/SSA properties
          feat.properties = Object.assign({}, props, {
            incoisAlert: matchedHWA ? matchedHWA.Alert : null,
            incoisMessage: matchedHWA ? matchedHWA.Message : null,
            incoisColor: matchedHWA ? matchedHWA.Color : null,
            incoisIssueDate: matchedHWA ? matchedHWA.IssueDate : null,
            incoisSource: matchedHWA ? matchedHWA.source : null,
            incoisLatestDate: matchedHWA ? matchedHWA.LatestDate : null,
            // Currents-specific
            incoisCurrentsAlert: matchedCurrents ? matchedCurrents.Alert : null,
            incoisCurrentsMessage: matchedCurrents ? matchedCurrents.Message : null,
            incoisCurrentsColor: matchedCurrents ? matchedCurrents.Color : null,
            incoisCurrentsIssueDate: matchedCurrents ? matchedCurrents.IssueDate : null,
            incoisCurrentsLatestDate: matchedCurrents ? matchedCurrents.LatestDate : null
          });

          return feat;
        });
      } else {
        // Polygons missing -> return list-of-district features without geometry
        const allKeys = new Set([...Object.keys(lookupHWA), ...Object.keys(lookupCurrents)]);
        outputGeojson = {
          type: 'FeatureCollection',
          features: Array.from(allKeys).map((k, idx) => ({
            type: 'Feature',
            geometry: null,
            properties: Object.assign({}, {
              District: k,
              incoisAlert: lookupHWA[k] ? lookupHWA[k].Alert : null,
              incoisMessage: lookupHWA[k] ? lookupHWA[k].Message : null,
              incoisColor: lookupHWA[k] ? lookupHWA[k].Color : null,
              incoisIssueDate: lookupHWA[k] ? lookupHWA[k].IssueDate : null,
              incoisSource: lookupHWA[k] ? lookupHWA[k].source : null,
              incoisCurrentsAlert: lookupCurrents[k] ? lookupCurrents[k].Alert : null,
              incoisCurrentsMessage: lookupCurrents[k] ? lookupCurrents[k].Message : null,
              incoisCurrentsColor: lookupCurrents[k] ? lookupCurrents[k].Color : null,
              incoisCurrentsIssueDate: lookupCurrents[k] ? lookupCurrents[k].IssueDate : null
            })
          }))
        };
      }

      cachedGeojson = outputGeojson;
      lastFetchedAt = new Date();

      // save to io object so server can respond immediately to new sockets
      io.incoisGeojson = cachedGeojson;

      // emit update via socket.io
      io.emit('incoisUpdate', cachedGeojson);

      console.log(`[INCOIS] fetched & merged at ${new Date().toISOString()} features:${outputGeojson.features.length}`);
      return cachedGeojson;
    } catch (err) {
      console.warn('[INCOIS] fetchAndMerge error:', err.message || err);
      return cachedGeojson; // return last known
    }
  }

  // Start initial fetch and polling loop
  (async () => {
    await fetchAndMerge();
    setInterval(fetchAndMerge, POLL_INTERVAL);
  })();

  // GET route to return current cached data (or fetch if missing)
  router.get('/alerts', async (req, res) => {
    if (!cachedGeojson) {
      const result = await fetchAndMerge();
      if (!result) return res.status(502).json({ error: 'Failed to fetch INCOIS data' });
    }
    return res.json({
      fetchedAt: lastFetchedAt,
      geojson: cachedGeojson
    });
  });

  return router;
};
