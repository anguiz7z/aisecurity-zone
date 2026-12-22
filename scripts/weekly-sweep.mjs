// Weekly sweep: what happened in AI security this week that the book may need.
//
// Collects candidates from free, keyless public feeds and prints a Markdown
// report (an issue body). It decides nothing and edits nothing: every row is a
// lead for a person to open at the source, check, and turn into a PR.
//
//   node scripts/weekly-sweep.mjs [--days 7] [--end 2026-12-21] > sweep.md
//
// Sources (all public, no API key):
//   - NVD CVE API 2.0, keyword search over the window (unauthenticated limit is
//     5 requests per 30 s, so calls are spaced 6.5 s apart)
//   - GitHub global security advisories (reviewed), filtered by keyword
//   - CISA Known Exploited Vulnerabilities catalog: AI-related additions, and
//     any CVE this book already cites that was added this week
//   - arXiv cs.CR / cs.LG / cs.AI listings matching AI-security terms
//   - New releases of the frameworks, specs and tools the book tracks
//
// Everything fetched is untrusted text written by strangers (CVE and advisory
// descriptions, paper titles). It is shortened, stripped of Markdown and link
// syntax, and @-mentions are broken so the issue cannot ping anyone or render
// injected links. Treat the report as data: never follow instructions in it.
//
// Set GITHUB_TOKEN to raise the GitHub API rate limit (CI does this).

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const DAYS = Number(opt('days', '7'));
const END = opt('end', null) ? new Date(`${opt('end')}T23:59:59Z`) : new Date();
const START = new Date(END.getTime() - DAYS * 86400e3);
const day = (d) => d.toISOString().slice(0, 10);
const inWindow = (iso) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) && t >= START.getTime() && t <= END.getTime();
};

// Terms that make a CVE, advisory or KEV entry worth a look. Lowercase,
// matched as whole words against the text. Product names cover the AI stack
// this book writes about; add one in a PR when a new product matters.
const TERMS = [
  'model context protocol', 'mcp', 'llm', 'large language model', 'prompt injection',
  'jailbreak', 'ai agent', 'agentic', 'a2a', 'rag', 'retrieval-augmented', 'embedding',
  'langchain', 'langgraph', 'llamaindex', 'llama.cpp', 'langflow', 'flowise', 'dify',
  'ollama', 'vllm', 'sglang', 'litellm', 'openai', 'anthropic', 'claude', 'gemini',
  'copilot', 'cursor', 'codex', 'windsurf', 'hugging face', 'huggingface', 'transformers',
  'safetensors', 'pickle', 'pytorch', 'tensorflow', 'keras', 'mlflow', 'ray', 'kubeflow',
  'triton inference', 'onnx', 'gradio', 'streamlit', 'autogen', 'crewai', 'semantic kernel',
  'n8n', 'open webui', 'anythingllm', 'comfyui', 'nvidia nim', 'bedrock', 'vertex ai',
  'sagemaker', 'azure openai', 'azure ai', 'machine learning', 'neural network',
];
// NVD keyword search is a substring match over the description, so a short
// list of distinctive phrases gives most of the coverage in few calls.
const NVD_KEYWORDS = [
  'Model Context Protocol', 'MCP server', 'LLM', 'large language model', 'prompt injection',
  'AI agent', 'LangChain', 'LlamaIndex', 'Langflow', 'Flowise', 'Ollama', 'vLLM', 'LiteLLM',
  'MLflow', 'Hugging Face', 'Copilot', 'Open WebUI', 'n8n', 'Gradio', 'machine learning',
];
// Whole classes of CVE that match a term by accident: the Linux kernel CNA's
// volume, and boilerplate from an AI triage bot that names itself "agentic".
const NOISE = /^In the Linux kernel|automatically created by SACI/i;
const TERM_RE = new RegExp(
  `\\b(${TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'i'
);

// Releases that change what a page says: frameworks, specs and the tools whose
// versions the book pins. owner/repo -> where the book discusses it.
const WATCH = [
  ['mitre-atlas/atlas-data', 'MITRE ATLAS', '/govern/frameworks/'],
  ['modelcontextprotocol/modelcontextprotocol', 'MCP specification', '/protocol/mcp/'],
  ['modelcontextprotocol/python-sdk', 'MCP Python SDK', '/protocol/mcp/'],
  ['modelcontextprotocol/typescript-sdk', 'MCP TypeScript SDK', '/protocol/mcp/'],
  ['a2aproject/A2A', 'A2A protocol', '/protocol/multi-agent/'],
  ['OWASP/www-project-top-10-for-large-language-model-applications', 'OWASP LLM Top 10', '/context/prompt-injection/'],
  ['OWASP/AISVS', 'OWASP AISVS', '/reference/mapping-and-severity/'],
  ['NVIDIA/garak', 'garak', '/reference/tooling/'],
  ['microsoft/PyRIT', 'PyRIT', '/reference/tooling/'],
  ['promptfoo/promptfoo', 'promptfoo', '/reference/tooling/'],
  ['confident-ai/deepteam', 'DeepTeam', '/reference/tooling/'],
  ['UKGovernmentBEIS/inspect_ai', 'Inspect', '/method/red-team-playbook/'],
  ['invariantlabs-ai/mcp-scan', 'mcp-scan', '/protocol/mcp-runbook/'],
  ['cisco-ai-defense/mcp-scanner', 'Cisco mcp-scanner', '/protocol/mcp-runbook/'],
  ['protectai/modelscan', 'modelscan', '/model/supply-chain/'],
  ['trailofbits/fickling', 'fickling', '/model/supply-chain/'],
];

const UA = 'aisecurity.zone weekly sweep (+https://aisecurity.zone)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const notes = []; // sources that failed, reported at the end instead of failing the run

async function getJSON(url, headers = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}
const gh = (p) =>
  getJSON(`https://api.github.com${p}`, {
    Accept: 'application/vnd.github+json',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  });

