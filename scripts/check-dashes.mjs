// Fails on any em dash (—) or en dash (–) anywhere in the book's content.
// House style uses a spaced hyphen instead - see CONTRIBUTING.md. This used to
// be a one-off grep run by hand before every push; it is a real script now so
// CI enforces it on every pull request instead of relying on someone remembering.
//
//   node scripts/check-dashes.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'src/content/docs';
const DASH = /[—–]/;

const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};

let hits = 0;
for (const f of walk(ROOT)) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (DASH.test(line)) {
      hits++;
      console.error(`  ${rel}:${i + 1}  ${line.trim().slice(0, 100)}`);
    }
  });
}

if (hits) {
  console.error(`\n${hits} em/en dash occurrence(s). House style is a spaced hyphen " - ".`);
  process.exit(1);
}
console.log('dashes: none');
