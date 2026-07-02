import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import remarkMermaid from './src/plugins/remark-mermaid.mjs';

// Custom code themes - warm, brand-consistent. Comments carry the teaching in this
// book, so they are legible (not the usual dimmed gray). One ramp per token role.
const pbCodeDark = {
  name: 'pb-dark',
  type: 'dark',
  colors: { 'editor.background': '#12151b', 'editor.foreground': '#dcd7cb' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: '#d3bd85' } },
    { scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'meta.attribute-selector'], settings: { foreground: '#6fd7c9' } },
    { scope: ['constant.numeric', 'constant.language', 'constant', 'support.constant', 'constant.character'], settings: { foreground: '#d6a0ff' } },
    { scope: ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier', 'keyword.operator.new', 'keyword.operator.expression'], settings: { foreground: '#f0a94a' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'], settings: { foreground: '#84b6ff' } },
    { scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: '#f0a94a' } },
    { scope: ['support.type.property-name', 'meta.object-literal.key', 'support.type.property-name.json', 'entity.name.tag.yaml'], settings: { foreground: '#84b6ff' } },
    { scope: ['entity.name.type', 'support.type', 'support.class', 'entity.name.class'], settings: { foreground: '#e6c079' } },
    { scope: ['variable', 'variable.other', 'variable.parameter', 'meta.definition.variable'], settings: { foreground: '#dcd7cb' } },
    { scope: ['keyword.operator', 'punctuation', 'meta.brace'], settings: { foreground: '#a49d90' } },
  ],
};
const pbCodeLight = {
  name: 'pb-light',
  type: 'light',
  colors: { 'editor.background': '#f4f0e7', 'editor.foreground': '#33322b' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: '#8a6a2f' } },
    { scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'meta.attribute-selector'], settings: { foreground: '#0d857c' } },
    { scope: ['constant.numeric', 'constant.language', 'constant', 'support.constant', 'constant.character'], settings: { foreground: '#8a4fbf' } },
    { scope: ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier', 'keyword.operator.new', 'keyword.operator.expression'], settings: { foreground: '#b06a12' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'], settings: { foreground: '#2f5fa6' } },
    { scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: '#b06a12' } },
    { scope: ['support.type.property-name', 'meta.object-literal.key', 'support.type.property-name.json', 'entity.name.tag.yaml'], settings: { foreground: '#2f5fa6' } },
    { scope: ['entity.name.type', 'support.type', 'support.class', 'entity.name.class'], settings: { foreground: '#8a5a12' } },
    { scope: ['variable', 'variable.other', 'variable.parameter', 'meta.definition.variable'], settings: { foreground: '#33322b' } },
    { scope: ['keyword.operator', 'punctuation', 'meta.brace'], settings: { foreground: '#6a675e' } },
  ],
};

