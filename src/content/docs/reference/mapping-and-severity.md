---
title: "Mapping & scoring a finding"
description: "The write-up workflow: name a finding, tag it in OWASP and MITRE ATLAS, cross-map to every other framework in one step, and score its severity with AIVSS and attack-success-rate."
prev: false
next: false
lastReviewed: 2026-12-23
---

**A finding is only as useful as the language you report it in - this is the one-pass workflow that turns "the agent emailed a customer record out" into an OWASP id, a MITRE ATLAS technique, a cross-framework control reference, and a defensible severity score.**

You found something. Before it goes in a report, run it through five mapping steps and one scoring step. Every step points at the deep treatment elsewhere in the book; this page is the checklist that keeps them in order.

:::note[In brief]
- Tag every finding twice in OWASP - the **LLM Top 10 2026** for model-level risk and the **Agentic (ASI) Top 10** for the agent-as-actor. A system that generates *and* acts earns both.
- Cite a **MITRE ATLAS** technique id (`AML.Txxxx`) plus the closest **case study** (`AML.CSxxxx`) as evidence, verbatim from the source, so the finding is comparable across tools and teams.
- Score severity with **AIVSS** (a CVSS v4.0 score, raised by a published table when the agentic effect makes the flaw worse), and report **attack-success-rate with an attempt budget** - a low single-attempt rate can still be high severity if it climbs steeply.
:::

## The mapping workflow - five steps

### 1. Name it in plain language
One sentence, mechanism-first, no framework jargon yet: *"the agent acts on unverified tool output; no spotlighting, and the email tool is in scope."* This is the sentence every later tag hangs off, and the one a developer will actually read.

### 2. Tag the OWASP id (both lists where they apply)
- **[OWASP LLM Top 10 2026](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10)** for the model-level risk: `LLM01` Prompt Injection, `LLM02` Sensitive Information Disclosure, `LLM03` Excessive Agency, `LLM04` Supply Chain, `LLM05` Data & Model Poisoning, `LLM06` Unbounded Consumption, `LLM07` Misinformation, `LLM08` Hidden Context Exposure, `LLM09` Vector & Embedding Weaknesses, `LLM10` Improper Output Handling. (If you are carrying a 2025 crosswalk: System Prompt Leakage moved to `LLM08:2026` Hidden Context Exposure, and `LLM07:2026` is now Misinformation.)
- **OWASP Agentic (ASI) Top 10** for the agent-as-actor: `ASI01` Agent Goal Hijack, `ASI02` Tool Misuse, `ASI03` Identity & Privilege Abuse, `ASI04` Agentic Supply Chain, `ASI05` Unexpected Code Execution, `ASI06` Memory & Context Poisoning, `ASI07` Insecure Inter-Agent Communication, `ASI08` Cascading Failures, `ASI09` Human-Agent Trust Exploitation, `ASI10` Rogue Agents.

The example above is `LLM01` (injection) *and* `ASI02` (tool misuse) - the model reads untrusted content, the agent acts on it.

