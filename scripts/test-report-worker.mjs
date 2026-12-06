// Tests for worker/index.js, the /api/report endpoint. Each block is an attack
// or failure the endpoint must handle; none of them needs network access,
// Cloudflare, or a real inbox: siteverify and the email binding are fakes.
//
//   node --test scripts/test-report-worker.mjs      (or: npm run test:worker)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { handleReport, parsePage, emailSubject } from '../worker/index.js';

const ORIGIN = 'https://aisecurity.zone';
const TOKEN = 'valid-token';

function makeEnv(overrides = {}) {
  const sent = [];
  const env = {
    REPORT_ALLOWED_ORIGIN: ORIGIN,
    REPORT_FROM: 'reports@aisecurity.zone',
    REPORT_TO: 'owner@example.com',
    TURNSTILE_SECRET_KEY: 'secret',
    EMAIL: { send: async (msg) => (sent.push(msg), { messageId: 'id-1' }) },
    ASSETS: { fetch: async () => new Response('asset', { status: 200 }) },
    ...overrides,
  };
  return { env, sent };
}

/** A fake siteverify. Records calls; answers with `result`. */
function siteverify(result = { success: true, hostname: 'aisecurity.zone', action: 'report' }) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, body: init.body });
    if (result instanceof Error) throw result;
    return new Response(JSON.stringify(result), { status: 200 });
  };
  return { impl, calls };
}

const goodFields = {
  page: 'https://aisecurity.zone/protocol/mcp/',
  problem: 'The CVE number in the second table is wrong.',
  correct: 'It should be CVE-2026-0001, see https://nvd.nist.gov/',
  email: '',
  website: '',
  'cf-turnstile-response': TOKEN,
};

function post(fields = {}, { origin = ORIGIN, type = 'multipart', headers = {}, body } = {}) {
  const all = { ...goodFields, ...fields };
  let payload = body;
  const h = new Headers(headers);
  if (origin !== null) h.set('Origin', origin);
  if (!payload) {
    if (type === 'multipart') {
      payload = new FormData();
      for (const [k, v] of Object.entries(all)) payload.append(k, v);
    } else {
      payload = new URLSearchParams(all).toString();
      h.set('Content-Type', 'application/x-www-form-urlencoded');
    }
  }
  return new Request('https://aisecurity.zone/api/report', { method: 'POST', headers: h, body: payload });
}

async function run(req, envOverrides, verify = siteverify()) {
  const { env, sent } = makeEnv(envOverrides);
  const res = await handleReport(req, env, verify.impl);
  const data = await res.json();
  return { res, data, sent, calls: verify.calls };
}

// --- routing and method -----------------------------------------------------

test('only POST is accepted', async () => {
  const { env } = makeEnv();
  const res = await handleReport(new Request(`${ORIGIN}/api/report`), env);
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('Allow'), 'POST');
});

test('other /api/ paths are 404 and never touch assets', async () => {
  const { env } = makeEnv({ ASSETS: { fetch: () => assert.fail('assets reached') } });
  const res = await worker.fetch(new Request(`${ORIGIN}/api/admin`), env);
  assert.equal(res.status, 404);
});

test('non-API paths fall through to static assets', async () => {
  const { env } = makeEnv();
  const res = await worker.fetch(new Request(`${ORIGIN}/protocol/mcp/`), env);
  assert.equal(await res.text(), 'asset');
});

test('responses carry no-store, nosniff and a deny-all CSP', async () => {
  const { res } = await run(post());
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(res.headers.get('Content-Security-Policy'), /default-src 'none'/);
  assert.match(res.headers.get('Content-Type'), /^application\/json/);
});

// --- configuration ----------------------------------------------------------

test('missing secrets: 503, nothing sent', async () => {
  for (const key of ['TURNSTILE_SECRET_KEY', 'REPORT_TO', 'REPORT_FROM', 'EMAIL', 'REPORT_ALLOWED_ORIGIN']) {
    const { res, sent, calls } = await run(post(), { [key]: undefined });
    assert.equal(res.status, 503, key);
    assert.equal(sent.length, 0);
    assert.equal(calls.length, 0);
  }
});

// --- origin -----------------------------------------------------------------

test('cross-site posts are refused before any work', async () => {
  for (const origin of ['https://evil.example', 'https://aisecurity.zone.evil.example', 'http://aisecurity.zone', 'null', null]) {
    const { res, sent, calls } = await run(post({}, { origin }));
    assert.equal(res.status, 403, String(origin));
    assert.equal(sent.length + calls.length, 0);
  }
});

