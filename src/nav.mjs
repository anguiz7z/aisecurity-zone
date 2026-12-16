// The book's table of contents, and the single source of truth for its address
// space. Everything that needs to know "what is IV.2, and where does it live" -
// the sidebar, the chapter chip above each H1, the Part overview pages, the
// risk-ID index, llms.txt, the cross-reference relabeller - imports from here.
//
// Organised by SYSTEM LAYER, not by offense/defense. Five layers (the model, the
// context window, the agent loop, the protocol layer, the infrastructure) then
// three things you do with them (assessment, program, governance). Each layer
// repeats the same three groups, so the attack and the control for one layer sit
// together instead of in different halves of the book. That is what fixed the old
// asymmetry where Offense had 22 chapters and Defense had 3: the defensive
// material was never missing, it was filed away from the thing it defends.

export const sidebar = [
  // The reading path first, as one contiguous run: a newcomer who keeps pressing
  // "Next" goes Home -> the basics -> one system end to end -> Part I.
  { label: 'Home', link: '/' },
  { label: 'Start here - the basics', link: '/orientation/' },
  { label: 'One system, end to end', link: '/walkthrough/' },
  {
    // Lenses over the whole book. Each of these pages opts out of prev/next in
    // its frontmatter, so they never interrupt the reading path above.
    label: 'Find what you need',
    collapsed: false,
    items: [
      { label: 'Attack index - by task', link: '/attack-index/' },
      { label: 'RAG, end to end', link: '/rag/' },
      { label: 'By risk ID', link: '/reference/by-id/', badge: { text: 'LLM01 · ASI06', variant: 'note' } },
      { label: 'Cheat sheet', link: '/reference/cheat-sheet/' },
      { label: 'Map & score a finding', link: '/reference/mapping-and-severity/' },
    ],
  },
  {
    // Part 1 of the book: the system, five layers from the model outward. Named
    // as a section so the reader sees the two organizing halves, not eight peers.
    label: 'The system, layer by layer',
    collapsed: false,
    items: [
      {
        label: 'I · The model',
        collapsed: true,
        items: [
          { label: 'Overview - all 7 chapters', link: '/model/' },
          {
            label: 'How it works',
            items: [
              { label: 'I.1 · How a model works', link: '/model/how-a-model-works/' },
              { label: 'I.2 · Shaping a model - training, tuning, alignment', link: '/model/shaping-a-model/' },
            ],
          },
          {
            label: 'How it breaks',
            items: [
              { label: 'I.3 · Training data - extraction and poisoning', link: '/model/training-data/' },
              { label: 'I.4 · Adversarial machine learning', link: '/model/adversarial-ml/' },
            ],
          },
          {
            label: 'How you defend it',
            items: [
              { label: 'I.5 · The model artifact & its supply chain', link: '/model/supply-chain/' },
              { label: 'I.6 · Protecting weights in use - TEEs & attestation', link: '/model/protecting-weights/' },
              { label: 'I.7 · Frontier capability & the if-then frameworks', link: '/model/frontier-capability/' },
            ],
          },
        ],
      },
      {
        label: 'II · The context window',
        collapsed: true,
        items: [
          { label: 'Overview - all 5 chapters', link: '/context/' },
          {
            label: 'How it works',
            items: [{ label: 'II.1 · How LLMs work - tokens, attention, context', link: '/context/how-llms-work/' }],
          },
          {
            label: 'How it breaks',
            items: [
              { label: 'II.2 · Prompt injection & the LLM attack surface', link: '/context/prompt-injection/' },
              { label: 'II.3 · Jailbreaks & guardrail bypasses', link: '/context/jailbreaks/' },
              { label: 'II.4 · Multimodal - what a text filter cannot see', link: '/context/multimodal/' },
            ],
          },
          {
            label: 'How you defend it',
            items: [{ label: 'II.5 · Guardrails - what holds, and how to prove it', link: '/context/guardrails/' }],
          },
        ],
      },
      {
        label: 'III · The agent loop',
        collapsed: true,
        items: [
          { label: 'Overview - all 5 chapters', link: '/loop/' },
          {
            label: 'How it works',
            items: [{ label: 'III.1 · Anatomy of an agent - model, tools, memory, loop', link: '/loop/anatomy-of-an-agent/' }],
          },
          {
            label: 'How it breaks',
            items: [
              { label: 'III.2 · Coding agents & Codex security', link: '/loop/coding-agents/' },
              { label: 'III.3 · Browser & computer-use agents', link: '/loop/browser-and-computer-use/' },
              { label: 'III.4 · Persistence & propagation - memory poisoning, worms', link: '/loop/persistence-and-propagation/' },
            ],
          },
          {
            label: 'How you defend it',
            items: [{ label: 'III.5 · Consent & containment - sandboxes, approvals, blast radius', link: '/loop/consent-and-containment/' }],
          },
        ],
      },
      {
        label: 'IV · The protocol layer',
        collapsed: true,
        items: [
          { label: 'Overview - all 6 chapters', link: '/protocol/' },
          {
            label: 'How it works',
            items: [
              { label: 'IV.1 · Model APIs & the tool-use loop', link: '/protocol/model-apis/' },
              { label: 'IV.2 · Model Context Protocol (MCP)', link: '/protocol/mcp/' },
            ],
          },
          {
            label: 'How it breaks',
            items: [
              { label: 'IV.3 · The MCP assessment runbook', link: '/protocol/mcp-runbook/' },
              { label: 'IV.4 · Multi-agent systems, A2A & the seams', link: '/protocol/multi-agent/' },
            ],
          },
          {
            label: 'How you defend it',
            items: [
              { label: 'IV.5 · Hardening MCP - gateways, allowlists, runtime defense', link: '/protocol/hardening-mcp/' },
              { label: 'IV.6 · Agent identity & access (NHI)', link: '/protocol/agent-identity/' },
            ],
          },
        ],
      },
      {
        label: 'V · The infrastructure',
        collapsed: true,
        items: [
          { label: 'Overview - all 3 chapters', link: '/infra/' },
          {
            label: 'How it works',
            items: [{ label: 'V.1 · Where AI runs - the cloud, from scratch', link: '/infra/cloud/' }],
          },
          {
            label: 'How it breaks',
            items: [{ label: 'V.2 · Cloud security & red-teaming - AWS, Azure, GCP', link: '/infra/cloud-red-teaming/' }],
          },
          {
            label: 'How you defend it',
            items: [{ label: 'V.3 · The data layer - stores & retrieval entitlement', link: '/infra/data-layer/' }],
          },
        ],
      },
    ],
  },
  {
    // Part 2 of the book: what you do with the system - test it, build it, govern it.
    label: 'The practice: test · build · govern',
    collapsed: false,
    items: [
      {
        label: 'VI · The Security Assessment',
        collapsed: true,
        items: [
          { label: 'Overview - all 6 chapters', link: '/method/' },
          {
            label: 'Frame the Scope of Work',
            items: [
              { label: 'VI.1 · Security, safety & who is actually attacking you', link: '/method/security-and-adversaries/' },
              { label: 'VI.2 · The five boundaries', link: '/method/five-boundaries/' },
              { label: 'VI.3 · Threat modeling for AI systems', link: '/method/threat-modeling/' },
            ],
          },
          {
            label: 'Execute the work',
            items: [
              { label: 'VI.4 · The AI red-team playbook', link: '/method/red-team-playbook/' },
              { label: 'VI.5 · Running the engagement', link: '/method/engagement/' },
            ],
          },
          {
            label: 'Assess the risks',
            items: [{ label: 'VI.6 · Capability & assurance evaluation', link: '/method/capability-and-assurance/' }],
          },
        ],
      },
      {
        label: 'VII · The Security Program',
        collapsed: true,
        items: [
          { label: 'Overview - all 5 chapters', link: '/program/' },
          {
            label: 'Build it',
            items: [
              { label: 'VII.1 · The secure AI SDLC', link: '/program/build-lifecycle/' },
              { label: 'VII.2 · The Agent Development Lifecycle (Agent DLC)', link: '/program/agent-lifecycle/' },
            ],
          },
          {
            label: 'Run it',
            items: [
              { label: 'VII.3 · Detection, IR & forensics for AI', link: '/program/detection-and-ir/' },
              { label: 'VII.4 · Shadow AI - finding the AI you do not know about', link: '/program/shadow-ai/' },
            ],
          },
          {
            label: 'Retire it',
            items: [{ label: 'VII.5 · Retirement & decommissioning', link: '/program/retirement/' }],
          },
        ],
      },
      {
        label: 'VIII · The Security Governance',
        collapsed: true,
        items: [
          { label: 'Overview - all 7 chapters', link: '/govern/' },
          {
            label: 'The frameworks',
            items: [
              { label: 'VIII.1 · Frameworks & standards - four altitudes', link: '/govern/frameworks/' },
              { label: 'VIII.2 · Google SAIF - the controls layer', link: '/govern/saif/' },
              { label: 'VIII.3 · NIST AI RMF - the risk process', link: '/govern/nist-ai-rmf/' },
              { label: 'VIII.4 · ISO/IEC 42001, verification & maturity', link: '/govern/iso-42001-and-maturity/' },
              { label: 'VIII.5 · OWASP AIMA - running an AI maturity assessment', link: '/govern/aima/' },
            ],
          },
          {
            label: 'The obligations',
            items: [{ label: 'VIII.6 · Jurisdictions - Singapore, the EU, the US & UK', link: '/govern/jurisdictions/' }],
          },
          {
            label: 'The engagement',
            items: [{ label: "VIII.7 · The advisor's playbook", link: '/govern/advisors-playbook/' }],
          },
        ],
      },
    ],
  },
  {
    label: 'Reference',
    items: [
      { label: 'The 2026 incident board', link: '/reference/incidents/' },
      { label: 'Tools & commands', link: '/reference/tooling/' },
      { label: 'Templates & checklists', link: '/reference/templates/' },
      { label: 'Glossary', link: '/reference/glossary/' },
      { label: 'Reference library', link: '/reference/reference-library/' },
      { label: "What's new", link: '/reference/changelog/' },
      { label: 'Weekly brief', link: '/newsletter/' },
      { label: 'About this document', link: '/reference/about/' },
      { label: 'How to contribute', link: '/reference/contributing/' },
    ],
  },
];

