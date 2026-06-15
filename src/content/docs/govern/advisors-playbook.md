---
title: "The advisor's playbook"
description: "Turning the playbook into a method - assess, explain, recommend - plus running an AI risk assessment and standing up a governance program."
---

**This is the consulting layer of the playbook: how to turn everything else into work a client will pay for - assess what they have, explain it to a board, recommend what to fix first, then stand up the program that keeps it fixed.**

:::note[Key takeaways]
- The deliverable that wins the room is not a framework name - it is the ability to run the whole sequence end-to-end: discover, assess, govern, report.
- The riskiest gap in most AI risk work is a missing yardstick: without a stated risk appetite, "evaluate" has no line to measure against.
- The method of record is **ISO/IEC 23894** run inside an **ISO/IEC 42001** management system, with **NIST AI RMF's** Map - Measure - Manage as the operating cadence.
:::

Turns the playbook into a method: **assess**, **explain**, **recommend**.

### Assess

Inventory every AI system (incl. vendor/SaaS) with model+provenance, data sources, tools, autonomy, who can be harmed. Classify by capability (advisory/assistive/agentic). Map the workflow to find where untrusted content enters and consequential actions exit. Threat-model (name ATLAS/OWASP). Gap-assess against NIST AI RMF / ISO 42001 + SAIF/CSA; record residual risk. For the recommendation set itself, work straight from the risk→prioritized-controls matrix ([III.1](/defense/defense-and-tooling/)), score gaps with AIVSS and stage them on the maturity ladder ([IV.2](/govern/standards-verification-maturity/)), and walk the end-to-end method on the capstone ([IV.6](/govern/end-to-end-spine/)).

:::note[Risk-statement template]
"System X uses [model/provenance] with [autonomy] over [data/tools]; an attacker via [entry] could achieve [impact] mapped to [ATLAS/OWASP]; current controls reduce but don't eliminate this; residual risk is [H/M/L]." If you can't fill every slot, the assessment is incomplete.
:::

### Explain (board spine)

```text title="Board risk statement (template)"
Risk: "Our support agent can read CRM data and send email - an injected web page or
  ticket could make it exfiltrate customer records (the lethal trifecta)."
Likelihood / impact: <H/M/L>   Exposure: <tier-1 systems affected>
Ask: fund spotlighting + outbound-action gating (III.1) this quarter; target residual <L>.
# one risk = one plain sentence, one number, one decision the board can act on
```

Four slides:

- ***What changed*** - GTG-1002 (a campaign Anthropic assessed with high confidence as Chinese state-sponsored, though the confidence was publicly debated), months to hours, CSA advisory, frontier capability crossings - a tempo shift.
- ***Our exposure*** - top systems by impact tier, each with its risk statement.
- ***The gap*** - where timelines/controls lag attacker speed.
- ***The ask*** - prioritized, costed moves with owners and dates, framework-mapped.

### Recommend (default ladder)

:::note[Prioritized]
- **P0:** MFA everywhere, least privilege, patch internet-facing critical/high vulns, shorten patch SLA (CSA AD-2026-004).
- **P0:** lethal-trifecta review + approval gates / egress control on every agent (incl. coding agents - default-deny network).
- **P1:** AI inventory + AIBOM; signed internal model registry; no prod pulls from public hubs.
- **P1:** AI red teaming as a launch gate; promptfoo/Giskard in CI; findings → ATLAS.
- **P2:** extend the SOC to AI (tool-call telemetry, machine-speed anomaly detection, AI in IR).
- **P2:** governance spine (NIST AI RMF / ISO 42001); EU AI Act gap-assess if in scope; read vendor safety frameworks at procurement.
:::

### Running an AI risk assessment