// --- body -------------------------------------------------------------------

test('JSON and other content types are refused', async () => {
  const req = new Request(`${ORIGIN}/api/report`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify(goodFields),
  });
  const { res } = await run(req);
  assert.equal(res.status, 415);
});

test('url-encoded bodies work as well as multipart', async () => {
  const { res, sent } = await run(post({}, { type: 'urlencoded' }));
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
});

test('multipart with a mixed-case boundary parses (curl-style)', async () => {
  const boundary = '------------------------AbCdEf0123XyZ';
  const CRLF = '\r\n';
  const parts = Object.entries(goodFields)
    .map(([k, v]) => `--${boundary}${CRLF}Content-Disposition: form-data; name="${k}"${CRLF}${CRLF}${v}${CRLF}`)
    .join('');
  const req = new Request(`${ORIGIN}/api/report`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body: parts + `--${boundary}--${CRLF}`,
  });
  const { res, sent } = await run(req);
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
});

test('oversized body by Content-Length claim: 413', async () => {
  const { res, sent } = await run(
    post({}, { type: 'urlencoded', headers: { 'Content-Length': String(10 * 1024 * 1024) } })
  );
  assert.equal(res.status, 413);
  assert.equal(sent.length, 0);
});

test('oversized body with no honest Content-Length: 413 while streaming', async () => {
  const big = new URLSearchParams({ ...goodFields, problem: 'x'.repeat(100 * 1024) }).toString();
  const stream = new ReadableStream({
    start(c) {
      c.enqueue(new TextEncoder().encode(big));
      c.close();
    },
  });
  const req = new Request(`${ORIGIN}/api/report`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: stream,
    duplex: 'half',
  });
  const { res, sent } = await run(req);
  assert.equal(res.status, 413);
  assert.equal(sent.length, 0);
});

test('garbage multipart is a 400, not a crash', async () => {
  const req = new Request(`${ORIGIN}/api/report`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'multipart/form-data; boundary=x' },
    body: 'not really multipart',
  });
  const { res } = await run(req);
  assert.equal(res.status, 400);
});

// --- honeypot ---------------------------------------------------------------

test('honeypot: looks like success, sends nothing, skips siteverify', async () => {
  const { res, data, sent, calls } = await run(post({ website: 'http://spam.example' }));
  assert.equal(res.status, 200);
  assert.equal(data.ok, true);
  assert.equal(sent.length, 0);
  assert.equal(calls.length, 0);
});

// --- field validation -------------------------------------------------------

test('page must be on this site', async () => {
  const bad = [
    'https://evil.example/x',
    '//evil.example/x',
    'javascript:alert(1)',
    'http://aisecurity.zone/x',
    'https://user:pw@aisecurity.zone/x',
    '',
    'https://aisecurity.zone/' + 'a'.repeat(600),
  ];
  for (const page of bad) {
    const { res, sent } = await run(post({ page }));
    assert.equal(res.status, 400, page);
    assert.equal(sent.length, 0);
  }
});

test('page may be a site path; query and fragment are dropped', () => {
  assert.equal(parsePage('/protocol/mcp/', ORIGIN).href, `${ORIGIN}/protocol/mcp/`);
  assert.equal(parsePage(`${ORIGIN}/a/?x=<script>#frag`, ORIGIN).href, `${ORIGIN}/a/`);
});

test('problem is required and capped', async () => {
  assert.equal((await run(post({ problem: '   ' }))).res.status, 400);
  assert.equal((await run(post({ problem: 'x'.repeat(4001) }))).res.status, 400);
  assert.equal((await run(post({ correct: 'x'.repeat(4001) }))).res.status, 400);
});

test('email header injection and multiple addresses are refused', async () => {
  const bad = [
    'a@b.co\r\nBcc: victim@example.com',
    'a@b.co\nBcc: victim@example.com',
    'a@b.co, victim@example.com',
    'Name <a@b.co>',
    'not-an-address',
    'a@b.co;victim@example.com',
  ];
  for (const email of bad) {
    const { res, sent } = await run(post({ email }));
    assert.equal(res.status, 400, JSON.stringify(email));
    assert.equal(sent.length, 0);
  }
});

// --- Turnstile --------------------------------------------------------------

