// Static formatting audit over the source and the build.
//
// Written after a first table column was allowed to eat 547px of an 800px table
// because a CSS rule sized it to its longest cell. That class of defect is
// measurable, so it should be measured rather than noticed in a screenshot.
//
//   node scripts/audit-format.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'src/content/docs';
const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

const findings = [];
const add = (kind, file, detail) => findings.push({ kind, file, detail });

for (const f of walk(ROOT)) {
  const name = rel(f);
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  // --- frontmatter ---
  if (!fm) add('no-frontmatter', name, 'file does not start with a frontmatter block');
  else {
    if (!/^title:/m.test(fm[1])) add('no-title', name, 'frontmatter has no title');
    if (!/^description:/m.test(fm[1])) add('no-description', name, 'frontmatter has no description');
    const d = fm[1].match(/^description:\s*(.*)$/m)?.[1] ?? '';
    if (d && d.replace(/^["']|["']$/g, '').length > 300)
      add('long-description', name, `${d.length} chars, search engines truncate near 160`);
  }

  // --- heading structure ---
  // A shell comment inside a fenced block looks exactly like an h1, so track the
  // fences. The first version of this check reported 455 phantom headings.
  const inFence = new Array(lines.length).fill(false);
  let fenceOpen = false;
  lines.forEach((l, i) => {
    if (/^\s*```/.test(l)) { fenceOpen = !fenceOpen; inFence[i] = true; return; }
    inFence[i] = fenceOpen;
  });

  // Frontmatter is YAML, where "#" starts a comment, not a heading.
  const fmEnd = fm ? fm[0].split('\n').length : 0;

  let prev = 1;
  lines.forEach((l, i) => {
    if (inFence[i] || i < fmEnd) return;
    const m = l.match(/^(#{1,6})\s+(.+)$/);
    if (!m) return;
    const lvl = m[1].length;
    if (lvl === 1) add('h1-in-body', name, `line ${i + 1}: "${m[2].slice(0, 50)}" (the title comes from frontmatter)`);
    if (lvl > prev + 1) add('heading-jump', name, `line ${i + 1}: h${prev} -> h${lvl} at "${m[2].slice(0, 40)}"`);
    prev = lvl;
  });

  // --- asides ---
  const opens = (src.match(/^:::[a-z]+/gm) ?? []).length;
  const closes = (src.match(/^:::\s*$/gm) ?? []).length;
  if (opens !== closes) add('unbalanced-aside', name, `${opens} opened, ${closes} closed`);

  // --- tables: the shape that caused the bug ---
  let tbl = null;
  const flush = () => {
    if (!tbl) return;
    const wide = tbl.max > 120;
    // A table whose FIRST column is short but whose later columns are long is the
    // shape that reads worst: the eye expects the first column to be the label.
    if (tbl.cols >= 4 && wide)
      add('dense-table', name, `line ${tbl.line}: ${tbl.cols} columns, longest cell ${tbl.max} chars`);
    if (tbl.max > 400)
      add('paragraph-in-table', name, `line ${tbl.line}: longest cell ${tbl.max} chars - this is prose, not a table`);
    tbl = null;
  };
  lines.forEach((l, i) => {
    if (l.trimStart().startsWith('|')) {
      const cells = l.split('|').slice(1, -1).map((c) => c.trim());
      if (/^[-: ]+$/.test(cells.join(''))) return;
      if (!tbl) tbl = { line: i + 1, cols: cells.length, max: 0, rows: 0 };
      tbl.max = Math.max(tbl.max, ...cells.map((c) => c.length));
      tbl.rows++;
    } else flush();
  });
  flush();

  // --- code blocks ---
  const fences = [...src.matchAll(/^```(\w*)/gm)];
  if (fences.length % 2 !== 0) add('unbalanced-fence', name, `${fences.length} fences, expected an even number`);
  // The opening fence may carry a title (```bash title="..."); without allowing
  // for it, a titled block's closing fence was read as an opening one and the
  // prose between two blocks was measured as "code".
  for (const m of src.matchAll(/^```[a-z]*[^\n]*\n([\s\S]*?)^```/gm)) {
    const longest = Math.max(0, ...m[1].split('\n').map((l) => l.length));
    if (longest > 110)
      add('long-code-line', name, `${longest} chars - wraps awkwardly in a 50rem column`);
  }

  // --- prose ---
  if (fm) {
    // MDX comments ({/* ... */}) are notes for editors, not page content, so they
    // cannot be the opening line a reader sees.
    const body = src.slice(fm[0].length).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').trimStart();
    const firstLine = body.split('\n').find((l) => l.trim() && !l.startsWith(':::') && !l.startsWith('import'));
    if (firstLine && !/^\*\*/.test(firstLine.trim()) && !firstLine.startsWith('<'))
      add('no-bold-thesis', name, 'page does not open with a bold one-sentence thesis');
  }
  if (/[—–]/.test(src)) add('em-dash', name, 'contains an em or en dash');
  if (/\b(colour|behaviour|organis|analyse|licence|centre)\b/i.test(src))
    add('british-spelling', name, (src.match(/\b(colour|behaviour|organis\w*|analyse|licence|centre)\b/i) ?? [])[0]);
}

const byKind = {};
for (const f of findings) (byKind[f.kind] ??= []).push(f);

const order = Object.keys(byKind).sort((a, b) => byKind[b].length - byKind[a].length);
console.log(`${findings.length} findings across ${walk(ROOT).length} pages\n`);
for (const k of order) {
  console.log(`${k}  (${byKind[k].length})`);
  for (const f of byKind[k].slice(0, 8)) console.log(`   ${f.file}  ${f.detail}`);
  if (byKind[k].length > 8) console.log(`   ... and ${byKind[k].length - 8} more`);
  console.log('');
}
