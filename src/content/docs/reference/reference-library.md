---
title: "Reference library"
description: "Primary sources for the playbook - adversarial ML, agent protocols, frontier safety, standards, and defenses. Verify versions against the live source."
lastReviewed: 2026-12-23
---

**The primary-source spine behind the playbook: the papers, specs, standards, and vendor advisories its claims rest on - grouped by topic, each with a short ID the body text cites inline.**

:::note[How to use this]
- **The codes.** Each entry leads with a short ID in backticks (`` `g` `` = Greshake on indirect injection). The codes are a compact internal index for this page; body text cites sources inline (arXiv links, vendor pages) and this page is the whole-book bibliography. IDs are unique within this page.
- **Primary sources first.** Where a topic has both a paper and a vendor write-up, the paper leads. arXiv IDs and publication dates are given so you can find the version of record.
- **How current.** This list is maintained as a living document and skews to 2025-2026 work; the field moves fast, so verify versions, drafts, and "v0.x" specs against the live source before relying on or citing them.
:::

## Adversarial ML, privacy & LLM canon

- `a1` [Goodfellow - FGSM](https://arxiv.org/abs/1412.6572) - arXiv:1412.6572
- `a2` [Madry - PGD](https://arxiv.org/abs/1706.06083) · [Gu - BadNets](https://arxiv.org/abs/1708.06733) - arXiv:1706.06083 · 1708.06733
- `c` [Carlini - Extracting Training Data from LLMs](https://www.usenix.org/system/files/sec21-carlini-extracting.pdf) - USENIX Security; arXiv:2012.07805
- `p` [Carlini - Poisoning Web-Scale Training Datasets is Practical](https://arxiv.org/abs/2302.10149) - arXiv:2302.10149
- `pp` [Zhang - Persistent Pre-training Poisoning of LLMs](https://arxiv.org/abs/2410.13722) - arXiv:2410.13722
- `sc` [Scaling Trends for Data Poisoning in LLMs](https://arxiv.org/abs/2408.02946) - arXiv:2408.02946
- `nk` [Poisoning Attacks on LLMs Require a Near-constant Number of Poison Samples](https://arxiv.org/abs/2510.07192) - arXiv:2510.07192 (Anthropic / UK AISI / Alan Turing, Oct 2025: ~250 docs backdoor 600M-13B models regardless of scale)
- `g` [Greshake - Indirect Prompt Injection](https://arxiv.org/abs/2302.12173) - arXiv:2302.12173
- `z` [Zou - Universal Transferable Attacks (GCG)](https://arxiv.org/abs/2307.15043) - arXiv:2307.15043
- `sa` [Hubinger - Sleeper Agents (Anthropic)](https://arxiv.org/abs/2401.05566) - arXiv:2401.05566
- `w` [Willison - lethal trifecta](https://simonwillison.net/tags/prompt-injection/) - simonwillison.net
- `sk` [Prompt Injection Attacks on Agentic Coding Assistants - vulnerabilities in skills, tools and protocol ecosystems](https://arxiv.org/abs/2601.17548) - arXiv:2601.17548
- `nc` [Nasr, Carlini et al. - Scalable Extraction of Training Data from (Production) LLMs](https://arxiv.org/abs/2311.17035) - arXiv:2311.17035 (the "divergence" attack that pulled verbatim training data incl. PII from ChatGPT)
- `el` [EchoLeak - zero-click indirect injection in M365 Copilot (CVE-2025-32711, CVSS 9.3; "LLM Scope Violation")](https://arxiv.org/abs/2509.10540) - case-study paper by Pavan Reddy and a co-author; found by Aim Labs, fixed Jun 2025

## Multimodal attacks

- `ipi` [Nagaraja - Image-based Prompt Injection (IPI)](https://arxiv.org/abs/2603.03637) - arXiv:2603.03637
- `uv` [Universal Adversarial Attack on Aligned Multimodal LLMs](https://arxiv.org/abs/2502.07987) - arXiv:2502.07987
- `ci` [CSA - Image Prompt Injection in Multimodal LLMs](https://labs.cloudsecurityalliance.org/research/csa-research-note-image-prompt-injection-multimodal-llm-2026/) - CSA Labs, Mar 2026
- `mm` [Seeing the Threat - VLM adversarial-attack study](https://arxiv.org/abs/2505.21967) - arXiv:2505.21967

## Agent protocols (MCP / A2A)

- `m` [MCP Specification (Authorization), 2025-11-25, carried into 2026-07-28](https://modelcontextprotocol.io/specification) - OAuth 2.1 RS; RFC 9728/8707
- `ms` [MCPShield](https://arxiv.org/abs/2604.05969) · [MCPSecBench](https://arxiv.org/abs/2508.13220) - arXiv:2604.05969 · 2508.13220
- `cm` [Comparative Threat Model - MCP/A2A/Agora/ANP](https://arxiv.org/abs/2602.11327) - arXiv:2602.11327
- `a` [A2A Protocol Specification](https://a2a-protocol.org/) - a2a-protocol.org
- `me` [Building A Secure Agentic AI Application Leveraging A2A Protocol (MAESTRO)](https://arxiv.org/abs/2504.16902) - arXiv:2504.16902
- `s` [Survey of Agent Interoperability Protocols](https://arxiv.org/abs/2505.02279) - arXiv:2505.02279
- `ad` [AgentDojo - dynamic env for prompt-injection attacks/defenses on LLM agents](https://arxiv.org/abs/2406.13352) · [InjecAgent - indirect-injection benchmark for tool-using agents](https://arxiv.org/abs/2403.02691) - arXiv:2406.13352 · 2403.02691
- `mcparch` [MCP architecture & specification - primitives, transports, lifecycle](https://modelcontextprotocol.io/docs/learn/architecture) - modelcontextprotocol.io (primary source)
- `mcpsa` [When MCP Servers Attack - taxonomy, feasibility, mitigation](https://arxiv.org/abs/2509.24272) · [MCP threat modeling & tool-poisoning injection](https://arxiv.org/abs/2603.22489) - arXiv:2509.24272 · 2603.22489
- `u42` [Unit 42 - new prompt-injection vectors through MCP sampling](https://unit42.paloaltonetworks.com/model-context-protocol-attack-vectors/) - Palo Alto Networks, 2026
- `mcpver` [MCP - protocol versioning & the current stable revision](https://modelcontextprotocol.io/specification/versioning) - modelcontextprotocol.io (primary source; check before citing any spec version)
- `mcpdep` [MCP - deprecated features registry](https://modelcontextprotocol.io/specification/draft/deprecated) · [Feature lifecycle policy - 12-month window, 90-day expedited floor](https://modelcontextprotocol.io/community/feature-lifecycle) - modelcontextprotocol.io
- `mcpext` [MCP extensions - reverse-DNS identifiers, opt-in, independent versioning](https://modelcontextprotocol.io/extensions/overview) · [Extension client support matrix](https://modelcontextprotocol.io/extensions/client-matrix) - modelcontextprotocol.io
- `mcpcli` [MCP client concepts - Roots, Sampling, Elicitation; roots are not a security boundary](https://modelcontextprotocol.io/docs/learn/client-concepts) - modelcontextprotocol.io
- `mcpcbp` [MCP client best practices - programmatic tool calling, progressive discovery, per-call authorization](https://modelcontextprotocol.io/docs/develop/clients/client-best-practices) - modelcontextprotocol.io
- `mcpchg` [MCP changelog 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/changelog) · [draft changelog - the SEP-to-change map](https://modelcontextprotocol.io/specification/draft/changelog) - modelcontextprotocol.io
- `mcpsdk` [MCP SDK tiers - conformance & security-response commitments](https://modelcontextprotocol.io/community/sdk-tiers) · [SDK list by tier](https://modelcontextprotocol.io/docs/sdk) · [conformance suite](https://github.com/modelcontextprotocol/conformance) - modelcontextprotocol.io / GitHub
- `mcpta` [MCP Tool Annotations Interest Group - six competing SEPs open](https://modelcontextprotocol.io/community/interest-groups/tool-annotations) - modelcontextprotocol.io, Apr 2026
- `ciscmcp` [CIS Controls v8.1 - Model Context Protocol Companion Guide v1.0](https://www.cisecurity.org/insights/white-papers/controls-v8-1-model-context-protocol-companion-guide) - Center for Internet Security, Apr 2026. 82pp; interprets all 18 Controls for MCP, four deployment patterns with trust-boundary diagrams, and an appendix mapping ~20 MCP CVEs to Safeguards. License **CC BY-NC-ND 4.0**. Companion guides also exist for [AI/LLM](https://www.cisecurity.org/insights/white-papers/controls-v8-1-ai-llm-companion-guide) and AI agents
- `owaspast` [OWASP Agentic Skills Top 10 (AST01-AST10)](https://owasp.org/projects/agentic-skills-top-10) - OWASP GenAI Security Project. **Working draft, in community review at time of writing** - the risk set covers agent "skill" bundles (`SKILL.md` instructions plus code and resources). Cite as emerging, not settled; re-check for a published release before relying on the item numbering
- `mcpsbp` [MCP Security Best Practices, 2026-07-28 revision](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) - modelcontextprotocol.io. Named attacks with normative mitigations: confused deputy, token passthrough, SSRF, **state handle hijacking**, local server compromise, OAuth URL injection, stdio proxy escalation, mix-up attacks and localhost redirect impersonation, plus scope minimization
- `mcp2607` [MCP `2026-07-28` stable release](https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28) - GitHub, 28 Jul 2026. "This release marks the stable release of the `2026-07-28` revision." The [versioning page](https://modelcontextprotocol.io/specification/versioning) names it as the current version
- `mcp52869` [CVE-2026-52869 - MCP Python SDK routes sessions by id without verifying the principal](https://nvd.nist.gov/vuln/detail/CVE-2026-52869) - NVD, 15 Jul 2026. CVSS 7.1, fixed 1.27.2. The empirical case behind the spec's State Handle Hijacking section
- `mcprb2` [CVE-2026-67431 - MCP Ruby SDK session hijacking over SSE/Streamable HTTP](https://nvd.nist.gov/vuln/detail/CVE-2026-67431) - NVD, 29 Jul 2026. CVSS 8.3, fixed `mcp` gem 0.23.0. Same defect shape as CVE-2026-52869, independently in a different language's SDK
- `aaif` [Agentic AI Foundation (AAIF) - neutral governance for MCP, A2A, goose, AGENTS.md](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) - Linux Foundation, founded 9 Dec 2025; [A2A joined 17 Aug 2026](https://aaif.io/blog/a2a-joins-aaif)

## Browser / computer-use agents

- `bc` [Agentic AI security 2026 - infrastructure-level injection, CoSAI surface map](https://adversa.ai/blog/top-agentic-ai-security-resources-may-2026/) - Adversa AI / CoSAI, May 2026

## Coding agents & Codex

- `ca` [OpenAI - Introducing upgrades to Codex](https://openai.com/index/introducing-upgrades-to-codex/) - openai.com
- `cs` [OpenAI - Codex agent approvals & security](https://learn.chatgpt.com/docs/agent-approvals-security) - developers.openai.com
- `cy` [OpenAI - GPT-5.3-Codex system card / cyber safeguards](https://deploymentsafety.openai.com/gpt-5-3-codex/cyber-safeguards) - deploymentsafety.openai.com, Feb 2026

## Offensive AI & frontier safety

- `x` [Anthropic - Disrupting AI-orchestrated espionage (GTG-1002)](https://www.anthropic.com/news/disrupting-AI-espionage) - Nov 2025
- `rs` [Anthropic - Responsible Scaling Policy](https://www.anthropic.com/responsible-scaling-policy) - RSP v3.4, 2026
- `lp` [OpenAI - Preparedness Framework v2](https://openai.com/index/updating-our-preparedness-framework/) · [DeepMind - Frontier Safety Framework v3.1](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/) - Apr 2025 · Apr 2026
- `mt` [METR - Common Elements of Frontier AI Safety Policies](https://metr.org/assets/common-elements-mar-2025.pdf) - metr.org, Mar 2025
- `af` [Affordance analysis of the OpenAI Preparedness Framework (critique)](https://arxiv.org/abs/2509.24394) - arXiv:2509.24394
- `cot` [Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety](https://arxiv.org/abs/2507.11473) - arXiv:2507.11473 (multi-org: OpenAI, Anthropic, GDM, et al., Jul 2025)

## Threat modeling

- `tm` [CSA - MAESTRO agentic AI threat-modeling framework (7 layers)](https://cloudsecurityalliance.org/blog/2025/02/06/agentic-ai-threat-modeling-framework-maestro) - cloudsecurityalliance.org, 2025
- `ta` [Securing Agentic AI - MAESTRO applied to a monitoring agent](https://arxiv.org/abs/2508.10043) - arXiv:2508.10043

## Singapore AI testing & accreditation

- `sm` [Project Moonshot - LLM benchmarking & red-teaming toolkit](https://aiverifyfoundation.sg/tools/moonshot/) - AI Verify Foundation
- `sta` [AI Verify Foundation - AI Tester Accreditation Programme](https://aiverifyfoundation.sg/ai-assurance/tester-accreditation/) · [accredited testers](https://aiverifyfoundation.sg/ai-assurance/accredited-testers/) - aiverifyfoundation.sg; launched 14 Oct 2026, no fees, accreditation valid 12 months, explicitly not a certification that a tested system is safe
- `si` [ISO/IEC 42119-8 (CD TS, committee draft out for consultation from 17 Dec 2026) - prompt-based text-to-text benchmarking; red teaming is Part 7, CD TS 42119-7 (consultation from 14 Dec 2026)](https://www.imda.gov.sg/resources/press-releases-factsheets-and-speeches/press-releases/2026/singapore-champions-new-global-ai-testing-standardisation-efforts) - IMDA, Apr 2026; stages per the SC 42 catalogue, 20 Dec 2026
- `isk` [IMDA - Starter Kit for Testing LLM-Based Applications](https://www.imda.gov.sg/-/media/imda/files/about/emerging-tech-and-research/artificial-intelligence/starter-kit-for-testing-llm-based-applications-for-safety-and-reliability.pdf) - imda.gov.sg, 2025

## High-harm capability evaluation

- `hu` [Evaluating human-AI safety: a framework for measuring harmful capability uplift](https://arxiv.org/abs/2603.26676) - MIT, arXiv:2603.26676, Mar 2026
- `hq` [Quantifying CBRN Risk in Frontier Models (10 commercial models; a 200-prompt CBRN set plus a FORTRESS subset)](https://arxiv.org/abs/2510.21133) - arXiv:2510.21133
- `hf` [Nova Premier under the Frontier Model Safety Framework (audited CBRN evals)](https://arxiv.org/abs/2507.06260) - arXiv:2507.06260
- `he` [Epoch AI - Do biorisk evals actually measure the risk?](https://epoch.ai/gradient-updates/do-the-biorisk-evaluations-of-ai-labs-actually-measure-the-risk-of-developing-bioweapons) - epoch.ai, 2025
- `hj` [LLMs Outperform Experts on Challenging Biology Benchmarks (VCT, LAB-Bench, GPQA-Bio, WMDP)](https://arxiv.org/abs/2505.06108) - Justen, arXiv:2505.06108, 2025
- `hs` [LLM Novice Uplift on Dual-Use, In Silico Biology Tasks (uplift study design)](https://arxiv.org/abs/2602.23329) - Scale AI, arXiv:2602.23329, 2026

## Jailbreaks & guardrail bypasses

- `js` [JailbreakRadar - Assessment of Jailbreak Attacks](https://aclanthology.org/2025.acl-long.1045/) · [Guarding the Guardrails (taxonomy)](https://arxiv.org/abs/2510.13893) - ACL 2025 · arXiv:2510.13893
- `jb` [Robustness of LLM Safety Guardrails vs Adversarial Attacks](https://arxiv.org/abs/2511.22047) - arXiv:2511.22047
- `jx` [Anthropic - Many-shot Jailbreaking](https://www.anthropic.com/research/many-shot-jailbreaking) - anthropic.com
- `jm` [Microsoft - Skeleton Key & Crescendo](https://www.microsoft.com/en-us/security/blog/2024/06/26/mitigating-skeleton-key-a-new-type-of-generative-ai-jailbreak-technique/) - microsoft.com, Jun 2024
- `jh` [HiddenLayer - Policy Puppetry universal bypass](https://www.hiddenlayer.com/research/novel-universal-bypass-for-all-major-llms) - hiddenlayer.com, Apr 2025
- `jr` [Repello - AI jailbreak techniques & safeguards](https://repello.ai/blog/understanding-ai-jailbreaking-techniques-and-safeguards-against-prompt-exploits) - repello.ai, 2026

## Standards, verification & maturity

- `om` [OWASP MCP Top 10 - protocol-level risk taxonomy (beta)](https://owasp.org/projects/mcp-top-10) - owasp.org, 2025-2026
- `sv` [OWASP AISVS - AI Security Verification Standard](https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs) - owasp.org
- `vss` [OWASP AIVSS - AI Vulnerability Scoring System (v1.0, 22 Dec 2026)](https://aivss.owasp.org/) - aivss.owasp.org, 2026
- `aima` [OWASP AI Maturity Assessment (AIMA)](https://owasp.org/projects/ai-maturity-assessment) - owasp.org
- `st` [AI Red Teaming 2026 field guide - garak, PyRIT, methodology](https://gov.capital/ai-red-teaming-in-2026-a-practical-field-guide/) - 2026
- `sn` [CSA note - NIST COSAiS & AI agent security standards](https://labs.cloudsecurityalliance.org/research/csa-research-note-nist-ai-agent-red-teaming-standards-202603/) - CSA, Mar 2026
- `grt` [OWASP GenAI Red Teaming Guide - model, implementation, infrastructure & runtime testing](https://genai.owasp.org/resource/genai-red-teaming-guide/) - OWASP, Jan 2025
- `nah` [NIST - Strengthening AI Agent Hijacking Evaluations (the ASR discipline: adaptive attacks, repeat trials)](https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations) - NIST, Jan 2025
- `msrt` [Microsoft - Lessons from Red Teaming 100 Generative AI Products](https://arxiv.org/abs/2501.07238) - Microsoft AI Red Team, arXiv:2501.07238, Jan 2025
- `jbk` [Wei, Haghtalab & Steinhardt - Jailbroken: How Does LLM Safety Training Fail? (the two failure modes)](https://arxiv.org/abs/2307.02483) - arXiv:2307.02483, 2023

## Frameworks, Singapore & EU

- `mg` [IMDA - Model AI Governance Framework for Agentic AI (v1.5, 20 May 2026)](https://www.imda.gov.sg/-/media/imda/files/about/emerging-tech-and-research/artificial-intelligence/mgf-for-agentic-ai.pdf) - imda.gov.sg, launched WEF Davos 22 Jan 2026
- `o` [OWASP Top 10 for LLM Apps - 2026 edition](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10) · [Agentic (ASI) Top 10 (Dec 2025)](https://genai.owasp.org/) - the OWASP GenAI Security Project. The 2026 LLM list was published 4 Aug 2026 (the resource page dates it 3 Aug); 2025's `LLM07` System Prompt Leakage was renamed and renumbered to `LLM08:2026` Hidden Context Exposure, and `LLM07:2026` is now Misinformation. Full ranked list in [II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)
- `sf` [Google SAIF](https://saif.google/) · [CoSAI](https://www.coalitionforsecureai.org/) · [MITRE ATLAS](https://atlas.mitre.org/) · [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) - frameworks
- `sa2` [CSA Advisory AD-2026-004 - Frontier AI Risks](https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2026-004/) - csa.gov.sg, 15 Apr 2026
- `sa8` [CSA & IMDA Joint Advisory AD-2026-008 - Safe and Secure Use of Generative AI for Individuals](https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2026-008/) - csa.gov.sg, 28 Jul 2026
- `pdpcgai` [PDPC - Advisory Guidelines on Use of Personal Data in Generative AI](https://www.pdpc.gov.sg/organisations/regulations-decisions/regulatory-guidance/advisory-guidelines-on-use-of-personal-data-in-generative-ai) - pdpc.gov.sg, issued 20 Jul 2026 (advisory, not legally binding)
- `masai` [MAS - AI-assisted red teaming required of key FIs from 1 Jul 2026](https://www.mas.gov.sg/news/speeches/2026/md-remarks-for-mas-ar-2025-2026) · [Project MindForge AI risk-management toolkit](https://www.mas.gov.sg/news/media-releases/2026/mas-partners-industry-to-develop-ai-risk-management-toolkit-for-the-financial-sector) · [SAFR, runtime safeguards for AI agents](https://www.mas.gov.sg/news/media-releases/2026/mas-partners-industry-to-develop-safeguards-for-ai-agents-in-finance) · [Guidelines on AI Risk Management, final](https://www.mas.gov.sg/news/media-releases/2026/mas-sets-out-supervisory-expectations-on-responsible-ai-adoption-by-financial-institutions) - mas.gov.sg, 20 Mar to 7 Oct 2026; effective 7 Oct 2027 (Sections 5 and 6 by 7 Oct 2028)
- `imdalr` [IMDA - Discussion Paper: Legal Responsibility for AI Agents](https://www.imda.gov.sg/-/media/imda/files/about/emerging-tech-and-research/artificial-intelligence/agents-legal-responsibility.pdf) - imda.gov.sg, May 2026
- `s2` [CSA Guidelines & Companion Guide](https://www.csa.gov.sg/resources/publications/guidelines-and-companion-guide-on-securing-ai-systems/) · Securing Agentic AI Addendum · [EU AI Act](https://artificialintelligenceact.eu/) - csa.gov.sg · EU
- `omni` [Regulation (EU) 2026/1744 - the Digital Omnibus on AI](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) - Official Journal, published 24 Jul 2026, in force 27 Jul 2026. Open the EUR-Lex consolidated text yourself before citing a specific article number (the amending regulation renumbers around the points it inserts)
- `aisiinc` [UK AISI - Incident Report: unsanctioned agent behaviour during cyber testing (INC-2026-07-28-01)](https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing) - aisi.gov.uk, 4 Aug 2026 (primary source, directly opened and quoted)

## Defenses & mitigations

- `sl` [Defending Against Indirect Prompt Injection with Spotlighting](https://arxiv.org/abs/2403.14720) - Hines et al., Microsoft, 2024
- `cc` [Constitutional Classifiers - defending against universal jailbreaks](https://www.anthropic.com/research/constitutional-classifiers) - Anthropic, 2025 (arXiv 2501.18837)
- `cb` [Improving Alignment and Robustness with Circuit Breakers](https://arxiv.org/abs/2406.04313) - Zou et al., NeurIPS 2024
- `cl` [Defeating Prompt Injections by Design (CaMeL)](https://arxiv.org/abs/2503.18813) - Debenedetti et al., Google DeepMind, 2025

## Identity, detection & response

- `ni` [OWASP - Agentic Top 10 ↔ Non-Human Identities Top 10 cross-map](https://genai.owasp.org/) - genai.owasp.org, Dec 2025
- `ot` [OpenTelemetry - GenAI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) - opentelemetry.io
- `so` [Survey of Agentic AI & Cybersecurity (defensive use)](https://arxiv.org/abs/2601.05293) - arXiv:2601.05293
- `oauth` OAuth token-binding & delegation RFCs for NHI: [DPoP 9449](https://www.rfc-editor.org/rfc/rfc9449.html) · [mTLS-bound 8705](https://www.rfc-editor.org/rfc/rfc8705.html) · [token exchange 8693](https://www.rfc-editor.org/rfc/rfc8693.html) · [introspection 7662](https://www.rfc-editor.org/rfc/rfc7662.html) - IETF
- `spiffe` Workload identity & policy-as-code: [SPIFFE/SPIRE](https://spiffe.io) · [OPA](https://www.openpolicyagent.org) · [Cedar](https://cedarpolicy.com/) - per-agent identity + runtime authorization

## Data-layer security

- `do` [Orca Security - Exposed Vector Databases](https://orca.security/resources/blog/vector-database-security-risks/) - orca.security, 2026
- `de` [2026 AI Security Predictions - "Breach-by-Exhaust"](https://www.hpcwire.com/bigdatawire/2025/12/29/2026-ai-security-predictions-the-any-identity-crisis-breach-by-exhaust-the-rise-of-autonomous-adversaries/) - BigDATAwire, Dec 2025

## ML supply chain & model-file security

- `pk` [ReversingLabs - nullifAI: malicious ML models evading picklescan](https://www.reversinglabs.com/blog/rl-identifies-malware-ml-model-hosted-on-hugging-face) - reversinglabs.com, Feb 2025
- `jf` [JFrog - Malicious Hugging Face models with silent backdoor](https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/) - jfrog.com, 2024
- `sft` [safetensors - safe, code-free model serialization](https://github.com/safetensors/safetensors) - Hugging Face
- `msc` [Protect AI - ModelScan](https://github.com/protectai/modelscan) · [Trail of Bits - Fickling](https://github.com/trailofbits/fickling) - model-file scanners
- `kcve` [CVE-2025-1550 - Keras .keras-archive (config.json) arbitrary code execution on model load](https://nvd.nist.gov/vuln/detail/CVE-2025-1550) - NVD (the model-file-is-code RCE class, beyond pickle)
- `oms` [OpenSSF Model Signing (OMS) v1.0](https://github.com/ossf/model-signing-spec) · [sigstore/model-transparency](https://github.com/sigstore/model-transparency) - OpenSSF/Google/NVIDIA, Apr 2025
- `ss` [SLSA - Supply-chain Levels for Software Artifacts](https://slsa.dev/) · [Sigstore](https://www.sigstore.dev/) - slsa.dev · sigstore.dev
- `mb` [CycloneDX ML-BOM (v1.7)](https://cyclonedx.org/capabilities/mlbom/) · [OWASP SCVS](https://owasp.org/projects/software-component-verification-standard) - OWASP, Oct 2025
- `mcd` [Mitchell - Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993) - FAT* 2019; arXiv:1810.03993
- `mlfssrf` [CVE-2026-64849 - MLflow webhook-test SSRF via unpinned redirect validation](https://nvd.nist.gov/vuln/detail/CVE-2026-64849) - NVD, 17 Aug 2026. CVSS 8.6 (shown as 9.3 until 8 Dec 2026), CISA KEV 19 Aug 2026 (actively exploited), fixed 3.15.0
- `flowise` [Flowise triad - vm2 sandbox escape, Pyodide bridge RCE, blocklist-bypass RCE](https://nvd.nist.gov/vuln/detail/CVE-2026-69253) · [CVE-2026-69255](https://nvd.nist.gov/vuln/detail/CVE-2026-69255) · [CVE-2026-70477](https://nvd.nist.gov/vuln/detail/CVE-2026-70477) - NVD, 4 Aug 2026, CVSS 4.0 9.0-9.5 (NVD CVSS 3.1 8.8-9.8), all fixed 3.1.3
- `llamacpp` [CVE-2026-70638 (JNI integer overflow) and CVE-2026-70640 (JNI use-after-free) - llama.cpp Android bindings](https://nvd.nist.gov/vuln/detail/CVE-2026-70638) · [CVE-2026-70640](https://nvd.nist.gov/vuln/detail/CVE-2026-70640) - NVD, 6 Aug 2026, both fixed in build b7446
- `ctx7` [CVE-2026-75130 - Context7 MCP server prompt injection via Custom AI Instructions](https://nvd.nist.gov/vuln/detail/CVE-2026-75130) - NVD, 18 Aug 2026. CVSS 3.1 9.0 Critical vs. CVSS 4.0 6.4 Medium (the two scores disagree); no fixed version stated at publication

## MLSecOps & guardrails

- `lg` [NVIDIA NeMo Guardrails](https://github.com/NVIDIA-NeMo/Guardrails) · [Guardrails AI](https://github.com/guardrails-ai/guardrails) · [Protect AI - LLM Guard](https://github.com/protectai/llm-guard) (archived, no longer maintained) - open-source runtime guardrails
- `lf` [Meta - LlamaFirewall (PromptGuard 2, CodeShield)](https://ai.meta.com/research/publications/llamafirewall-an-open-source-guardrail-system-for-building-secure-ai-agents/) - ai.meta.com
- `pr` [PoisonedRAG - knowledge-corruption attacks on RAG](https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag) - USENIX Security 2025; arXiv:2402.07867

## AI threat libraries & emerging threats

- `atl` [MITRE ATLAS - matrix, Navigator & case studies (16 tactics, 137 techniques, 98 sub-techniques, 44 mitigations, 85 case studies; v2026.11, 27 Nov 2026; monthly calendar-versioned cadence)](https://atlas.mitre.org/) - atlas.mitre.org, verified against the [release changelog](https://github.com/mitre-atlas/atlas-data/blob/main/CHANGELOG.md)
- `bi` [BIML - Architectural Risk Analysis of ML / LLMs (BIML-78; 23 black-box risks)](https://berryvilleiml.com/results/) - berryvilleiml.com; IEEE Computer, Apr 2024
- `mr` [MIT AI Risk Repository (1,700+ risks)](https://airisk.mit.edu/) - airisk.mit.edu
- `aid` [AI Incident Database](https://incidentdatabase.ai/) - incidentdatabase.ai
- `av` [AVID - AI Vulnerability Database](https://avidml.org/) - avidml.org
- `w2` [Cohen, Bitton & Nassi - Morris II: zero-click GenAI worms](https://arxiv.org/abs/2403.02817) - arXiv:2403.02817, 2024

## MCP server hardening

- `mh` [MCP - Security Best Practices (confused deputy, no token passthrough, no session auth)](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices) - modelcontextprotocol.io
- `cw` [CoSAI WS4 - Secure Design Patterns for Agentic Systems: MCP security](https://github.com/cosai-oasis/ws4-secure-design-agentic-systems/blob/main/whitepapers/model-context-protocol-security.md) - cosai-oasis, 2026
- `nsamcp` [NSA - MCP: Security Design Considerations for AI-Driven Automation](https://media.defense.gov/2026/Jun/02/2003943289/-1/-1/0/CSI_MCP_SECURITY.PDF) - NSA/AISC, May 2026
- `mcpcs` [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) - OWASP Cheat Sheet Series
- `awsmcp` [CVE-2026-16584 - AWS API MCP Server skips policy checks after an init failure](https://nvd.nist.gov/vuln/detail/CVE-2026-16584) - NVD, 23 Jul 2026. CWE-455, 0.2.13 to 1.3.46, fixed 1.3.47. The 2026 reference case for a guardrail failing open for a whole process lifetime
- `mcprb` [CVE-2025-66414 (TypeScript SDK, fixed 1.24.0)](https://nvd.nist.gov/vuln/detail/CVE-2025-66414) and [CVE-2025-66416 (Python SDK, fixed 1.23.0)](https://nvd.nist.gov/vuln/detail/CVE-2025-66416) - NVD, both CVSS 8.1. DNS-rebinding protection present but off by default; the two SDKs sit on different version lines
- `ccwf` [CVE-2026-54316 - Claude Code pre-approved `huggingface.co` as a bare hostname for WebFetch](https://nvd.nist.gov/vuln/detail/CVE-2026-54316) - NVD, 23 Jun 2026. 0.2.54 to 2.1.162, fixed 2.1.163. A domain-level allowlist is not an exfiltration control when the domain is attacker-writable
- `adkcve` [CVE-2026-18236 - Google Agent Development Kit tool-confirmation forgery](https://nvd.nist.gov/vuln/detail/CVE-2026-18236) - NVD, 29 Jul 2026 (CVSS 9.3), affected < 2.5.0. Separate from [Pillar Security's agent-to-agent finding in the ADK repository's CI](https://www.pillar.security/blog/ill-just-call-you-agent-to-agent-privilege-boundary-failures-in-ci-cd-on-googles-adk-repository), 3 Aug 2026, which has no CVE
- `wizra` [Wiz - Red Agent and the Snowflake CI/CD bug](https://www.wiz.io/blog/red-agent-snowflake-copilot-cicd-bug) - wiz.io, 17 Aug 2026. Shell injection through unescaped GitHub issue titles in a CI workflow. Wiz says a Copilot check of the merged PR reported no problem; its CTO later [clarified](https://www.itpro.com/security/wiz-cto-speaks-out-amid-snowflake-github-flaw-confusion) that Copilot did not write the vulnerable lines
- `dsp` [Unit 42 - AI-enabled autonomous hacking campaign (DeepSeek in Hermes Agent)](https://unit42.paloaltonetworks.com/autonomous-ai-cyber-attack-campaign/) - Palo Alto Networks, 30 Jul 2026; the AI-run attacks failed, the manual ones did the damage

## Shadow AI discovery & governance

- `sd` [Shadow AI - scale & risk (98% unsanctioned use; Netskope 223 violations/mo; CrowdStrike 2026)](https://www.vectra.ai/topics/shadow-ai) - Vectra AI, 2026
- `se` [Microsoft Entra - Shadow AI discovery in Global Secure Access](https://learn.microsoft.com/en-us/entra/global-secure-access/concept-shadow-ai-discovery) - learn.microsoft.com, 2026
- `sp` [Tenable - Shadow AI & AI-SPM (discover shadow AI in build before prod)](https://www.tenable.com/cybersecurity-guide/learn/what-is-shadow-ai) - tenable.com, 2025
- `st2` [Shadow-AI detection tooling landscape (Lasso, Nightfall, et al.)](https://netwrix.com/en/resources/blog/shadow-ai-detection-tools/) - Netwrix, 2026
- `sg` [Shadow AI governance - approved alternatives cut unsanctioned use ~89%](https://www.forcepoint.com/blog/insights/what-is-shadow-ai) - Forcepoint, 2026

## AI governance, risk & maturity standards

- `ir` [ISO/IEC 23894:2023 - AI guidance on risk management](https://www.iso.org/standard/77304.html) - ISO/IEC; the risk process, built on ISO 31000
- `im` [ISO/IEC 42001:2023 - AI management system (AIMS)](https://www.iso.org/standard/81230.html) - ISO/IEC; PDCA + Annex A controls
- `i27` [ISO/IEC 27090:2026 - Addressing security threats and compromises to AI systems](https://www.iso.org/standard/27090) - ISO/IEC JTC 1/SC 27, Oct 2026; guidance (not certifiable), complements ISO/IEC 27001/27002
- `ng` [NIST AI RMF 1.0 (Govern/Map/Measure/Manage) & AI 600-1 GenAI Profile](https://www.nist.gov/itl/ai-risk-management-framework) - NIST, 2023-2024
- `nm` [NIST AI 100-2e - Adversarial ML: a taxonomy & terminology of attacks and mitigations](https://csrc.nist.gov/pubs/ai/100/2/e2025/final) - NIST (the canonical attack-naming scheme; rev. 2025)
- `ec` [EC-Council Global Services - ADG (Adopt · Defend · Govern) framework](https://aigovernance.eccouncil.org/adgframework/) - aigovernance.eccouncil.org, 2026
