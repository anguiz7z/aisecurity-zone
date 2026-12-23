// Freshness check for the book's pages.
//
//   node scripts/check-freshness.mjs            fail if any page lacks lastReviewed (prebuild)
//   node scripts/check-freshness.mjs --report   print a Markdown report of pages whose
//                                               review is older than --days (default 90);
//                                               never fails (used by the weekly workflow)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'src/content/docs';
const args = process.argv.slice(2);
const report = args.includes('--report');
const di = args.indexOf('--days');
const DAYS = di >= 0 ? Number(args[di + 1]) : 90;
// Generated at build time; not a hand-written page.
const SKIP = new Set(['reference/by-id.md']);

const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};

const now = Date.now();
const missing = [];
const stale = [];
for (const f of walk(ROOT)) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  if (SKIP.has(rel)) continue;
  const fm = readFileSync(f, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const m = fm && fm[1].match(/^lastReviewed:\s*["']?(\d{4}-\d{2}-\d{2})/m);
  if (!m) { missing.push(rel); continue; }
  const age = Math.floor((now - Date.parse(m[1] + 'T00:00:00Z')) / 86400000);
  if (age > DAYS) stale.push([rel, m[1], age]);
}

// security.txt must carry an expiry date (RFC 9116), and an expired one tells a
// finder to ignore it. Say so in the weekly report a month ahead.
const SECURITY_TXT = 'public/.well-known/security.txt';
const expires = readFileSync(SECURITY_TXT, 'utf8').match(/^Expires:\s*(\S+)/m)?.[1];
const daysLeft = Math.floor((Date.parse(expires ?? '') - now) / 86400000);
const securityTxtDue = !(daysLeft > 30); // also true when the date is missing or unreadable

if (report) {
  if (securityTxtDue) {
    console.log(`## security.txt needs a new date\n\n\`${SECURITY_TXT}\` expires ${expires ?? '(no date found)'}. Check the contacts still work and move \`Expires\` forward by up to a year.\n`);
  }
  stale.sort((a, b) => b[2] - a[2]);
  console.log(`## Pages not reviewed in ${DAYS}+ days (${stale.length})\n`);
  if (!stale.length) console.log('None.');
  else {
    console.log('| Page | Last reviewed | Days |\n|---|---|---|');
    for (const [rel, d, age] of stale) console.log(`| \`${ROOT}/${rel}\` | ${d} | ${age} |`);
  }
  if (missing.length) {
    console.log(`\n## Pages with no lastReviewed date (${missing.length})\n`);
    for (const rel of missing) console.log(`- \`${ROOT}/${rel}\``);
  }
  process.exit(0);
}

if (missing.length) {
  console.error('Pages missing a `lastReviewed: YYYY-MM-DD` frontmatter field:');
  for (const rel of missing) console.error(`  ${rel}`);
  process.exit(1);
}
console.log(`freshness: ${stale.length} page(s) past ${DAYS} days (see --report)`);
