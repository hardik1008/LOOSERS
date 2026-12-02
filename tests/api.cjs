// Backend tests for the Vercel Functions (offline by default). `node tests/api.cjs --live` also calls the World Bank API.
const assert = require('node:assert/strict');
const path = require('node:path');
const survey = require(path.join(__dirname, '..', 'api', 'survey.js'));
const calibration = require(path.join(__dirname, '..', 'api', 'calibration.js'));
const fallback = require(path.join(__dirname, '..', 'data', 'calibration.json'));
let checks = 0; const check = (c, m) => { assert.ok(c, m); checks++; };

function mockRes() { return { statusCode: 0, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(b) { this.body = b; } }; }
async function call(handler, method, body) { const res = mockRes(); await handler({ method, body }, res); return { status: res.statusCode, headers: res.headers, json: JSON.parse(res.body) }; }

(async () => {
  const good = { consent: true, wouldPayExplained: 'maybe', maxFeeInr: 15, scenario: 'chai', won: false, mandate: 46 };
  check(survey.validateSurvey(good).ok);
  check(survey.validateSurvey({ ...good, won: undefined, mandate: undefined }).ok === false, 'undefined values rejected');
  const { won, mandate, ...minimal } = good; check(survey.validateSurvey(minimal).ok);
  for (const bad of [null, [], 'x', { ...good, consent: false }, { ...good, consent: 'true' }, { ...good, wouldPayExplained: 'YES' },
    { ...good, maxFeeInr: 61 }, { ...good, maxFeeInr: '10' }, { ...good, maxFeeInr: 2.5 }, { ...good, scenario: 'mars' },
    { ...good, email: 'a@b.c' }, { ...good, name: 'x' }, { ...good, won: 'yes' }, { ...good, mandate: 101 }])
    check(survey.validateSurvey(bad).ok === false, 'rejects ' + JSON.stringify(bad));
  const agg = survey.aggregate([{ would_pay_explained: 'yes', max_fee_inr: 10, scenario: 'chai' }, { would_pay_explained: 'no', max_fee_inr: 30, scenario: 'campus' }, { would_pay_explained: 'yes', max_fee_inr: 20, scenario: 'chai' }]);
  check(agg.n === 3 && agg.wouldPayExplained.yes === 2 && agg.medianMaxFeeInr === 20 && agg.byScenario.chai === 2);
  check(survey.aggregate([{ max_fee_inr: 10 }, { max_fee_inr: 20 }]).medianMaxFeeInr === 15);

  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  let r = await call(survey, 'GET'); check(r.status === 200 && r.json.configured === false);
  r = await call(survey, 'POST', good); check(r.status === 503, 'POST without storage → 503');
  r = await call(survey, 'POST', { ...good, consent: false }); check(r.status === 400);
  r = await call(survey, 'POST', '{not json'); check(r.status === 400);
  r = await call(survey, 'DELETE'); check(r.status === 405 && r.headers.allow === 'GET, POST');
  r = await call(calibration, 'POST'); check(r.status === 405);

  // calibration fallback when the network fails
  const realFetch = global.fetch; global.fetch = async () => { throw new Error('offline'); };
  r = await call(calibration, 'GET'); check(r.status === 200 && r.json.source === 'bundled' && r.json.indicators && /s-maxage=300/.test(r.headers['cache-control']));
  // simulated World Bank payload shape
  global.fetch = async url => ({ ok: true, status: 200, text: async () => JSON.stringify([{ page: 1 }, [{ date: '2024', value: /CPI/.test(url) ? 4.953 : 37.1 }]]) });
  r = await call(calibration, 'GET');
  check(r.json.source === 'world-bank-live' && r.json.indicators.inflation_cpi_pct.value === 4.95 && r.json.indicators.inflation_cpi_pct.year === 2024 && /s-maxage=86400/.test(r.headers['cache-control']));
  check(r.json.dataVersion === 'wb-IND-2024');
  global.fetch = realFetch;
  check(Object.keys(fallback.indicators).length === 4 && fallback.attribution.includes('World Bank'));

  if (process.argv.includes('--live')) {
    const live = await calibration.buildCalibration();
    console.log('LIVE World Bank:', live.source, live.dataVersion, Object.entries(live.indicators).map(([k, v]) => k + '=' + v.value + '(' + v.year + ')').join(' '));
    check(live.source.startsWith('world-bank'));
  }
  console.log(checks + ' API assertions passed');
})().catch(e => { console.error(e); process.exit(1); });