// Future home of the AI Security Playbook → aisecurity.zone
// Local prototype only - NOT wired to Cloudflare.
export default defineConfig({
  // Render mermaid code blocks adaptively on the client (remark plugin + head script).
  markdown: { remarkPlugins: [remarkMermaid] },
  site: 'https://aisecurity.zone',
  integrations: [
    // Generates sitemap-index.xml + sitemap-0.xml at build (robots.txt points here).
    sitemap(),
    starlight({
      title: 'AI Security Playbook',
      description:
        "A practitioner's field manual for securing AI systems - foundations, offense, defense, governance.",
      customCss: ['./src/styles/theme.css'],
      pagefind: true,
      expressiveCode: {
        themes: [pbCodeDark, pbCodeLight],
        styleOverrides: {
          borderRadius: '10px',
          borderColor: 'var(--sl-color-hairline)',
          codeFontFamily: "'JetBrains Mono', ui-monospace, monospace",
          codeFontSize: '0.85rem',
          codeLineHeight: '1.75',
          frames: { editorTabBarBackground: 'var(--sl-color-gray-6)', frameBoxShadowCssValue: 'none' },
        },
      },
      components: {
        Head: './src/components/Head.astro',
        Sidebar: './src/components/Sidebar.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      head: [
        {
          tag: 'script',
          attrs: { type: 'module' },
          content: `
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
function mzTheme(){ return document.documentElement.dataset.theme === 'light' ? 'neutral' : 'dark'; }
function mzNodes(){ return Array.from(document.querySelectorAll('pre.mermaid[data-mermaid]')); }
function mzLightbox(){
  var ov = document.getElementById('mz-lightbox');
  if(ov) return ov;
  ov = document.createElement('div');
  ov.id = 'mz-lightbox';
  ov.innerHTML = '<button id="mz-lb-close" aria-label="Close diagram">Close \\u2715</button><div id="mz-lb-inner"></div>';
  ov.addEventListener('click', function(e){ if(e.target===ov || e.target.id==='mz-lb-close') ov.classList.remove('open'); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') ov.classList.remove('open'); });
  document.body.appendChild(ov);
  return ov;
}
function mzZoom(){
  var ov = mzLightbox();
  mzNodes().forEach(function(pre){
    if(pre.dataset.zoomBound) return;
    pre.dataset.zoomBound = '1';
    pre.setAttribute('role','button');
    pre.setAttribute('tabindex','0');
    pre.setAttribute('aria-label','Enlarge diagram');
    function open(){
      var svg = pre.querySelector('svg'); if(!svg) return;
      var inner = document.getElementById('mz-lb-inner');
      inner.innerHTML = '';
      var clone = svg.cloneNode(true);
      try { var vba = (svg.getAttribute('viewBox')||'').split(/\\s+/); var vbw = vba.length===4 ? parseFloat(vba[2]) : 0;
        if(vbw){ clone.removeAttribute('width'); clone.removeAttribute('height'); clone.style.maxWidth='none'; clone.style.width = Math.round(vbw) + 'px'; clone.style.height='auto'; } } catch(e){}
      inner.appendChild(clone);
      ov.classList.add('open');
    }
    pre.addEventListener('click', open);
    pre.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
  });
}
var mzBusy = false, mzPending = false;
async function mzRender(){
  if(mzBusy){ mzPending = true; return; }        // serialize: never run two mermaid passes at once
  var els = mzNodes();
  if(!els.length) return;
  mzBusy = true;
  try {
    var mzLight = document.documentElement.dataset.theme === 'light';
    mermaid.initialize({ startOnLoad:false, theme: mzTheme(), securityLevel:'loose', fontFamily:'JetBrains Mono, monospace' });
    for (var i=0; i<els.length; i++){
      var el = els[i];
      if(el.dataset.src === undefined){ el.dataset.src = el.textContent; }
      var src = el.dataset.src;
      if(mzLight){ src = src.split('\\n').filter(function(l){ return !/^\\s*(classDef|class)\\b/.test(l); }).join('\\n'); }
      el.textContent = src;
      el.removeAttribute('data-processed');
      try { await mermaid.run({ nodes: [el] }); }   // per-node: one bad diagram can't block the rest
      catch(e){ console.error('mermaid render failed:', (e && e.message) || e); }
    }
    mzZoom();
  } finally {
    mzBusy = false;
    if(mzPending){ mzPending = false; mzRender(); }
  }
}
document.addEventListener('DOMContentLoaded', mzRender);
document.addEventListener('astro:page-load', mzRender);
new MutationObserver(function(muts){ for (const m of muts){ if(m.attributeName==='data-theme'){ mzRender(); return; } } }).observe(document.documentElement, { attributes: true });
`,
        },
      ],
      sidebar: [
        { label: 'Start here', link: '/' },
        { label: 'Orientation & how to use this', link: '/foundations/orientation/' },
        {
          label: 'I · Foundations',
          items: [
            { label: 'I.1 · How a model works', link: '/foundations/how-a-model-works/' },
            { label: 'I.2 · How LLMs work', link: '/foundations/how-llms-work/' },
            { label: 'I.3 · How models are shaped & deployed', link: '/foundations/how-models-are-shaped-and-deployed/' },
            { label: 'I.4 · Where AI runs - the cloud', link: '/foundations/where-ai-runs/' },
            { label: 'I.5 · Cloud, from scratch', link: '/foundations/cloud-from-scratch/' },
            { label: 'I.6 · Security vs safety & the threat landscape', link: '/foundations/security-vs-safety/' },
            { label: 'I.7 · The AI attack surface & secure lifecycle', link: '/foundations/attack-surface-and-lifecycle/' },
            { label: 'I.8 · Threat modeling for AI systems', link: '/foundations/threat-modeling/' },
          ],
        },
        {
          label: 'II · Offense',
          items: [
            {
              label: 'Attacks on models',
              collapsed: true,
              items: [
                { label: 'II.1 · Adversarial machine learning', link: '/offense/models/adversarial-ml/' },
                { label: 'II.2 · Data & privacy attacks', link: '/offense/models/data-and-privacy-attacks/' },
                { label: 'II.3 · The LLM attack surface', link: '/offense/models/llm-attack-surface/' },
                { label: 'II.4 · Multimodal attacks', link: '/offense/models/multimodal-attacks/' },
              ],
            },
            {
              label: 'Protocols & agents',
              collapsed: true,
              items: [
                { label: 'II.5 · Model APIs & the tool-use loop', link: '/offense/agents/model-apis-and-tool-use/' },
                { label: 'II.6 · Model Context Protocol (MCP)', link: '/offense/agents/mcp/' },
                { label: 'II.7 · Agent-to-Agent (A2A)', link: '/offense/agents/a2a/' },
                { label: 'II.8 · Convergence & agentic threats', link: '/offense/agents/agentic-threats/' },
                { label: 'II.9 · Coding agents & Codex security', link: '/offense/agents/coding-agents/' },
                { label: 'II.10 · Browser & computer-use agents', link: '/offense/agents/browser-and-computer-use-agents/' },
              ],
            },
            {
              label: 'Cloud, infra & supply chain',
              collapsed: true,
              items: [
                { label: 'II.11 · Cloud security & red-teaming', link: '/offense/cloud/cloud-red-teaming/' },
                { label: 'II.12 · AI supply chain & infrastructure', link: '/offense/cloud/supply-chain/' },
                { label: 'II.13 · The AI data layer', link: '/offense/cloud/data-layer/' },
              ],
            },
            {
              label: 'Frontier, red teaming & evaluation',
              collapsed: true,
              items: [
                { label: 'II.14 · Offensive AI - frontier as attacker', link: '/offense/frontier/offensive-ai/' },
                { label: 'II.15 · The 2026 incident board', link: '/offense/frontier/incident-board/' },
                { label: 'II.16 · Frontier safety & capability evals', link: '/offense/frontier/frontier-safety-evals/' },
                { label: 'II.17 · The AI red-team playbook', link: '/offense/frontier/red-team-playbook/' },
                { label: 'II.18 · Jailbreaks & guardrail bypasses', link: '/offense/frontier/jailbreaks/' },
                { label: 'II.19 · Evaluating CBRN & high-harm capability', link: '/offense/frontier/cbrn-eval/' },
                { label: 'II.20 · Operationalizing the engagement', link: '/offense/frontier/engagement-runbook/' },
                { label: 'II.21 · Testing other assurance dimensions', link: '/offense/frontier/assurance-dimensions/' },
              ],
            },
          ],
        },
        {
          label: 'III · Defense',
          items: [
            { label: 'III.1 · Defense-in-depth & tooling', link: '/defense/defense-and-tooling/' },
            { label: 'III.2 · Agent identity & access (NHI)', link: '/defense/agent-identity-and-access/' },
            { label: 'III.3 · Detection, IR & forensics for AI', link: '/defense/detection-ir-forensics/' },
          ],
        },
        {
          label: 'IV · Govern',
          items: [
            { label: 'IV.1 · Frameworks & standards', link: '/govern/frameworks-and-standards/' },
            { label: 'IV.2 · Google SAIF - the controls layer', link: '/govern/google-saif/' },
            { label: 'IV.3 · NIST AI RMF - the risk process', link: '/govern/nist-ai-rmf/' },
            { label: 'IV.4 · Standards, verification & maturity', link: '/govern/standards-verification-maturity/' },
            { label: 'IV.5 · Singapore & EU cross-map', link: '/govern/singapore-eu-crossmap/' },
            { label: "IV.6 · The advisor's playbook", link: '/govern/advisors-playbook/' },
            { label: 'IV.7 · End-to-end - the whole spine', link: '/govern/end-to-end-spine/' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Cheat sheet', link: '/reference/cheat-sheet/' },
            { label: 'Glossary', link: '/reference/glossary/' },
            { label: 'Reference library', link: '/reference/reference-library/' },
            { label: "What's new", link: '/reference/changelog/' },
            { label: 'About this document', link: '/reference/about/' },
          ],
        },
      ],
    }),
  ],
});
