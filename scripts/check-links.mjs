// Fails on any internal href in the built site that does not resolve to a real
// page or asset. Run after `astro build`, against dist/.
//
//   npm run build && node scripts/check-links.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2] ?? 'dist';

const rel = (p) => '/' + path.relative(ROOT, p).split(path.sep).join('/');

const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : o.push(p);
  }
  return o;
};

const files = walk(ROOT);
const pages = new Set();
const assets = new Set();
for (const f of files) {
  const r = rel(f);
  assets.add(r);
  if (f.endsWith(path.sep + 'index.html')) pages.add(r.slice(0, -'index.html'.length));
  else if (f.endsWith('.html')) pages.add(r);
}

const HREF = /href="(\/[^"#?]*)/g;
const bad = [];
for (const f of files) {
  if (!f.endsWith('.html')) continue;
  const html = readFileSync(f, 'utf8');
  let m;
  while ((m = HREF.exec(html))) {
    const u = m[1];
    if (pages.has(u) || assets.has(u) || pages.has(u + '/') || pages.has(u.replace(/\/$/, '') + '/')) continue;
    bad.push([rel(f), u]);
  }
}

console.log(`pages: ${pages.size}`);
console.log(`broken links: ${bad.length}`);
for (const line of [...new Set(bad.map((b) => `${b[0]}  ->  ${b[1]}`))].slice(0, 60)) {
  console.error(`  ${line}`);
}
if (bad.length) process.exit(1);
