---
title: "Security vs safety & the threat landscape"
description: "Safety is unintended harm; security is an adversary - and three structural properties break traditional appsec."
---

**Safety is about a system failing on its own; security is about an adversary - and three structural properties of AI break the appsec playbook you already know.**

**Safety** concerns unintended harms from a system working as designed (bias, hallucination, harmful content). **Security** concerns harms from an adversary acting against the system or wielding it (evasion, theft, poisoning, injection, weaponization). This playbook is about security. Three structural properties break traditional appsec:

- **Instructions and data share one channel.** No prepared-statement equivalent exists; the model cannot reliably separate a developer's instruction from text it read. Root of prompt injection.
- **The trust boundary now includes weights and data.** A model is a binary trained on data you may not control; both can carry backdoors no code review finds.
- **Behavior is probabilistic and emergent.** Defenses degrade under adaptive pressure; offensive capabilities appear with scale rather than being coded.

:::note[Diagnostic - context-CIA]
For agents, reinterpret CIA around the *context window*: confidentiality (can an attacker read the system prompt or another tenant's data), integrity (can an attacker inject instructions the model acts on), availability (can an attacker exhaust the loop). Most real incidents are context-integrity failures.
:::

## Who attacks AI, and how the surface widens

The actor set is the familiar one - nation-states (e.g. GTG-1002, the Chinese state-sponsored actor Anthropic disclosed in Nov 2025 as the first reported AI-orchestrated espionage campaign, using an agent to run ~80-90% of the intrusion against ~30 targets autonomously; see [II.14](/offense/frontier/offensive-ai/)), financially-motivated criminals, insiders, hacktivists, and researchers - but AI hands each of them new leverage:

- **Cheaper sophisticated tooling** - capability that used to require a team is now a prompt away.
- **Machine-speed execution** - attacks that ran at human pace now run at machine pace.
- **A new social-engineering medium.** **Synthetic media** belongs in the landscape: deepfaked voice and video already enable high-value fraud and impersonation, and detection is unreliable, so the defensive answer is shifting toward *provenance* - content-authenticity standards like **C2PA** (v2.x, now advancing toward ISO 22144) and Adobe's C2PA-based **Content Credentials**, which cryptographically sign an asset's origin and edit history.

Treat "is this media real?" as an identity/verification problem, not a detection problem - provenance attests an asset's origin and edit history, not that its content is truthful, and coverage is still far from universal.

:::note[Characterizing the adversary - the attacker model]
Before modeling a specific system ([I.8](/foundations/threat-modeling/)), fix the adversary along the three axes the field's taxonomies (NIST AI 100-2) share:
- **Goal** - break **integrity** (make it act wrongly), **availability** (deny or exhaust it), **privacy** (extract data or the model itself), or enable **misuse** (weaponize a capability).
- **Capability** - can they only send inputs, plant content the system will *ingest*, tamper with *training data*, or supply a *model/dependency*?
- **Knowledge / access** - **black-box** (query only - the common case for a hosted model) vs **white-box** (weights and gradients - an open-weight model or an insider). More access buys stronger, more reliable attacks.

Name those three and the attack *class* follows: **evasion** and **prompt injection** at inference, **poisoning** and **backdoors** at training, and **extraction / model inversion / membership inference** against privacy. Part II is these classes in depth - this is the vocabulary they assume.
:::

:::tip[For the organization]
- One risk register, right owners: security to the security function, safety/governance to risk and legal. Many orgs stall because neither owns it.
- Treat weights and training/RAG data as a new asset class needing the same provenance discipline as code.
- Add deepfake-aware verification to high-value workflows (payments, executive requests, identity proofing): call-back channels, code words, provenance checks - not human eyeballing.
:::

```text title="Security-vs-safety triage (use on any AI feature)"
[ ] Adversary or accident? Route to the right owner: security function vs risk/legal, one register.
[ ] Weights + training/RAG data listed as assets with provenance? (signing, lineage)
[ ] Context-CIA: can an attacker read the system prompt / inject instructions / exhaust the loop?
[ ] High-value human workflows (payments, exec requests, identity) have deepfake-aware callbacks / code words / C2PA checks - not eyeballing?
[ ] Synthetic-media incidents in scope: is provenance (C2PA) verification wired into intake?
```
