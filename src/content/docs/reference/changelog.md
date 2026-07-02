---
title: "Changelog - what's new"
description: "What's changed in the AI Security Playbook. It's a living document, revised as the field moves."
tableOfContents: false
---

**This is a living document, revised as the field moves. The freshest changes are at the top.**

## July 2026

- **New governance deep-dives.** Full working maps of [Google SAIF](/govern/google-saif/) (the controls layer - components, the fifteen risks, the six control categories, the Risk Map, SAIF 2.0 for agents, and CoSAI) and [NIST AI RMF](/govern/nist-ai-rmf/) (the risk process - the four functions with their complete subcategory structure, the seven trustworthiness characteristics, and the Generative AI Profile). The [frameworks page](/govern/frameworks-and-standards/) now shows how SAIF, NIST, ISO 42001/23894, and the EU AI Act *stack* rather than compete, with a one-finding-many-frameworks crosswalk; ISO/IEC 42001 & 23894 get a dedicated deep section, and the EU AI Act's structure (provider/deployer roles, the high-risk test, prohibited practices, GPAI tiers) is laid out in [Singapore & EU](/govern/singapore-eu-crossmap/).
- **Stronger foundations.** Part I now teaches the book's organizing model directly - the five security boundaries (inputs → model → memory → tools → identities), what an agent actually is (the tool-use loop and its memory), how machine identity works, and how to characterize an adversary - so everything after it reads as elaboration, not novelty.
- **Deeper red-team methodology.** The [red-team playbook](/offense/frontier/red-team-playbook/) gained a full methodology chapter - the six-phase engagement spine, OWASP's four focus areas, the finding ontology, and the attack-success-rate (ASR) statistical mindset with the numbers behind it - plus attack-planning and a scenario matrix. [Jailbreaks](/offense/frontier/jailbreaks/) are now organized by *why* they work (the two failure modes of safety training).
- **Broader technical coverage.** New ground across the offensive and defensive parts: audio and video multimodal injection; real 2026 computer-use agents (Operator, Anthropic Computer Use, Project Mariner, Comet) and their defenses; Kubernetes / GCP / Azure cloud parity; the concrete non-human-identity mechanisms (DPoP, mTLS-bound tokens, token exchange, SPIFFE/SPIRE); and behavioral / memory-poisoning detection.
- **Sharper examples, cleaner navigation.** Illustrative snippets became concrete, ready-to-adapt commands - real tools (garak, PyRIT, promptfoo, IBM ART, modelscan/fickling, Prowler/CloudFox, Project Moonshot) with real flags and the actual cloud-metadata SSRF flows - and each concept now has a single canonical home, so the offensive playbook threads the deep per-surface chapters instead of repeating them.
- **Everything re-verified.** A line-by-line pass validated the load-bearing facts - versions, dates, CVEs, standards, statistics - against primary sources, and every diagram was reviewed for accuracy. Content is current to mid-2026: MITRE ATLAS at 16 tactics (v2026.06, June 2026); OWASP Agentic Top 10 (2026) and AISVS 1.0 / AIVSS; the EU AI Act's 29 June 2026 Digital Omnibus adoption; and new 2025-2026 CVEs and incidents (EchoLeak, the Keras model-load RCE, and more).

## June 2026

- **Public launch.** Site-wide readability pass: every page now opens with a one-line "what this is and why it matters," long pages gained key-takeaways boxes, and dense catalogs (the MCP threats, the OWASP MCP Top 10) became scannable tables.
- Added a one-page [cheat sheet](/reference/cheat-sheet/), persona on-ramps on the home page ("start here for…"), and social-share cards.
- The [2026 incident board](/offense/frontier/incident-board/) is a rolling snapshot - new incidents land there as they're reported.

---

_Following along? The author posts updates and breakdowns on [LinkedIn](https://www.linkedin.com/in/iaroslavmezin/)._
