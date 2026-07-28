// One-time information-architecture migration: four parts (Foundations, Offense,
// Defense, Govern) become eight system layers, and every numbered chapter gets a
// new slug and a new number.
//
// Why a script and not 56 hand edits: the numeral lives in link TEXT immediately
// beside a machine-readable href, so every rewrite is a join against the table
// below. Doing it by hand across 950 cross-references is where the errors live.
//
//   node scripts/migrate-ia.mjs            dry run, prints everything it would do
//   node scripts/migrate-ia.mjs --write    apply
//
// Order matters. Run this BEFORE swapping src/nav.mjs, because it reads the OLD
// nav to know nothing, and writes files the NEW nav expects to find.

import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, unlinkSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'src/content/docs';
const WRITE = process.argv.includes('--write');

// old slug -> [new slug, new number or null, new title or null]
// A null title means the existing frontmatter title is still correct.
// Titles matter: the sidebar, the chapter chip, PartIndex, llms.txt, by-id and
// every cross-reference read the nav label, while the H1 and the OG card read
// the frontmatter. Any drift between them is visible to a reader.
const MOVES = {
  'foundations/orientation': ['orientation', null, null],
  'govern/end-to-end-spine': ['walkthrough', null, 'One system, end to end'],

  'foundations/how-a-model-works': ['model/how-a-model-works', 'I.1', null],
  'foundations/how-models-are-shaped-and-deployed': ['model/shaping-a-model', 'I.2', 'Shaping a model - training, tuning, alignment'],
  'offense/models/data-and-privacy-attacks': ['model/training-data', 'I.3', 'Training data - extraction and poisoning'],
  'offense/models/adversarial-ml': ['model/adversarial-ml', 'I.4', null],
  'offense/cloud/supply-chain': ['model/supply-chain', 'I.5', 'The model artifact & its supply chain'],
  'offense/frontier/frontier-safety-evals': ['model/frontier-capability', 'I.7', 'Frontier capability & the if-then frameworks'],

  'foundations/how-llms-work': ['context/how-llms-work', 'II.1', 'How LLMs work - tokens, attention, context'],
  'offense/models/llm-attack-surface': ['context/prompt-injection', 'II.2', 'Prompt injection & the LLM attack surface'],
  'offense/frontier/jailbreaks': ['context/jailbreaks', 'II.3', null],
  'offense/models/multimodal-attacks': ['context/multimodal', 'II.4', 'Multimodal - what a text filter cannot see'],
  'defense/defense-and-tooling': ['context/guardrails', 'II.5', 'Guardrails - what holds, and how to prove it'],

  'offense/agents/coding-agents': ['loop/coding-agents', 'III.2', null],
  'offense/agents/browser-and-computer-use-agents': ['loop/browser-and-computer-use', 'III.3', null],
  'offense/agents/agentic-threats': ['loop/persistence-and-propagation', 'III.4', 'Persistence & propagation in an agent loop'],

  'offense/agents/model-apis-and-tool-use': ['protocol/model-apis', 'IV.1', null],
  'offense/agents/mcp': ['protocol/mcp', 'IV.2', null],
  'offense/agents/mcp-assessment-runbook': ['protocol/mcp-runbook', 'IV.3', null],
  'offense/agents/a2a': ['protocol/multi-agent', 'IV.4', 'Multi-agent systems, A2A & the seams'],
  'defense/agent-identity-and-access': ['protocol/agent-identity', 'IV.6', null],

  'foundations/cloud-from-scratch': ['infra/cloud', 'V.1', null],
  'offense/cloud/cloud-red-teaming': ['infra/cloud-red-teaming', 'V.2', null],
  'offense/cloud/data-layer': ['infra/data-layer', 'V.3', null],

  'foundations/security-vs-safety': ['method/security-and-adversaries', 'VI.1', 'Security, safety & who is actually attacking you'],
  'foundations/attack-surface-and-lifecycle': ['method/five-boundaries', 'VI.2', 'The five boundaries'],
  'foundations/threat-modeling': ['method/threat-modeling', 'VI.3', null],
  'offense/frontier/red-team-playbook': ['method/red-team-playbook', 'VI.4', null],
  'offense/frontier/engagement-runbook': ['method/engagement', 'VI.5', null],
  'offense/frontier/cbrn-eval': ['method/capability-and-assurance', 'VI.6', 'Capability & assurance evaluation'],

  'foundations/secure-ai-sdlc': ['program/build-lifecycle', 'VII.1', null],
  'foundations/agent-development-lifecycle': ['program/agent-lifecycle', 'VII.2', null],
  'defense/detection-ir-forensics': ['program/detection-and-ir', 'VII.3', null],

  'govern/frameworks-and-standards': ['govern/frameworks', 'VIII.1', 'Frameworks & standards - four altitudes'],
  'govern/google-saif': ['govern/saif', 'VIII.2', null],
  'govern/nist-ai-rmf': ['govern/nist-ai-rmf', 'VIII.3', null],
  'govern/standards-verification-maturity': ['govern/iso-42001-and-maturity', 'VIII.4', 'ISO/IEC 42001, verification & maturity'],
  'govern/singapore-eu-crossmap': ['govern/jurisdictions', 'VIII.5', 'Jurisdictions - Singapore, the EU, the US & UK'],
  'govern/advisors-playbook': ['govern/advisors-playbook', 'VIII.6', null],

  'offense/frontier/incident-board': ['reference/incidents', null, null],
};

