// GET /api/calibration — India context indicators from the free World Bank API (no key).
// Cached at Vercel's edge for 24h. Falls back to data/calibration.json on any failure.
// These are displayed as real-world context; they do NOT change the simulation coefficients.
'use strict';
const fallback = require('../data/calibration.json');
const { sendJson, fetchJson } = require('./_lib');

const WB = 'https://api.worldbank.org/v2/country/IND/indicator/';

async function fetchIndicator(id) {
  // mrnv=1 → most recent non-empty value
  const data = await fetchJson(`${WB}${encodeURIComponent(id)}?format=json&mrnv=1`);
  const row = Array.isArray(data) && Array.isArray(data[1]) ? data[1][0] : null;
  if (!row || typeof row.value !== 'number' || !Number.isFinite(row.value)) throw new Error('No value for ' + id);
  return { value: Math.round(row.value * 100) / 100, year: Number(row.date) || null };
}

async function buildCalibration() {
  const keys = Object.keys(fallback.indicators);
  const results = await Promise.allSettled(keys.map(k => fetchIndicator(fallback.indicators[k].id)));
  const indicators = {};
  let live = 0;
  keys.forEach((k, i) => {
    const r = results[i];
    if (r.status === 'fulfilled') { live++; indicators[k] = { ...fallback.indicators[k], ...r.value }; }
    else indicators[k] = { ...fallback.indicators[k], error: 'unavailable' };
  });
  if (live === 0) throw new Error('World Bank API unavailable');
  const years = keys.map(k => indicators[k].year).filter(Boolean);
  return {
    ...fallback,
    source: live === keys.length ? 'world-bank-live' : 'world-bank-partial',
    dataVersion: 'wb-IND-' + (years.length ? Math.max(...years) : 'na'),
    note: 'Real-world context from World Bank Open Data. Displayed alongside the model; it does not alter the synthetic coefficients.',
    indicators,
    fetchedAt: new Date().toISOString()
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    return sendJson(res, 200, await buildCalibration(), 86400);
  } catch (err) {
    return sendJson(res, 200, { ...fallback, source: 'bundled', error: String(err.message || err) }, 300);
  }
};
module.exports.buildCalibration = buildCalibration;