The gap-assessment above tells a client where they fall short of a framework; a *risk* assessment tells them which of their own AI systems could hurt them and what to fix first. The method of record is **ISO/IEC 23894** (the AI application of ISO 31000) run as the risk process inside an **ISO/IEC 42001** management system, with **NIST AI RMF's Map → Measure → Manage** as the operating cadence. Run it per system, repeatably:

- **Scope & context.** One AI system - its purpose, data, autonomy, and who can be harmed - plus the organization's stated *risk appetite* (without it, "evaluate" has no yardstick).
- **Identify.** Enumerate AI-specific risks from the catalogs, not memory: ATLAS techniques ([IV.1](/govern/frameworks-and-standards/)), the OWASP lists ([II.3](/offense/models/llm-attack-surface/)), a harm taxonomy, and NIST AI 600-1's GenAI risks. Cover adversarial *and* design-level risks - a model can fail without an attacker.
- **Analyze.** Score likelihood × impact with the AI-specific factors classic scoring misses: *autonomy* (can it act unsupervised), *blast radius* (what its tools and data reach), *data sensitivity*, *reversibility*, and *human oversight*. Use AIVSS ([IV.2](/govern/standards-verification-maturity/)) for per-finding severity.
- **Evaluate.** Compare each scored risk against the appetite - above the line needs treatment, below it is consciously accepted.
- **Treat.** Per risk, choose avoid (don't deploy / narrow scope), reduce (the controls throughout this playbook), transfer (insurance, contractual), or accept (with sign-off). Map each control back to ISO/IEC 42001 Annex A so treatment is auditable.
- **Record & monitor.** A risk-register row per risk (description, score, owner, treatment, residual risk, review date); residual risk is signed off by the accountable owner, and the register is reviewed on a cadence, not once.

:::note[A risk-register row, concretely]
"*RAG assistant leaks customer PII via prompt injection* - likelihood High (untrusted web content reaches the model), impact High (regulated data) → AIVSS 8.1; treatment: input mediation + egress controls + DLP on retrieval ([III.1](/defense/defense-and-tooling/)), human approval on export; residual: Medium, accepted by [owner], reviewed quarterly." One row, the whole method visible.
:::

### Standing up an AI governance program

Assessment tells a client where they are; a governance program keeps them there. This is the NIST AI RMF **Govern** function and the **ISO/IEC 42001** management system made concrete - the partner-level deliverable, because "we can *run* AI governance," not just test it, is what a board buys. The pieces:

- **Accountability.** A named owner for AI risk (a person, not "the AI team"), a governance committee spanning security, legal, data, and the business, and a RACI so model owners know they own their models.
- **Policy.** Acceptable-use, data-classification, model-lifecycle, and third-party AI policies - the rules the maturity assessment and the shadow-AI program ([III.3](/defense/detection-ir-forensics/)) enforce.
- **Lifecycle gates.** Go/no-go checkpoints from design to decommissioning (a risk assessment before launch, signed residual risk, monitoring in place) - ISO/IEC 42001's Plan-Do-Check-Act, not a one-time review.
- **Operating artifacts.** The evidence an auditor and a board actually want: an AI inventory / AIBOM ([II.12](/offense/cloud/supply-chain/)), a risk register (above), model cards, and decision/approval logs. Governance that isn't written down didn't happen.
- **Board reporting.** A small set of indicators leadership can act on - coverage (% of AI systems inventoried and assessed), control effectiveness (residual ASR under adaptive red-teaming, [II.17](/offense/frontier/red-team-playbook/)), and residual-risk trend - not a wall of green checkmarks.

:::note[The advisory close]
The sequence that wins the room: *discover* (shadow AI, [III.3](/defense/detection-ir-forensics/)) → *assess* (maturity profile [IV.2](/govern/standards-verification-maturity/) + per-system risk assessment, above) → *govern* (this program) → *report* (the board indicators). It maps onto NIST's Govern/Map/Measure/Manage and EC-Council's Adopt/Defend/Govern, but the value you sell is running it end-to-end, not naming the framework.
:::