// Pages whose content is folded into another page. The file is DELETED, not
// left on disk: an orphan still builds, still lands in the sitemap, and renders
// with no chapter chip and no Pagefind facets, while _redirects claims its URL
// is a 301 to somewhere else.
const FOLDS = {
  'foundations/where-ai-runs': 'infra/cloud',
  'offense/frontier/offensive-ai': 'method/security-and-adversaries',
  'offense/frontier/assurance-dimensions': 'method/capability-and-assurance',
};

// Section landing pages. /offense/ is retired outright: the eight-part IA has no
// Offense part, and a URL that contradicts the heading above it is exactly the
// mess this migration exists to remove.
const SECTION_MOVES = {
  foundations: 'model',
  defense: 'context',
  offense: null,
};

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const walk = (d, o = []) => {
  for (const e of readdirSync(d)) {
    const p = path.join(d, e);
    statSync(p).isDirectory() ? walk(p, o) : /\.mdx?$/.test(p) && o.push(p);
  }
  return o;
};
const slugOf = (f) => rel(f).replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');

// slug -> slug, covering moves, folds and section landings, for href rewriting.
const HREF = new Map();
for (const [from, [to]] of Object.entries(MOVES)) HREF.set(from, to);
for (const [from, to] of Object.entries(FOLDS)) HREF.set(from, to);
for (const [from, to] of Object.entries(SECTION_MOVES)) if (to) HREF.set(from, to);

const NEW_TO_OLD = new Map(Object.entries(MOVES).map(([from, [to]]) => [to, from]));

const files = walk(ROOT).filter((f) => rel(f) !== 'reference/by-id.md');
const log = [];