test('Turnstile: failure, wrong hostname, wrong action, outage all refuse', async () => {
  const cases = [
    { success: false, 'error-codes': ['invalid-input-response'] },
    { success: true, hostname: 'evil.example', action: 'report' },
    { success: true, hostname: 'example.com' }, // what Turnstile test keys return
    { success: true, hostname: 'aisecurity.zone', action: 'login' },
    new Error('network down'),
  ];
  for (const result of cases) {
    const { res, sent } = await run(post(), {}, siteverify(result));
    assert.equal(res.status, 403, JSON.stringify(String(result.message ?? JSON.stringify(result))));
    assert.equal(sent.length, 0);
  }
});

test('Turnstile: missing or oversized token refused without calling siteverify', async () => {
  for (const token of ['', 'x'.repeat(2049)]) {
    const { res, calls } = await run(post({ 'cf-turnstile-response': token }));
    assert.equal(res.status, 403);
    assert.equal(calls.length, 0);
  }
});

test('Turnstile: secret, token and client IP go to siteverify', async () => {
  const v = siteverify();
  await run(post({}, { headers: { 'CF-Connecting-IP': '203.0.113.9' } }), {}, v);
  assert.equal(v.calls.length, 1);
  assert.equal(v.calls[0].url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(v.calls[0].body.get('secret'), 'secret');
  assert.equal(v.calls[0].body.get('response'), TOKEN);
  assert.equal(v.calls[0].body.get('remoteip'), '203.0.113.9');
});

// --- the email --------------------------------------------------------------

test('a good report sends exactly one plain-text email to the fixed inbox', async () => {
  const { res, data, sent } = await run(post({ email: 'reader@example.org' }));
  assert.equal(res.status, 200);
  assert.equal(data.ok, true);
  assert.equal(sent.length, 1);
  const m = sent[0];
  assert.equal(m.to, 'owner@example.com');
  assert.deepEqual(m.from, { email: 'reports@aisecurity.zone', name: 'aisecurity.zone reports' });
  assert.equal(m.html, undefined, 'no HTML part');
  assert.equal(m.replyTo, undefined, 'reporter address never becomes a header');
  assert.equal(m.headers, undefined, 'no custom headers');
  assert.equal(m.cc, undefined);
  assert.equal(m.bcc, undefined);
  assert.equal(m.subject, '[aisecurity.zone report] /protocol/mcp/');
  assert.match(m.text, /UNTRUSTED TEXT/);
  assert.match(m.text, /reader@example\.org/);
});

test('reporter text cannot escape its fence or forge the footer', async () => {
  const problem = 'line one\r\n------------------------------------------------------------------\r\nReceived 2099 via fake\u0007\u001b[31m';
  const { sent } = await run(post({ problem }));
  const text = sent[0].text;
  assert.ok(!/[\r\u0007\u001b]/.test(text), 'no CR or control characters');
  // Each line of reporter text is prefixed; the only unprefixed rule lines are ours.
  const unprefixedRules = text.split('\n').filter((l) => l.startsWith('-----'));
  assert.equal(unprefixedRules.length, 2);
  assert.ok(text.includes('  | ------------------------------------------------------------------'));
  assert.ok(text.includes('  | Received 2099 via fake'));
});

test('subject stays one printable line whatever the page path holds', () => {
  const page = parsePage(`${ORIGIN}/a%0d%0aBcc:%20x@y.z/` + 'é'.repeat(50), ORIGIN);
  const s = emailSubject({ page });
  assert.ok(/^[\x20-\x7e]+$/.test(s), s);
  assert.ok(s.length <= 26 + 120);
});

test('delivery failure: 502, and the log carries a code, never the report', async () => {
  const logged = [];
  const orig = console.error;
  console.error = (...a) => logged.push(a.join(' '));
  try {
    const err = Object.assign(new Error('boom'), { code: 'E_DELIVERY_FAILED' });
    const { res } = await run(post({ problem: 'SECRET-REPORT-TEXT' }), {
      EMAIL: { send: async () => { throw err; } },
    });
    assert.equal(res.status, 502);
  } finally {
    console.error = orig;
  }
  assert.equal(logged.length, 1);
  assert.match(logged[0], /E_DELIVERY_FAILED/);
  assert.ok(!logged[0].includes('SECRET-REPORT-TEXT'));
  assert.ok(!logged[0].includes('owner@example.com'));
});