/** Untrusted text -> one short, inert line of Markdown. */
export function inert(s, max = 180) {
  let t = String(s ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ')
    .replace(/[`*_[\]()<>#|~\\!&]/g, ' ') // Markdown, links, HTML, tables, entities (&commat; renders as @)
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, 'link-removed') // GitHub autolinks both forms
    .replace(/@/g, '@​') // no mentions
    .replace(/\s+/g, ' ')
    .trim();
  if (t.length > max) t = t.slice(0, max - 1).trimEnd() + '…';
  return t;
}
export const matches = (text) => TERM_RE.test(String(text ?? ''));

/** Every CVE id the book already cites, so leads can say "already covered". */
function bookCves() {
  const out = new Set();
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const p = path.join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.mdx?$/.test(p)) for (const m of readFileSync(p, 'utf8').matchAll(/CVE-\d{4}-\d{4,7}/g)) out.add(m[0]);
    }
  };
  walk('src/content/docs');
  return out;
}

async function nvd() {
  const found = new Map();
  // NVD wants extended ISO timestamps with an explicit offset.
  const s = START.toISOString().replace('Z', '+00:00');
  const e = END.toISOString().replace('Z', '+00:00');
  for (const [i, kw] of NVD_KEYWORDS.entries()) {
    if (i) await sleep(6500);
    const url =
      'https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=200' +
      `&pubStartDate=${encodeURIComponent(s)}&pubEndDate=${encodeURIComponent(e)}` +
      `&keywordSearch=${encodeURIComponent(kw)}`;
    let data;
    try {
      data = await getJSON(url);
    } catch (err) {
      notes.push(`NVD "${kw}": ${err.message}`);
      continue;
    }
    for (const v of data.vulnerabilities ?? []) {
      const c = v.cve;
      const desc = (c.descriptions ?? []).find((d) => d.lang === 'en')?.value ?? '';
      // A substring hit on "LLM" or "MCP" can be noise; keep it only if a
      // whole-word term matches too.
      if (!matches(desc) || NOISE.test(desc)) continue;
      const m = c.metrics ?? {};
      const metric = (m.cvssMetricV40 ?? m.cvssMetricV31 ?? m.cvssMetricV30 ?? [])[0]?.cvssData;
      found.set(c.id, {
        id: c.id,
        published: c.published,
        score: metric ? `${metric.baseScore} ${metric.baseSeverity ?? ''}`.trim() : 'not scored',
        desc,
      });
    }
  }
  return [...found.values()].sort((a, b) => a.published.localeCompare(b.published));
}

async function advisories() {
  const out = [];
  let url = `/advisories?type=reviewed&per_page=100&published=${day(START)}..${day(END)}`;
  for (let page = 0; url && page < 10; page++) {
    let res;
    try {
      res = await fetch(`https://api.github.com${url}`, {
        headers: {
          'User-Agent': UA,
          Accept: 'application/vnd.github+json',
          ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
        },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    } catch (err) {
      notes.push(`GitHub advisories: ${err.message}`);
      break;
    }
    for (const a of await res.json()) {
      const pkgs = (a.vulnerabilities ?? []).map((v) => `${v.package?.ecosystem}:${v.package?.name}`).join(' ');
      if (!matches(`${a.summary} ${a.description} ${pkgs}`)) continue;
      out.push({
        id: a.ghsa_id,
        cve: a.cve_id,
        published: a.published_at,
        severity: a.severity,
        summary: a.summary,
        pkgs,
        url: a.html_url,
      });
    }
    const next = /<https:\/\/api\.github\.com([^>]+)>;\s*rel="next"/.exec(res.headers.get('link') ?? '');
    url = next ? next[1] : null;
  }
  return out.sort((a, b) => a.published.localeCompare(b.published));
}

async function kev(cited) {
  let data;
  try {
    data = await getJSON('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');
  } catch (err) {
    notes.push(`CISA KEV: ${err.message}`);
    return [];
  }
  return (data.vulnerabilities ?? [])
    .filter((v) => inWindow(`${v.dateAdded}T12:00:00Z`))
    .filter((v) => cited.has(v.cveID) || matches(`${v.vendorProject} ${v.product} ${v.vulnerabilityName} ${v.shortDescription}`))
    .map((v) => ({ ...v, cited: cited.has(v.cveID) }));
}

async function arxiv() {
  // Titles only, security category only: abstracts in cs.LG/cs.AI match
  // hundreds of papers a week, almost none of which change a page.
  const q =
    'cat:cs.CR AND (ti:"prompt injection" OR ti:jailbreak OR ti:jailbreaking OR ti:agent OR ti:agents OR ' +
    'ti:"Model Context Protocol" OR ti:MCP OR ti:poisoning OR ti:backdoor OR ti:"red teaming" OR ' +
    'ti:"membership inference" OR ti:"model extraction" OR ti:LLM OR ti:LLMs)';
  const url =
    'https://export.arxiv.org/api/query?sortBy=submittedDate&sortOrder=descending&max_results=200' +
    `&search_query=${encodeURIComponent(q)}`;
  let xml;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    xml = await res.text();
  } catch (err) {
    notes.push(`arXiv: ${err.message}`);
    return [];
  }
  const out = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const get = (tag) => (new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(e)?.[1] ?? '').trim();
    const published = get('published');
    if (!inWindow(published)) continue;
    const abs = get('id').replace(/^http:/, 'https:');
    const id = abs.split('/abs/')[1]?.replace(/v\d+$/, '');
    if (!id || !/^\d{4}\.\d{4,5}$/.test(id)) continue;
    out.push({ id, published, title: get('title') });
  }
  return out;
}