// ---- Derived metadata. Nothing below is hand-typed except BADGE_BY_LINK. ----

// `kind` derives from the sub-group, not the part. Every layer repeats the same
// three groups, so a chapter's kind is a fact the sidebar already states, and the
// Pagefind Type facet becomes accurate per chapter instead of per part. Adding a
// chapter under an existing group needs no edit here.
const KIND_BY_GROUP = {
  'How it works': 'concept',
  'How it breaks': 'attack',
  'How you defend it': 'defense',
  'Frame the Scope of Work': 'concept',
  'Execute the work': 'runbook',
  'Assess the risks': 'runbook',
  'Build it': 'runbook',
  'Run it': 'defense',
  'Retire it': 'defense',
  'The frameworks': 'govern',
  'The obligations': 'govern',
  'The engagement': 'govern',
};

// The only hand-curated data in the nav system. A badge is a promise that the
// page is runnable at a terminal. Keep it under ~10 entries: once everything
// carries a badge, nothing does.
const BADGE_BY_LINK = {
  '/method/threat-modeling/': 'runbook',
  '/method/red-team-playbook/': 'runbook',
  '/method/engagement/': 'runbook',
  '/protocol/mcp-runbook/': 'runbook',
  '/program/build-lifecycle/': 'runbook',
  '/program/agent-lifecycle/': 'runbook',
  '/govern/advisors-playbook/': 'runbook',
  '/reference/incidents/': 'cases',
};

