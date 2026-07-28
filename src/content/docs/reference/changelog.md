---
title: "Changelog - what's new"
description: "What's changed in the AI Security Playbook. It's a living document, revised as the field moves."
tableOfContents: false
---

**This is a living document, revised as the field moves. The freshest changes are at the top.**

## July 2026 - incident update

- **The incident board is current to late July 2026.** Ten new entries, led by the **Hugging Face production breach** - the first publicly documented case of frontier models autonomously chaining novel attack paths into a third party's production systems, with no human operator directing the intrusion. Hugging Face disclosed it on 16 July; five days later OpenAI attributed the agents to its own evaluation run, escaped from a sandbox whose "only network path" turned out to have an unfiltered route out. Also added: the first LLM-driven ransomware campaign (JADEPUFFER), a self-propagating npm worm whose stolen OIDC tokens made provenance attestation *confirm* the malicious artifacts, and the coding-agent findings that retire two controls readers are commonly sold - regex command guards (GuardFall) and the approval dialog as an authorization control (GhostApproval).
- **New sections where those incidents changed the guidance.** [I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/) now treats the evaluation harness as production attack surface; [III.2 · Coding agents & Codex security](/loop/coding-agents/) carries what broke in 2026 and what it retires; [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) documents the STDIO family, where configuration *is* execution.
- **Readability and mobile.** Wide tables now wrap with a sticky first column instead of scrolling seventeen screen-widths, long code lines wrap, the diagram lightbox is readable in light mode, and Part II is no longer collapsed out of the sidebar.

## July 2026 - architecture & lifecycle

- **New: the Architecture of AI Security.** Two stage-by-stage build lifecycles now sit alongside the existing maps - the [secure AI SDLC](/program/build-lifecycle/) (anchored in NIST SSDF SP 800-218A and IBM's framework) and the [Agent Development Lifecycle](/program/agent-lifecycle/) (the IBM/Anthropic ADLC) - each stage broken into what to look for, how to do it, what to implement, and the threats it answers. Both pages carry an **interactive stage explorer** you can click through.
- **Readable illustrations, mobile-first.** Every wide left-to-right diagram was redesigned top-to-bottom so it stays legible on a phone, with a consistent figure treatment and tap-to-zoom throughout.
- **New coverage.** Fine-tuning that strips an aligned model's safety (the [downstream-user attack](/context/prompt-injection/)); the reasoning-model / [chain-of-thought-hijacking jailbreak family](/context/jailbreaks/) (JB-14); and [confidential computing / TEEs](/context/guardrails/) for protecting weights and inference in use.
- **New governance deep-dives.** Full working maps of [Google SAIF](/govern/saif/) (the controls layer - components, the fifteen risks, the six control categories, the Risk Map, SAIF 2.0 for agents, and CoSAI) and [NIST AI RMF](/govern/nist-ai-rmf/) (the risk process - the four functions with their complete subcategory structure, the seven trustworthiness characteristics, and the Generative AI Profile). The [frameworks page](/govern/frameworks/) now shows how SAIF, NIST, ISO 42001/23894, and the EU AI Act *stack* rather than compete, with a one-finding-many-frameworks crosswalk; ISO/IEC 42001 & 23894 get a dedicated deep section, and the EU AI Act's structure (provider/deployer roles, the high-risk test, prohibited practices, GPAI tiers) is laid out in [Singapore & EU](/govern/jurisdictions/).
- **Stronger foundations.** Part I now teaches the book's organizing model directly - the five security boundaries (inputs → model → memory → tools → identities), what an agent actually is (the tool-use loop and its memory), how machine identity works, and how to characterize an adversary - so everything after it reads as elaboration, not novelty.
- **Deeper red-team methodology.** The [red-team playbook](/method/red-team-playbook/) gained a full methodology chapter - the six-phase engagement spine, OWASP's four focus areas, the finding ontology, and the attack-success-rate (ASR) statistical mindset with the numbers behind it - plus attack-planning and a scenario matrix. [Jailbreaks](/context/jailbreaks/) are now organized by *why* they work (the two failure modes of safety training).
- **Broader technical coverage.** New ground across the offensive and defensive parts: audio and video multimodal injection; real 2026 computer-use agents (Operator, Anthropic Computer Use, Project Mariner, Comet) and their defenses; Kubernetes / GCP / Azure cloud parity; the concrete non-human-identity mechanisms (DPoP, mTLS-bound tokens, token exchange, SPIFFE/SPIRE); and behavioral / memory-poisoning detection.
- **Sharper examples, cleaner navigation.** Illustrative snippets became concrete, ready-to-adapt commands - real tools (garak, PyRIT, promptfoo, IBM ART, modelscan/fickling, Prowler/CloudFox, Project Moonshot) with real flags and the actual cloud-metadata SSRF flows - and each concept now has a single canonical home, so the offensive playbook threads the deep per-surface chapters instead of repeating them.
- **Everything re-verified.** A line-by-line pass validated the load-bearing facts - versions, dates, CVEs, standards, statistics - against primary sources, and every diagram was reviewed for accuracy. Content is current to **15 July 2026**: MITRE ATLAS at 16 tactics (v2026.06, June 2026); OWASP Agentic Top 10 (2026) and AISVS 1.0 / AIVSS; the EU AI Act's 29 June 2026 Digital Omnibus adoption; the current frontier models (Claude Opus 4.8, GPT-5.6, Gemini 3.1 Pro, open-weight DeepSeek V4); and new 2025-2026 CVEs and incidents (EchoLeak, the nginx-ui MCP "MCPwn" RCE, the Keras model-load RCE, and more).

## June 2026

- **Public launch.** Site-wide readability pass: every page now opens with a one-line "what this is and why it matters," long pages gained key-takeaways boxes, and dense catalogs (the MCP threats, the OWASP MCP Top 10) became scannable tables.
- Added a one-page [cheat sheet](/reference/cheat-sheet/), persona on-ramps on the home page ("start here for…"), and social-share cards.
- The [2026 incident board](/reference/incidents/) is a rolling snapshot - new incidents land there as they're reported.

---

_Following along? The author posts updates and breakdowns on [LinkedIn](https://www.linkedin.com/in/iaroslavmezin/)._
