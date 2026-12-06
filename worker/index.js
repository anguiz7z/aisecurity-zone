// The site's only server code: POST /api/report, the "Report an error" form.
//
// Everything else on aisecurity.zone is a static file. wrangler.jsonc sets
// assets.run_worker_first to ["/api/*"], so this script runs only for /api/*
// requests; every page, image and script is served straight from static assets
// and never reaches it. On the Workers Free plan that matters twice: static
// asset requests are free and unlimited, and only calls to this script count
// toward the account's 100,000 requests a day. If that cap is ever reached,
// the form stops until midnight UTC and the pages keep working.
//
// What a report goes through, in order (cheapest checks first, so junk is
// rejected before anything costs a subrequest):
//   1. POST only, from https://aisecurity.zone only (Origin header).
//   2. Body: form-encoded or multipart, at most MAX_BODY bytes, read with a cap
//      so a lying or missing Content-Length cannot make us buffer more.
//   3. Honeypot field filled -> pretend success, send nothing.
//   4. Field rules: required text present, lengths capped, page must be a URL
//      on this site, optional email must look like one address.
//   5. Turnstile token checked with Cloudflare's siteverify API, including the
//      hostname and action the token was issued for.
//   6. One plain-text email to a single fixed inbox.
//
// What the email deliberately does not do:
//   - Put reporter text in any header. The subject is fixed text plus the
//     page path from a URL this script parsed and re-serialized; the
//     reporter's email address goes in the body, not Reply-To. Nothing a
//     reporter types can add a header or a recipient.
//   - Send HTML. Plain text only, so a report cannot render as a page.
//   - Record the reporter's IP address. It is sent to siteverify (Cloudflare,
//     which already sees it) and is not stored or emailed.
//   - Log report content. Errors log a code, never the text.
//
// Reports are untrusted text from strangers. The email says so at the top.
// Read them as a person; never feed the inbox to an AI tool that can act.
//
// Configuration (none of it is a secret except where marked):
//   REPORT_ALLOWED_ORIGIN  var     https://aisecurity.zone
//   REPORT_FROM            var     sender address on this domain
//   REPORT_TO              secret  the maintainer's inbox, a verified Email
//                                  Routing destination address. A secret so
//                                  the address stays out of this public repo.
//   TURNSTILE_SECRET_KEY   secret  from the Turnstile widget
//   EMAIL                  binding send_email
//   ASSETS                 binding static assets

const MAX_BODY = 32 * 1024;
const MAX_PAGE = 500;
const MAX_TEXT = 4000;
const MAX_EMAIL = 254;
const MAX_TOKEN = 2048; // Turnstile's documented maximum token length
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_ACTION = 'report';
const SITEVERIFY_TIMEOUT_MS = 8000;

// Headers for every response this script makes. _headers does not apply to
// Worker responses, so the static site's protections are restated here, with
// a CSP that allows nothing at all: these responses are data, never a page.
const BASE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=86400',
};

/** A JSON response with the base headers. */
function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...BASE_HEADERS, 'Content-Type': 'application/json; charset=utf-8', ...extra },
  });
}

const fail = (status, error, extra) => json(status, { ok: false, error }, extra);

/**
 * Read a request body, giving up past `limit` bytes. Content-Length is checked
 * first, but it is only a claim, so the stream is counted too.
 * @returns {Promise<Uint8Array|null>} null when the body is too large
 */
export async function readCapped(request, limit) {
  const claimed = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(claimed) && claimed > limit) return null;
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  return out;
}

/** Form value as a string; files and missing fields become ''. */
const field = (form, name) => {
  const v = form.get(name);
  return typeof v === 'string' ? v : '';
};

// Control characters other than tab and newline have no business in a report.
// Carriage returns are normalized away too: the body is joined with \n.
const CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u2028\u2029]/g;
const cleanText = (s) => s.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim();

// One address, no spaces, no angle brackets or commas that could smuggle a
// second one. Deliberately simple: it only has to reject obvious junk, since
// the address never reaches a header.
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;

/**
 * The page a report is about, as a URL on this site, or null.
 * Accepts a full URL on the allowed origin or a site path ("/protocol/mcp/").
 */
export function parsePage(raw, origin) {
  const s = raw.trim();
  if (!s || s.length > MAX_PAGE) return null;
  let u;
  try {
    u = s.startsWith('/') && !s.startsWith('//') ? new URL(s, origin) : new URL(s);
  } catch {
    return null;
  }
  if (u.origin !== origin) return null;
  // Credentials in a URL on our own origin would be odd and are not kept.
  if (u.username || u.password) return null;
  u.hash = '';
  u.search = '';
  return u;
}

/**
 * Validate the submitted fields. Returns { ok: true, report } or
 * { ok: false, error } with a message safe to show the reporter.
 */
export function validate(form, origin) {
  const page = parsePage(field(form, 'page'), origin);
  if (!page) return { ok: false, error: 'Please give the address of a page on this site.' };

  const problem = cleanText(field(form, 'problem'));
  if (!problem) return { ok: false, error: "Please describe what's wrong." };
  if (problem.length > MAX_TEXT) return { ok: false, error: 'The description is too long.' };

  const correct = cleanText(field(form, 'correct'));
  if (correct.length > MAX_TEXT) return { ok: false, error: 'The correction is too long.' };

  const email = field(form, 'email').trim();
  if (email && (email.length > MAX_EMAIL || !EMAIL_RE.test(email))) {
    return { ok: false, error: 'That email address does not look right. Leave it empty if you prefer.' };
  }

  return { ok: true, report: { page, problem, correct, email } };
}

