// Harvests the identifier index and llms.txt out of the prose. Nothing here is
// hand-written data: the book already names hundreds of practitioner identifiers
// (OWASP LLM/ASI/MCP Top 10, MITRE ATLAS techniques, CVEs), and a reader who
// arrives holding one of them had no page to land on.
//
// Run by `prebuild`, so it cannot be forgotten and cannot drift from the prose.
//   node scripts/build-index.mjs
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { CHAPTERS } from '../src/nav.mjs';
import { slug as githubSlug } from 'github-slugger';

const ROOT = 'src/content/docs';
const GENERATED = path.join(ROOT, 'reference', 'by-id.md');

const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};
const slugOf = (f) =>
  path.relative(ROOT, f).replace(/\\/g, '/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
// Starlight slugs headings with github-slugger, which keeps every hyphen and
// space ("A - B" becomes "a---b"). A home-made slug that collapsed them sent
// ten by-id links to an OWASP MCP Top 10 anchor that did not exist.
const anchor = (s) => githubSlug(s.replace(/[`*]/g, ''));

const FAMILIES = [
  { key: 'llm', label: 'OWASP Top 10 for LLM Applications', re: /\b(?:LLM0[1-9]|LLM10)\b/g },
  { key: 'asi', label: 'OWASP Agentic Security Initiative (ASI) Top 10', re: /\b(?:ASI0[1-9]|ASI10)\b/g },
  { key: 'mcp', label: 'OWASP MCP Top 10', re: /\b(?:MCP0[1-9]|MCP10)\b/g },
  { key: 'atlas', label: 'MITRE ATLAS techniques', re: /\bAML\.T\d{4}(?:\.\d{3})?\b/g },
  { key: 'cve', label: 'CVEs referenced', re: /\bCVE-\d{4}-\d{4,7}\b/g },
];

// ATLAS has no canonical | ID | Name | table in the book, but the author already
// writes the name beside the id, in four shapes. Harvest all four and take the
// most-voted name per id; anything that stays unresolved renders as "-" and
// still links out to ATLAS, so a gap is visible rather than guessed at.
const NAME = `[A-Z][A-Za-z0-9 :/'-]{3,55}`;
const GLOSSES = [
  new RegExp('`(AML\\.T\\d{4}(?:\\.\\d{3})?) +(' + NAME + ')`', 'g'), // `AML.T0010 AI Supply Chain Compromise`
  new RegExp('(AML\\.T\\d{4}(?:\\.\\d{3})?)`? *\\((' + NAME + ')\\)', 'g'), // AML.T0054 (LLM Jailbreak)
  new RegExp('(AML\\.T\\d{4}(?:\\.\\d{3})?)`? *= *(' + NAME + ')', 'g'), // `AML.T0051` = LLM Prompt Injection
  new RegExp('(AML\\.T\\d{4}(?:\\.\\d{3})?)\\]\\([^)]*\\) *\\*(' + NAME + ')\\*', 'g'), // [AML.T0051](...) *LLM Prompt Injection*
];

const files = walk(ROOT).filter((f) => path.resolve(f) !== path.resolve(GENERATED));
const titles = new Map();
for (const f of files) {
  const m = readFileSync(f, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const t = m && m[1].match(/^title:\s*(.*)$/m);
  titles.set(slugOf(f), t ? t[1].trim().replace(/^["']|["']$/g, '') : slugOf(f));
}
const label = (s) => (CHAPTERS[s]?.num ? `${CHAPTERS[s].num} · ${CHAPTERS[s].title}` : titles.get(s) ?? s);

const index = new Map();
const gloss = new Map(); // id -> Map(name -> votes)
const rec = (id, fam) => {
  if (!index.has(id)) index.set(id, { id, fam, name: null, def: null, refs: new Map() });
  return index.get(id);
};

for (const f of files) {
  const slug = slugOf(f);
  const src = readFileSync(f, 'utf8');
  let h = null;

  for (const re of GLOSSES) {
    re.lastIndex = 0;
    let g;
    while ((g = re.exec(src))) {
      // "LLM Jailbreak, multi-turn subtechnique" -> "LLM Jailbreak"
      const name = g[2].split(/[;,]/)[0].trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
      if (name.length < 5) continue;
      if (!gloss.has(g[1])) gloss.set(g[1], new Map());
      const v = gloss.get(g[1]);
      v.set(name, (v.get(name) ?? 0) + 1);
    }
  }

  for (const line of src.split(/\r?\n/)) {
    const hm = line.match(/^#{2,3}\s+(.*)$/);
    if (hm) h = hm[1].replace(/[`*]/g, '').trim();
    const row = line.match(/^\|\s*`?([A-Z][A-Za-z0-9.\-]*)`?\s*\|\s*([^|]+?)\s*\|/);

    for (const fam of FAMILIES) {
      fam.re.lastIndex = 0;
      let m;
      while ((m = fam.re.exec(line))) {
        const r = rec(m[0], fam.key);
        if (!r.refs.has(slug)) r.refs.set(slug, h);
        // A canonical "| ID | Name |" table row is the definition site.
        if (row && row[1] === m[0] && !r.name) {
          r.name = row[2].replace(/[`*]/g, '').trim();
          r.def = slug + '/' + (h ? '#' + anchor(h) : '');
        }
      }
    }
    // Combined range rows, e.g. | ASI08-10 | Cascading Failures · Human-Agent Trust · Rogue Agents |
    if (row) {
      const rg = row[1].match(/^([A-Z]+)(\d+)-(\d+)$/);
      if (rg) {
        const names = row[2].split('·').map((s) => s.replace(/[`*]/g, '').trim());
        for (let i = +rg[2], k = 0; i <= +rg[3]; i++, k++) {
          const rr = rec(rg[1] + String(i).padStart(2, '0'), rg[1].toLowerCase());
          rr.name ??= names[k] ?? null;
          rr.def ??= slug + '/' + (h ? '#' + anchor(h) : '');
        }
      }
    }
  }
}

// ATLAS ids the book cites but never names in a shape the harvest above can read
// (a bare id in a table, or a name that sits outside the code span). The `:` rows
// are the book's own short descriptions of a sub-technique; the base-technique
// rows are the verified ATLAS v2026.09 titles. Either way the ATLAS link on each
// row is the authority. Applied only as a fallback, after the prose harvest.
const HARDCODED_NAMES = {
  'AML.T0051.000': 'LLM Prompt Injection: direct',
  'AML.T0051.001': 'LLM Prompt Injection: indirect',
  'AML.T0080': 'AI Agent Context Poisoning',
  'AML.T0129': 'Triggers in Multimodal Inputs',
};

for (const [id, votes] of gloss) {
  const r = index.get(id);
  if (r && !r.name) r.name = [...votes].sort((a, b) => b[1] - a[1])[0][0];
}
for (const [id, name] of Object.entries(HARDCODED_NAMES)) {
  const r = index.get(id);
  if (r && !r.name) r.name = name;
}

const esc = (s) => String(s).replace(/\|/g, '\\|');
const CAP = 6; // keep the "also covered in" cell readable on a phone

let md = `---
title: "Index by risk ID"
description: "Every OWASP LLM, Agentic (ASI) and MCP Top 10 id, MITRE ATLAS technique and CVE the playbook covers - with the chapter that defines it and every chapter that uses it."
tableOfContents: false
prev: false
next: false
editUrl: false
---

<!-- GENERATED by scripts/build-index.mjs - do not edit by hand. -->

**Type in the identifier you already have.** A scanner output, a finding id, a chapter reference. This page lists every one the playbook covers, the chapter that defines it, and the other chapters that use it. Anchors are stable, so \`/reference/by-id/#ASI06\` is a link you can paste into a ticket.

`;

let total = 0;
for (const fam of FAMILIES) {
  const rows = [...index.values()]
    .filter((r) => r.fam === fam.key)
    .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  if (!rows.length) continue;
  total += rows.length;
  // Three columns, not four. Four columns of dense link text in a 720px measure
  // squeezed "Defined in" to 137px and broke every chapter title across five
  // lines. The defining chapter is still distinguished - it is bold and first.
  md += `## ${fam.label}\n\n| ID | What it is | Covered in |\n| --- | --- | --- |\n`;
  for (const r of rows) {
    // A canonical "| ID | Name |" table is the definition site where one exists;
    // otherwise the first chapter that mentions the id is the closest thing.
    const href = r.def ?? [...r.refs.keys()][0] + '/';
    const defSlug = href.split('#')[0].replace(/\/$/, '');
    const others = [...r.refs.keys()].filter((s) => s !== defSlug);
    const also = others.length
      ? others.slice(0, CAP).map((s) => `[${label(s)}](/${s}/)`).join(' · ') +
        (others.length > CAP ? ` · +${others.length - CAP} more` : '')
      : '-';
    // Always point at the authority for the two families the book does not own.
    const src =
      fam.key === 'cve'
        ? ` <a href="https://nvd.nist.gov/vuln/detail/${r.id}">NVD ↗</a>`
        : fam.key === 'atlas'
          ? ` <a href="https://atlas.mitre.org/techniques/${r.id}">ATLAS ↗</a>`
          : '';
    const covered = [`**[${label(defSlug)}](/${href})**`, also === '-' ? null : also]
      .filter(Boolean)
      .join(' · ');
    // The home page search box invites "MCP07, LLM01, a CVE", so an identifier
    // search should land here first. Weight only the id cell: it boosts exact id
    // queries without pulling this page into ordinary topic searches.
    md += `| <span id="${r.id}" data-pagefind-weight="10">\`${r.id}\`</span> | ${esc(r.name ?? '-')}${src} | ${covered} |\n`;
  }
  md += '\n';
}

mkdirSync(path.dirname(GENERATED), { recursive: true });
writeFileSync(GENERATED, md);

// llms.txt - a flat, human- and machine-readable index of every page.
// Only pages that exist on disk. The sidebar can name a route before its file is
// written, and publishing that as a live URL would put 404s in the one file whose
// entire job is to be a trustworthy index.
// by-id.md is excluded from `files` so it cannot index itself, but it is about
// to exist, so it belongs in llms.txt.
const onDisk = new Set([...files.map(slugOf), 'reference/by-id']);
const missing = [];
const lines = ['# The AI Security Playbook - aisecurity.zone', ''];
for (const c of Object.values(CHAPTERS)) {
  if (!onDisk.has(c.slug) && c.slug !== '') {
    missing.push(c.link);
    continue;
  }
  // Eight pages are titled "Overview". On their own in a flat list that says
  // nothing, so give each one its Part.
  const name = c.num ? `${c.num} · ${c.title}` : c.kind === 'overview' && c.part ? `Part ${c.part} · ${c.partLabel} - overview` : c.title;
  lines.push(`- [${name}](https://aisecurity.zone${c.link})`);
}
mkdirSync('public', { recursive: true });
writeFileSync('public/llms.txt', lines.join('\n') + '\n');

// A chapter's name is read from the nav by the sidebar, the chip, PartIndex,
// llms.txt, by-id and every cross-reference, but the H1 and the OG card read the
// frontmatter. Drift between the two is invisible to every other check and very
// visible to a reader who clicks "[IV.2 · Model Context Protocol]" and lands on
// something else. Fail the build instead.
const drift = [];
for (const c of Object.values(CHAPTERS)) {
  if (!c.num) continue;
  const fmTitle = titles.get(c.slug);
  if (fmTitle && fmTitle !== c.title) drift.push(`${c.num}  nav="${c.title}"  frontmatter="${fmTitle}"`);
}
if (drift.length) {
  console.error(`${drift.length} chapter title(s) disagree between src/nav.mjs and their frontmatter:`);
  for (const d of drift) console.error('  ' + d);
  process.exit(1);
}

const named = [...index.values()].filter((r) => r.fam !== 'cve' && !r.name).map((r) => r.id);
console.log(`by-id: ${total} identifiers - llms.txt: ${lines.length - 2} pages`);
if (named.length) console.log(`  no name resolved for: ${named.join(', ')}`);
if (missing.length) {
  console.log(`  ${missing.length} sidebar route(s) have no file yet, omitted from llms.txt:`);
  for (const m of missing) console.log(`    ${m}`);
}
