// Shared helpers for TRIBAL INDIA Vercel Functions. No npm dependencies.
'use strict';

function sendJson(res, status, body, cacheSeconds) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheSeconds
    ? `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`
    : 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req, maxBytes = 2048) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return JSON.parse(req.body);
    return req.body;
  }
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error('Body too large'), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function fetchJson(url, options = {}, timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { ...options, signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).host}`);
    const text = await r.text();
    return text ? JSON.parse(text) : null;
  } finally { clearTimeout(timer); }
}

module.exports = { sendJson, readBody, fetchJson };
