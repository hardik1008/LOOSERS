// /api/survey — anonymous 3-question player micro-survey.
//   POST {consent:true, wouldPayExplained:'yes'|'maybe'|'no', maxFeeInr:0..60, scenario:'chai'|'commute'|'campus', won?:boolean, mandate?:0..100}
//   GET  → aggregate counts only (never raw rows).
// Storage: Supabase REST (free tier). Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel env vars.
// No personal data is accepted or stored. Responses are a convenience sample, not a representative survey.
'use strict';
const { sendJson, readBody, fetchJson } = require('./_lib');

const TABLE = 'survey_responses';
const PAY = ['yes', 'maybe', 'no'];
const SCEN = ['chai', 'commute', 'campus'];
const ALLOWED = ['consent', 'wouldPayExplained', 'maxFeeInr', 'scenario', 'won', 'mandate'];

function validateSurvey(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Body must be a JSON object' };
  for (const k of Object.keys(raw)) if (!ALLOWED.includes(k)) return { ok: false, error: 'Unknown field: ' + k };
  if (raw.consent !== true) return { ok: false, error: 'Consent is required' };
  if (!PAY.includes(raw.wouldPayExplained)) return { ok: false, error: 'wouldPayExplained must be yes, maybe or no' };
  if (!Number.isInteger(raw.maxFeeInr) || raw.maxFeeInr < 0 || raw.maxFeeInr > 60) return { ok: false, error: 'maxFeeInr must be a whole number 0..60' };
  if (!SCEN.includes(raw.scenario)) return { ok: false, error: 'Unknown scenario' };
  if ('won' in raw && typeof raw.won !== 'boolean') return { ok: false, error: 'won must be boolean' };
  if ('mandate' in raw && (!Number.isInteger(raw.mandate) || raw.mandate < 0 || raw.mandate > 100)) return { ok: false, error: 'mandate must be 0..100' };
  return { ok: true, row: {
    would_pay_explained: raw.wouldPayExplained, max_fee_inr: raw.maxFeeInr, scenario: raw.scenario,
    won: 'won' in raw ? raw.won : null, mandate: 'mandate' in raw ? raw.mandate : null
  } };
}

function aggregate(rows) {
  const out = { n: rows.length, wouldPayExplained: { yes: 0, maybe: 0, no: 0 }, medianMaxFeeInr: null, byScenario: { chai: 0, commute: 0, campus: 0 } };
  const fees = [];
  for (const r of rows) {
    if (out.wouldPayExplained[r.would_pay_explained] !== undefined) out.wouldPayExplained[r.would_pay_explained]++;
    if (out.byScenario[r.scenario] !== undefined) out.byScenario[r.scenario]++;
    if (Number.isInteger(r.max_fee_inr)) fees.push(r.max_fee_inr);
  }
  fees.sort((a, b) => a - b);
  if (fees.length) out.medianMaxFeeInr = fees.length % 2 ? fees[(fees.length - 1) / 2] : (fees[fees.length / 2 - 1] + fees[fees.length / 2]) / 2;
  return out;
}

function store() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  return {
    insert: row => fetchJson(`${url}/rest/v1/${TABLE}`, { method: 'POST', headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify(row) }),
    list: () => fetchJson(`${url}/rest/v1/${TABLE}?select=would_pay_explained,max_fee_inr,scenario&limit=5000`, { headers })
  };
}

module.exports = async function handler(req, res) {
  const db = store();
  if (req.method === 'GET') {
    if (!db) return sendJson(res, 200, { configured: false, n: 0, note: 'Survey storage not configured.' }, 60);
    try { return sendJson(res, 200, { configured: true, sample: 'convenience sample of players; not representative', ...aggregate(await db.list() || []) }, 60); }
    catch (e) { return sendJson(res, 502, { error: 'Could not read survey results' }); }
  }
  if (req.method === 'POST') {
    let body;
    try { body = await readBody(req); } catch (e) { return sendJson(res, e.status || 400, { error: e.status ? e.message : 'Invalid JSON' }); }
    const v = validateSurvey(body);
    if (!v.ok) return sendJson(res, 400, { error: v.error });
    if (!db) return sendJson(res, 503, { error: 'Survey storage not configured' });
    try { await db.insert(v.row); return sendJson(res, 201, { ok: true }); }
    catch (e) { return sendJson(res, 502, { error: 'Could not save response' }); }
  }
  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { error: 'Method not allowed' });
};
module.exports.validateSurvey = validateSurvey;
module.exports.aggregate = aggregate;
