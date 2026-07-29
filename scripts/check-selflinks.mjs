// Fails the build on a link that points at the page it is written on.
//
// The IA migration merged three chapters into other chapters. Wherever the host
// page had previously linked to the page being merged in, that link silently
// became a self-reference: "V.1 gave you the one-paragraph map" on the page that
// IS V.1. No other check catches this - the href resolves, the slug exists, and
// the cross-reference lint is satisfied because the target is real.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'src/content/docs';
const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};
const slugOf = (f) =>
  path.relative(ROOT, f).split(path.sep).join('/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');

let found = 0;
for (const f of walk(ROOT)) {
  const slug = slugOf(f);
  if (!slug) continue;
  const src = readFileSync(f, 'utf8');
  src.split('\n').forEach((line, i) => {
    // Only a bare link to the page's own root counts. An anchor into the same
    // page (#some-heading) is legitimate and is left alone.
    const re = new RegExp('\\]\\(/' + slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/\\)', 'g');
    const hits = line.match(re);
    if (hits) {
      found += hits.length;
      console.error(`  ${slug}:${i + 1}  links to itself`);
    }
  });
}

if (found) {
  console.error(`${found} self-referencing link(s). A page cannot send a reader to itself.`);
  process.exit(1);
}
console.log('self-links: none');