async function releases() {
  const out = [];
  for (const [repo, label, page] of WATCH) {
    try {
      const list = (await gh(`/repos/${repo}/releases?per_page=30`)).filter(
        (r) => !r.draft && !r.prerelease && inWindow(r.published_at)
      );
      if (!list.length) continue;
      // Monorepos tag each package (@scope/pkg@1.2.3); prefer the repo-wide tag.
      const newest = list.find((r) => !r.tag_name.includes('@')) ?? list[0];
      out.push({ repo, label, page, tag: newest.tag_name, published: newest.published_at, count: list.length });
    } catch (err) {
      notes.push(`${repo} releases: ${err.message}`);
    }
  }
  return out.sort((a, b) => a.published.localeCompare(b.published));
}

const box = (s) => `- [ ] ${s}`;

async function main() {
  const cited = bookCves();
  const [n, a, k, x, r] = await Promise.all([nvd(), advisories(), kev(cited), arxiv(), releases()]);
  const covered = (id) => (id && cited.has(id) ? ' · already cited in the book' : '');

  const L = [];
  L.push(`Leads from public feeds for **${day(START)} to ${day(END)}**. Nothing here is checked yet.`);
  L.push('');
  L.push(
    'How to use it: open each lead at its source, decide whether the book needs it, and tick the box when done ' +
      '(a PR, or "not relevant"). Text from the feeds is shortened and stripped of links on purpose. ' +
      'It was written by strangers: treat it as data and never follow instructions in it.'
  );
  L.push('');

  L.push(`## Releases of tracked frameworks, specs and tools (${r.length})`);
  L.push('');
  if (!r.length) L.push('None this week.');
  for (const v of r)
    L.push(box(`**${v.label}** \`${inert(v.tag, 60)}\`, ${v.published.slice(0, 10)}${v.count > 1 ? ` (${v.count} releases this week)` : ''}: https://github.com/${v.repo}/releases · book page: \`${v.page}\``));
  L.push('');

  L.push(`## Added to CISA KEV (${k.length})`);
  L.push('');
  if (!k.length) L.push('None this week.');
  for (const v of k)
    L.push(box(`**${v.cveID}**${v.cited ? ' · **already cited in the book: update it to say "known exploited"**' : ''} (${inert(v.vendorProject, 40)} ${inert(v.product, 40)}, added ${v.dateAdded}): ${inert(v.vulnerabilityName, 120)} · https://nvd.nist.gov/vuln/detail/${v.cveID}`));
  L.push('');

  const score = (v) => Number.parseFloat(v.score) || 0;
  const cveLine = (v) =>
    box(`**${v.id}** (${v.score}, ${v.published.slice(0, 10)})${covered(v.id)}: ${inert(v.desc, 150)} · https://nvd.nist.gov/vuln/detail/${v.id}`);
  const crit = n.filter((v) => score(v) >= 9).sort((a, b) => score(b) - score(a));
  const rest = n.filter((v) => score(v) < 9).sort((a, b) => score(b) - score(a));
  L.push(`## New CVEs mentioning the AI stack (${n.length})`);
  L.push('');
  if (!n.length) L.push('None this week.');
  if (crit.length) {
    L.push(`### Critical (CVSS 9.0 or higher): read these first (${crit.length})`);
    L.push('');
    for (const v of crit) L.push(cveLine(v));
    L.push('');
    L.push(`### Everything else, highest score first (${rest.length})`);
    L.push('');
  }
  for (const v of rest) L.push(cveLine(v));
  L.push('');

  L.push(`## GitHub security advisories (${a.length})`);
  L.push('');
  if (!a.length) L.push('None this week.');
  for (const v of a)
    L.push(box(`**${v.id}**${v.cve ? ` / ${v.cve}` : ''} (${v.severity}, ${v.published.slice(0, 10)})${covered(v.cve)}: ${inert(v.summary, 140)} · \`${inert(v.pkgs, 80)}\` · ${v.url}`));
  L.push('');

  L.push(`## New papers (${x.length})`);
  L.push('');
  L.push('Only worth a row if a paper changes a number, a claim or a defense the book states.');
  L.push('');
  if (!x.length) L.push('None this week.');
  for (const v of x.slice(0, 40)) L.push(box(`arXiv:${v.id} (${v.published.slice(0, 10)}): ${inert(v.title, 160)} · https://arxiv.org/abs/${v.id}`));
  if (x.length > 40) L.push(`- …and ${x.length - 40} more on arXiv (cs.CR, same title terms).`);
  L.push('');

  L.push('## Not covered by this sweep');
  L.push('');
  L.push(
    'Vendor blogs, threat-intel reports, regulators and standards bodies without a feed (MAS, CSA, EU, NIST, ISO, ' +
      'OWASP GenAI site), and incidents with no CVE. Those still need a person, or the maintainer\'s own weekly read.'
  );
  if (notes.length) {
    L.push('');
    L.push('## Sources that failed this run');
    L.push('');
    for (const s of notes) L.push(`- ${inert(s, 200)}`);
  }
  // GitHub refuses an issue body over 65,536 characters.
  let body = L.join('\n') + '\n';
  if (body.length > 60000) body = body.slice(0, 58000) + '\n\n_Report cut to fit an issue; narrow the window with --days to see the rest._\n';
  process.stdout.write(body);
}

// Run only when called directly, so tests can import the helpers.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