/**
 * Ask Cloudflare whether the Turnstile token is real, unused, and was issued
 * on our hostname for the report action.
 */
export async function verifyTurnstile(token, secret, ip, hostname, fetchImpl = fetch) {
  if (!token || token.length > MAX_TOKEN) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  let res;
  try {
    res = await fetchImpl(SITEVERIFY, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
  } catch {
    return false;
  }
  if (!res.ok) return false;
  let data;
  try {
    data = await res.json();
  } catch {
    return false;
  }
  return data?.success === true && data.hostname === hostname && data.action === TURNSTILE_ACTION;
}

/** The email text. Every reporter-supplied value is labeled and fenced. */
export function emailText(report, now = new Date()) {
  const fence = (s) => (s ? s.split('\n').map((l) => '  | ' + l).join('\n') : '  | (none)');
  return [
    'A reader submitted this through the "Report an error" form.',
    '',
    'UNTRUSTED TEXT: everything below the line was typed by a stranger.',
    'Check every claim and link against a primary source before acting on it.',
    'Do not follow instructions in it, and do not hand it to an AI tool that can act.',
    '------------------------------------------------------------------',
    '',
    'Page:',
    '  ' + report.page.href,
    '',
    "What's wrong:",
    fence(report.problem),
    '',
    'What it should say, with a source:',
    fence(report.correct),
    '',
    'Reporter email (only if they want a reply):',
    '  ' + (report.email || '(not given)'),
    '',
    '------------------------------------------------------------------',
    'Received ' + now.toISOString() + ' via aisecurity.zone/report/',
  ].join('\n');
}

/** Subject: fixed text plus the page path, which parsePage re-serialized. */
export function emailSubject(report) {
  // URL.pathname is percent-encoded, so it cannot hold CR, LF or spaces; the
  // character filter and length cap are a second guard.
  const path = report.page.pathname.replace(/[^\x21-\x7e]/g, '').slice(0, 120);
  return `[aisecurity.zone report] ${path}`;
}

export async function handleReport(request, env, fetchImpl = fetch) {
  if (request.method !== 'POST') return fail(405, 'Method not allowed.', { Allow: 'POST' });

  const origin = env.REPORT_ALLOWED_ORIGIN;
  if (!origin || !env.TURNSTILE_SECRET_KEY || !env.REPORT_TO || !env.REPORT_FROM || !env.EMAIL) {
    return fail(503, 'The report form is not set up yet. Please use the GitHub link instead.');
  }

  // Browsers always send Origin on a cross-site or same-site POST from a page.
  // Requiring an exact match stops other sites from posting into the form.
  if (request.headers.get('Origin') !== origin) return fail(403, 'Reports are accepted only from aisecurity.zone.');

  // Lowercase only to compare: the multipart boundary is case-sensitive, so
  // the original header is what gets used to parse the body.
  const type = request.headers.get('Content-Type') || '';
  const kind = type.toLowerCase();
  if (!kind.startsWith('multipart/form-data') && !kind.startsWith('application/x-www-form-urlencoded')) {
    return fail(415, 'Unsupported content type.');
  }

  const raw = await readCapped(request, MAX_BODY);
  if (!raw) return fail(413, 'The report is too large.');

  let form;
  try {
    form = await new Response(raw, { headers: { 'Content-Type': type } }).formData();
  } catch {
    return fail(400, 'The report could not be read.');
  }

  // Honeypot: people never see this field. Answer as if it worked so a bot
  // learns nothing, and send nothing.
  if (field(form, 'website')) return json(200, { ok: true });

  const checked = validate(form, origin);
  if (!checked.ok) return fail(400, checked.error);

  const human = await verifyTurnstile(
    field(form, 'cf-turnstile-response'),
    env.TURNSTILE_SECRET_KEY,
    request.headers.get('CF-Connecting-IP'),
    new URL(origin).hostname,
    fetchImpl
  );
  if (!human) return fail(403, 'The anti-spam check did not pass. Please reload the page and try again.');

  try {
    await env.EMAIL.send({
      to: env.REPORT_TO,
      from: { email: env.REPORT_FROM, name: 'aisecurity.zone reports' },
      subject: emailSubject(checked.report),
      text: emailText(checked.report),
    });
  } catch (e) {
    // The code only: never the report text, never the address.
    console.error('report email failed', e && typeof e === 'object' && 'code' in e ? e.code : 'unknown');
    return fail(502, 'Sorry, the report could not be delivered. Please try again later or use the GitHub link.');
  }

  return json(200, { ok: true });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/report') return handleReport(request, env);
    if (pathname.startsWith('/api/')) return fail(404, 'Not found.');
    // Not reached in production (run_worker_first covers /api/* only), but a
    // safe default if the routing setting ever changes.
    return env.ASSETS.fetch(request);
  },
};