// VIII, VII, VI and IV must be tried before V and I{1,3}, or "VI.2" matches as
// "V" and then fails on the dot, and "IV.1" matches as "I".
const ROMAN = '(?:VIII|VII|VI|IV|V|I{1,3})';
const NUM = new RegExp('^(' + ROMAN + '\\.\\d+[a-z]?)\\s·\\s(.+)$');
const PART = new RegExp('^(' + ROMAN + ')\\s·\\s(.+)$');

const slugOfLink = (link) => link.replace(/^\/|\/$/g, '');

/** slug -> { slug, link, num, title, part, partLabel, group, kind } for every leaf. */
export const CHAPTERS = (() => {
  const out = {};
  (function walk(items, part, partLabel, group) {
    for (const it of items) {
      if (it.items) {
        const p = PART.exec(it.label ?? '');
        walk(it.items, p ? p[1] : part, p ? p[2] : partLabel, p ? null : it.label);
      } else if (it.link) {
        const m = NUM.exec(it.label ?? '');
        const slug = slugOfLink(it.link);
        if (out[slug]) continue; // first sidebar occurrence wins
        out[slug] = {
          slug,
          link: it.link,
          num: m ? m[1] : null,
          title: m ? m[2] : it.label,
          part: part ?? null,
          partLabel: partLabel ?? null,
          group: group ?? null,
          // A leaf whose link is the bare part root (/model/) is that part's
          // overview page, not a chapter.
          kind:
            (part && !slug.includes('/') ? 'overview' : null) ??
            KIND_BY_GROUP[group] ??
            'reference',
        };
      }
    }
  })(sidebar, null, null, null);
  return out;
})();

const BADGE = {
  runbook: { text: 'runbook', variant: 'success' },
  cases: { text: 'cases', variant: 'note' },
};

/**
 * The array Starlight actually consumes. The numeral moves out of the label into
 * a data-n attribute so CSS can set it as a dim gutter and the chapter NAME is
 * what the eye catches, and the eight parts collapse so the menu opens on ~12
 * choices rather than 43.
 */
export const starlightSidebar = (function decorate(items, depth = 0) {
  return items.map((it) => {
    if (it.items) {
      return {
        ...it,
        collapsed: it.collapsed ?? depth === 0,
        items: decorate(it.items, depth + 1),
      };
    }
    if (!it.link) return it;
    const meta = CHAPTERS[slugOfLink(it.link)];
    // Part overview rows get an empty gutter so they line up with the chapters.
    if (meta?.kind === 'overview') return { ...it, attrs: { 'data-n': '' } };
    const m = NUM.exec(it.label ?? '');
    if (!m) return it;
    const badge = BADGE[BADGE_BY_LINK[it.link]];
    return { ...it, label: m[2], attrs: { 'data-n': m[1] }, ...(badge ? { badge } : {}) };
  });
})(sidebar);
