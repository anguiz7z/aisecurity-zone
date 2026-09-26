// Fails the build if any chapter number a reader can see points at a chapter
// that does not exist.
//
// Why this exists: the July move to an eight-Part IA renumbered every chapter,
// and relabel-xrefs.mjs (which only ever looked at markdown-LINK syntax, and
// until now only at Parts I-IV) could not see numbers written in plain prose,
// code blocks, Mermaid labels or job-card markup. Those kept the retired 4-Part
// numbers - "Map the cloud (I.4)" landing on Adversarial ML - and nothing
// caught it. This guard scans the visible text of every page for a chapter
// token (I.1 ... VIII.6) and checks it against nav.mjs.
//
// It only checks EXISTENCE, not whether the number is the *right* chapter for
// the sentence (that needs a human). A dead number is always a bug; a live
// number in the wrong place is a content review. Catching the dead class is
// what stops a renumber from silently shipping lies again.
//
//   node scripts/check-chapter-refs.mjs   exit 1 if any visible number is dead
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { CHAPTERS } from '../src/nav.mjs';

const ROOT = 'src/content/docs';
const valid = new Set(Object.values(CHAPTERS).filter((c) => c.num).map((c) => c.num));

const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};

// A chapter token: a Roman numeral I-VIII, a dot, a number, optional letter.
// Not preceded by a word char, a dot or a slash (so file paths, decimals and
// "AV:N" style vectors do not match), and the numeral is a whole token.
const TOKEN = /(?<![A-Za-z0-9./-])((?:VIII|VII|VI|IV|V|I{1,3})\.\d{1,2}[a-z]?)(?![\d.])/g;

let dead = 0;
const hits = [];
for (const f of walk(ROOT)) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  // by-id.md is generated and validated by build-index.mjs.
  if (rel === 'reference/by-id.md') continue;
  const src = readFileSync(f, 'utf8');
  src.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(TOKEN)) {
      if (!valid.has(m[1])) {
        dead++;
        hits.push(`${rel}:${i + 1}  ${m[1]}  | ${line.trim().slice(0, 90)}`);
      }
    }
  });
}

if (dead) {
  console.error(`check-chapter-refs: ${dead} reference(s) to a chapter number that does not exist in src/nav.mjs:`);
  for (const h of hits) console.error('  ' + h);
  console.error('Fix the number, or if a chapter was renamed, update the citation. See the 8-Part scheme in src/nav.mjs.');
  process.exit(1);
}
console.log(`check-chapter-refs: clean - every visible chapter number resolves (${valid.size} chapters).`);