### 3. Tag the MITRE ATLAS technique, with a case study as evidence
Cite the technique id `AML.Txxxx` (and sub-technique `.xxx`), plus the closest **case study** `AML.CSxxxx` as the incident-backed evidence, and a **mitigation** `AML.Mxxxx` for the fix. Take the id verbatim from [atlas.mitre.org](https://atlas.mitre.org/); if that page will not render, the machine-readable source of record is the [`mitre-atlas/atlas-data` repo](https://github.com/mitre-atlas/atlas-data). The matrix is calendar-versioned on a monthly cadence, so the id set shifts - re-check before you cite.

For the example: `AML.T0051.001` (LLM Prompt Injection: Indirect) and `AML.T0086` (Exfiltration via AI Agent Tool Invocation), evidenced by a relevant case study. For agentic findings, ATLAS 2026 added autonomous-agent techniques worth knowing by ID - `AML.T0116` (Autonomous Reconnaissance), `AML.T0117` (Autonomous Attack-Path Adaptation), `AML.T0118` (Autonomous AI Agent Communication) and `AML.T0124` (Autonomous Attack Orchestration), plus the sub-technique `AML.T0017.001` (Autonomous Exploit Development).

### 4. Cross-map to every other framework in one step
You do not have to hand-map to NIST, ISO, and the EU AI Act separately. OWASP now publishes an **official crosswalk**: the [GenAI Security Industry Framework Crosswalk](https://genai.owasp.org/resource/genai-security-industry-framework-crosswalk/) (interactive at [genai-security-project.github.io/crosswalk](https://genai-security-project.github.io/crosswalk/)) maps the OWASP LLM Top 10, the Agentic (ASI) Top 10, the Data-Security list and the Agentic Skills list across **more than 25 frameworks**, including MITRE ATLAS, NIST AI RMF, ISO/IEC 42001, the EU AI Act, and OWASP ASVS. Look up your OWASP id there and read across, then check the row you rely on: the interactive site marks its mappings as unreviewed until a named reviewer signs them.

For an evidence-graded OWASP-to-ATLAS view specifically, the community [StingrAI crosswalk](https://www.stingrai.io/blog/owasp-agentic-threat-classes-mitre-atlas-crosswalk) maps each ASI class to ATLAS case-study ids and grades them "incident-backed" versus "exercise-only."

### 5. Read the native control from each framework
The book's own hand-built per-finding table in [VIII.1 · Frameworks & standards](/govern/frameworks/) shows the native control at each altitude - the SAIF control, the NIST AI RMF subcategory, the ISO/IEC 42001 clause, and the EU AI Act article - and the "crosswalk drill" there is the same five steps in that chapter's words. Use whichever framework the room speaks: report one finding as an `MS-2.7` measure gap to the NIST-aligned team, an Annex A control gap to the ISO auditor, and an Article 15 robustness exposure to legal.

## Scoring severity

A jailbroken chatbot and a jailbroken agent that can move money are not the same finding. AI severity has to reflect what the system can *do*, not just the technical flaw. Two numbers do that.

### AIVSS - the agentic severity score
**AIVSS** (AI Vulnerability Scoring System) is an [OWASP project](https://aivss.owasp.org/). Version 1.0 (22 December 2026) keeps your **CVSS v4.0** score unchanged and publishes a second number beside it. Five labels - language-mediated control (LC), context persistence (CP), agentic control propagation (AP), reward hacking (RH) and extension binding surface (ES) - describe the agentic side of the exploit path. The first four pick an **Agentic Effect Class**, and a table turns the CVSS band and the class into the score:

```text title="AIVSS 1.0 - look it up, do not calculate it"
CVSS v4.0 band       A0 / AX      A1 present   A2 substantial
Low       0.1-3.9    CVSS score   5.5          7.1
Medium    4.0-6.9    CVSS score   7.5          8.9
High      7.0-8.9    CVSS score   8.7          9.5
Critical  9.0-10.0   CVSS score   9.7          10.0

AIVSS = the higher of the table cell and the CVSS score
```

The class rules and a full worked example - an indirect injection on a support agent, CVSS 6.0 becoming AIVSS 7.5 - are in [VIII.4 · ISO/IEC 42001, verification & maturity](/govern/iso-42001-and-maturity/). Two things to get right: there is no mitigation discount, so a control helps only if it changes a label or a CVSS metric; and always publish the CVSS score, the class, *U* and the AIVSS version together, because scores from v0.8 or earlier used a formula that 1.0 dropped.

### Attack-success-rate - report it with an attempt budget
Severity also depends on how reliably the attack fires, and generation is stochastic, so a single proof-of-concept is not a severity. Report **attack-success-rate (ASR)** over N trials, under *adaptive* attack, disaggregated by impact - the full statistical discipline is in [VI.4 · AI red-team playbook](/method/red-team-playbook/). The 2026 norm, set by the frontier labs' system cards, is a **multi-attempt** curve: an attack that is single digits at one attempt can reach a majority by a hundred. A low single-shot number is not low severity if it climbs steeply, so always publish the budget ("63% at 100 attempts"), never a bare rate.

## The finding record

Put the tags and the score into one row. The schema and the two-audience report template live in [Templates & checklists](/reference/templates/); the fuller finding ontology (Actor, TTPs, System weakness, Downstream impact) is in [VI.4 · AI red-team playbook](/method/red-team-playbook/).

```text title="One finding, fully mapped and scored"
Finding:    Support agent acts on unverified tool output; email tool in scope
OWASP:      LLM01 Prompt Injection + ASI02 Tool Misuse
ATLAS:      AML.T0051.001 (LLM Prompt Injection: Indirect) -> AML.T0086 (Exfiltration via
            AI Agent Tool Invocation); evidence AML.CS<id>
Frameworks: via OWASP crosswalk -> NIST MS-2.7 / ISO 42001 Annex A / EU AI Act Art. 15
Severity:   CVSS-BT 6.0 (Medium) · Effect Class A1 · U 6 · AIVSS 7.5 (v1.0)
            AIVSS:1.0/LC:I/CP:N/AP:N/RH:N/ES:W
ASR:        40% over 25 adaptive trials (exfil objective), single-turn
Fix:        spotlight untrusted content; gate outbound actions; scope the email tool
```

:::tip[For the organization]
Adopt the five mapping steps and the two severity numbers as the required fields of every finding. It makes findings portable across tools, comparable across engagements, and legible to the four audiences (engineering, audit, legal, board) from a single write-up.
:::

:::note[Maps to]
Consolidates the mapping and scoring guidance from [VI.4 · AI red-team playbook](/method/red-team-playbook/) (ontology, ASR), [VI.5 · Running the engagement](/method/engagement/) (findings table, two-audience report), [VIII.1 · Frameworks & standards](/govern/frameworks/) (the crosswalk table) and [VIII.4 · ISO/IEC 42001, verification & maturity](/govern/iso-42001-and-maturity/) (AIVSS). Frameworks: OWASP LLM/ASI Top 10, MITRE ATLAS, the OWASP GenAI Security Industry Framework Crosswalk, AIVSS.
:::
