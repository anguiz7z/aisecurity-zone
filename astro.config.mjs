import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import remarkMermaid from './src/plugins/remark-mermaid.mjs';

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
async function mzRender(){
  const els = mzNodes();
  if(!els.length) return;
  var mzLight = document.documentElement.dataset.theme === 'light';
  els.forEach(function(el){
    if(el.dataset.src === undefined){ el.dataset.src = el.textContent; }
    var src = el.dataset.src;
    if(mzLight){ src = src.split('\\n').filter(function(l){ return !/^\\s*(classDef|class)\\b/.test(l); }).join('\\n'); }
    el.textContent = src;
    el.removeAttribute('data-processed');
  });
  mermaid.initialize({ startOnLoad:false, theme: mzTheme(), securityLevel:'loose', fontFamily:'JetBrains Mono, monospace' });
  try { await mermaid.run({ nodes: els }); } catch(e){ console.error('mermaid', e); }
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
            { label: 'How a model works', link: '/foundations/how-a-model-works/' },
            { label: 'How LLMs work', link: '/foundations/how-llms-work/' },
            { label: 'How models are shaped & deployed', link: '/foundations/how-models-are-shaped-and-deployed/' },
            { label: 'Where AI runs - the cloud', link: '/foundations/where-ai-runs/' },
            { label: 'Cloud, from scratch', link: '/foundations/cloud-from-scratch/' },
            { label: 'Security vs safety & the threat landscape', link: '/foundations/security-vs-safety/' },
            { label: 'The AI attack surface & secure lifecycle', link: '/foundations/attack-surface-and-lifecycle/' },
            { label: 'Threat modeling for AI systems', link: '/foundations/threat-modeling/' },
          ],
        },
        {
          label: 'II · Offense',
          items: [
            {
              label: 'Attacks on models',
              items: [
                { label: 'Adversarial machine learning', link: '/offense/models/adversarial-ml/' },
                { label: 'Data & privacy attacks', link: '/offense/models/data-and-privacy-attacks/' },
                { label: 'The LLM attack surface', link: '/offense/models/llm-attack-surface/' },
                { label: 'Multimodal attacks', link: '/offense/models/multimodal-attacks/' },
              ],
            },
            {
              label: 'Protocols & agents',
              items: [
                { label: 'Model APIs & the tool-use loop', link: '/offense/agents/model-apis-and-tool-use/' },
                { label: 'Model Context Protocol (MCP)', link: '/offense/agents/mcp/' },
                { label: 'Agent-to-Agent (A2A)', link: '/offense/agents/a2a/' },
                { label: 'Convergence & agentic threats', link: '/offense/agents/agentic-threats/' },
                { label: 'Coding agents & Codex security', link: '/offense/agents/coding-agents/' },
                { label: 'Browser & computer-use agents', link: '/offense/agents/browser-and-computer-use-agents/' },
              ],
            },
            {
              label: 'Cloud, infra & supply chain',
              items: [
                { label: 'Cloud security & red-teaming', link: '/offense/cloud/cloud-red-teaming/' },
                { label: 'AI supply chain & infrastructure', link: '/offense/cloud/supply-chain/' },
                { label: 'The AI data layer', link: '/offense/cloud/data-layer/' },
              ],
            },
            {
              label: 'Frontier, red teaming & evaluation',
              items: [
                { label: 'Offensive AI - frontier as attacker', link: '/offense/frontier/offensive-ai/' },
                { label: 'The 2026 incident board', link: '/offense/frontier/incident-board/' },
                { label: 'Frontier safety & capability evals', link: '/offense/frontier/frontier-safety-evals/' },
                { label: 'The AI red-team playbook', link: '/offense/frontier/red-team-playbook/' },
                { label: 'Jailbreaks & guardrail bypasses', link: '/offense/frontier/jailbreaks/' },
                { label: 'Evaluating CBRN & high-harm capability', link: '/offense/frontier/cbrn-eval/' },
                { label: 'Operationalizing the engagement', link: '/offense/frontier/engagement-runbook/' },
                { label: 'Testing other assurance dimensions', link: '/offense/frontier/assurance-dimensions/' },
              ],
            },
          ],
        },
        {
          label: 'III · Defense',
          items: [
            { label: 'Defense, red teaming & tooling', link: '/defense/defense-and-tooling/' },
            { label: 'Agent identity & access (NHI)', link: '/defense/agent-identity-and-access/' },
            { label: 'Detection, IR & forensics for AI', link: '/defense/detection-ir-forensics/' },
          ],
        },
        {
          label: 'IV · Govern',
          items: [
            { label: 'Frameworks & standards', link: '/govern/frameworks-and-standards/' },
            { label: 'Standards, verification & maturity', link: '/govern/standards-verification-maturity/' },
            { label: 'Singapore & EU cross-map', link: '/govern/singapore-eu-crossmap/' },
            { label: "The advisor's playbook", link: '/govern/advisors-playbook/' },
            { label: 'Research gaps', link: '/govern/research-gaps/' },
            { label: 'End-to-end - the whole spine', link: '/govern/end-to-end-spine/' },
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