// ---- 1. rewrite every internal href, in every file, before anything moves ----
const HREF_RE = /\((\/[A-Za-z0-9\-/]*\/)(#[^)]*)?\)/g;
let hrefHits = 0;
const rewritten = new Map();
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const out = src.replace(HREF_RE, (m, href, hash = '') => {
    const slug = href.replace(/^\/|\/$/g, '');
    const to = HREF.get(slug);
    if (to === undefined) return m;
    hrefHits++;
    return `(/${to}/${hash})`;
  });
  if (out !== src) rewritten.set(f, out);
}
log.push(`hrefs: ${hrefHits} rewritten across ${rewritten.size} files`);

// ---- 2. rewrite frontmatter titles for renamed chapters ----
let titleHits = 0;
for (const [from, [, , title]] of Object.entries(MOVES)) {
  if (!title) continue;
  const f = files.find((x) => slugOf(x) === from);
  if (!f) {
    log.push(`  WARN no file for ${from}`);
    continue;
  }
  const src = rewritten.get(f) ?? readFileSync(f, 'utf8');
  const out = src.replace(/^(---\r?\n[\s\S]*?^title:\s*)(.*)$/m, (m, head) => {
    titleHits++;
    return head + (/[:&]/.test(title) ? `"${title}"` : title);
  });
  rewritten.set(f, out);
}
log.push(`titles: ${titleHits} frontmatter titles rewritten`);

// ---- 3. flush edits, then move the files ----
// A fold is a merge, not a delete. The source prose is appended to its target
// under an explicit marker so nothing is lost and the seam is obvious to whoever
// smooths it afterwards. Deleting outright would silently drop three chapters.
const deleted = [];
const folded = [];
for (const [from, to] of Object.entries(FOLDS)) {
  const f = files.find((x) => slugOf(x) === from);
  if (!f) continue;
  const raw = rewritten.get(f) ?? readFileSync(f, 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const title = (fm?.[1].match(/^title:\s*(.*)$/m)?.[1] ?? from).trim().replace(/^["']|["']$/g, '');
  const bodyText = fm ? raw.slice(fm[0].length).trimStart() : raw;

  // FOLDS names the target by its NEW slug, but nothing has moved yet, so the
  // file is still at its old path. Resolve backwards through MOVES.
  const targetSlug = to;
  const targetOld = NEW_TO_OLD.get(to) ?? to;
  const targetFile = files.find((x) => slugOf(x) === targetOld);
  if (!targetFile) {
    log.push(`  WARN fold target missing for ${from} -> ${to}`);
    continue;
  }
  const prev = rewritten.get(targetFile) ?? readFileSync(targetFile, 'utf8');
  rewritten.set(
    targetFile,
    prev.trimEnd() +
      `\n\n<!-- MERGED from ${from} during the IA migration. The prose below is verbatim -\n` +
      `     it still needs folding into the sections above rather than sitting after them. -->\n\n` +
      `## ${title}\n\n${bodyText.trimEnd()}\n`
  );
  folded.push(`${from} -> ${targetSlug}  (${bodyText.split(/\s+/).length} words appended)`);
  deleted.push(rel(f));
  if (WRITE) unlinkSync(f);
}
for (const from of Object.keys(SECTION_MOVES)) {
  const f = files.find((x) => slugOf(x) === from);
  if (!f) continue;
  deleted.push(rel(f));
  if (WRITE) unlinkSync(f);
}
log.push(`files: ${deleted.length} removed (${folded.length} folded into a target, the rest retired section landings)`);

// Flush every in-memory edit to the OLD paths, then rename. Both folds and href
// rewrites have to land before anything moves, or the reads above would be
// chasing files that are no longer there.
if (WRITE) for (const [f, out] of rewritten) if (existsSync(f)) writeFileSync(f, out, 'utf8');

const moved = [];
for (const [from, [to]] of Object.entries(MOVES)) {
  const f = files.find((x) => slugOf(x) === from);
  if (!f) {
    log.push(`  WARN cannot move, no file: ${from}`);
    continue;
  }
  const ext = path.extname(f);
  const dest = path.join(ROOT, to + ext);
  moved.push(`${rel(f)} -> ${rel(dest)}`);
  if (WRITE) {
    mkdirSync(path.dirname(dest), { recursive: true });
    if (path.resolve(f) !== path.resolve(dest)) renameSync(f, dest);
  }
}
log.push(`files: ${moved.length} moved`);

// ---- 4. redirects ----
// Astro's static build emits a <meta refresh> stub, which Google treats as a soft
// redirect: signals pass, slowly. public/_headers-style _redirects gives a real
// 301 if Cloudflare honours it. Emitting both is safe: the file is inert if
// ignored, and the stub still works for humans either way.
// Pages that were never deployed get no redirect - there is no URL to redirect.
const NEVER_DEPLOYED = new Set([
  'foundations/secure-ai-sdlc',
  'foundations/agent-development-lifecycle',
  'offense/agents/mcp-assessment-runbook',
]);

const redirects = [];
for (const [from, to] of HREF) {
  if (from === to) continue;
  if (NEVER_DEPLOYED.has(from)) continue;
  redirects.push([`/${from}/`, `/${to}/`]);
}
redirects.sort((a, b) => a[0].localeCompare(b[0]));

const seen = new Set();
const body = redirects
  .filter(([f]) => (seen.has(f) ? false : seen.add(f)))
  .map(([f, t]) => `${f} ${t} 301`)
  .join('\n');

if (WRITE) {
  mkdirSync('public', { recursive: true });
  writeFileSync('public/_redirects', `# generated by scripts/migrate-ia.mjs\n${body}\n`, 'utf8');
  writeFileSync(
    'src/redirects.mjs',
    '// generated by scripts/migrate-ia.mjs - spread into astro.config.mjs `redirects`\n' +
      'export const redirects = ' +
      JSON.stringify(Object.fromEntries(redirects.filter(([f]) => f).map(([f, t]) => [f, t])), null, 2) +
      ';\n',
    'utf8'
  );
}
log.push(`redirects: ${seen.size} emitted`);

console.log((WRITE ? 'WRITE' : 'DRY RUN') + '\n' + log.join('\n'));
if (!WRITE) {
  console.log('\nmoves:');
  for (const m of moved) console.log('  ' + m);
  console.log('\ndeletes:');
  for (const d of deleted) console.log('  ' + d);
}
