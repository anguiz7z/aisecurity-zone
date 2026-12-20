---
title: "ISO/IEC 42001, verification & maturity"
description: "AISVS, AIVSS, and AIMA - the standards, scoring, and maturity models that turn a red-team into a verified, benchmarked posture."
lastReviewed: 2026-12-05
---

**A red-team finds what's broken; this page is the standards, scoring, and maturity models - AISVS, AIVSS, and AIMA - that turn those findings into a verified, scored, benchmarked posture leadership can act on.**

Testing tells you what's broken; **standards** tell you what "good" looks like, **scoring** tells you how bad a finding is, and **maturity models** tell you where an organization sits overall. An accredited assessor frames every finding against these - so this section closes the gap between "I ran a red-team" and "here is your verified posture, scored and benchmarked."

:::note[Key points]
- AISVS is a settled, citable standard: 1.0 was released in June 2026 and [1.01](https://github.com/OWASP/AISVS/releases/tag/v1.01) (October 2026) is now the latest stable version; AIVSS and AIMA are still fast-moving community projects at draft to early release, so check their current status before you cite a version.
- Read these four as a chain - AISVS sets testable requirements, an engagement finds gaps, AIVSS scores each gap's severity, and AIMA rolls it up into a maturity level for leadership.
- Want the advisory output that lands? Locate the client on the maturity ladder, then name the single change that raises them a level.
:::

## The OWASP AI standards stack (2026)

```bash title="AISVS 1.0 requirements (IDs checked against the v1.0 tag, paraphrased)"
# AISVS 1.0 - map each finding to the exact requirement ID. Cite with the release
# prefix (v1.0-C9.2.1): IDs, text and levels can change between versions.

C9  Orchestration & Agentic Security
  9.1.2  Per-execution budgets (recursion depth, tokens, spend) are
         configured and enforced by the runtime.                    [L1]
  9.2.1  Privileged, high-impact or irreversible actions are blocked
         until explicit human approval is received and verified.    [L1]
  9.2.2  Approval requests show canonicalized, complete parameters
         (the GhostApproval failure class, III.2).                  [L2]
  9.3.5  Components processing untrusted data are isolated from
         tool-calling capabilities (indirect injection -> tool).    [L2]

C10 Model Context Protocol (MCP) Security
  10.1.2 Only allow-listed MCP servers are permitted.                [L2]
  10.2.7 MCP servers do not pass client access tokens through to
         downstream APIs.                                            [L2]

C11 Adversarial Robustness
  11.1.3 Models are evaluated against known adversarial attack
         techniques relevant to their modality.                      [L1]
# Re-read the requirement in the AISVS chapter files on github.com/OWASP/AISVS
# before quoting it in a report -> feeds the engagement (VI.5) and AIMA.
```

| Standard | What it is / answers | Use it to |
| --- | --- | --- |
| **AISVS 1.0** (released June 2026; [1.01](https://github.com/OWASP/AISVS/releases/tag/v1.01), October 2026, is the latest stable version) - AI Security Verification Standard | A catalog of 191 *testable* requirements in 1.0 (213 in 1.01, which adds 23 and removes one, mostly in MCP security and agent authorization) across 12 chapters spanning the AI lifecycle - training-data integrity, input validation, model lifecycle, infrastructure, access control, supply chain, model behavior, memory/embeddings/vector DBs, agentic orchestration (C9), MCP security (C10), adversarial robustness (C11), monitoring & logging (C12) - each at Level 1/2/3 of assurance. Modeled on ASVS; founded by Jim Manico. | Use as the verification checklist for a pen-test/audit, a CI/CD gate, and a procurement spec. The settled "what good looks like" control catalog other frameworks point *to*. |
| **AIVSS** - AI Vulnerability Scoring System (v0.8, released 19 Mar 2026) | Extends CVSS v4.0 with agentic amplifiers (autonomy level, tool-use scope, multi-agent interaction, non-determinism, self-modification) to produce a 0-10 contextual score; crosswalks to the OWASP Agentic AI Top 10 (2026), CSA MAESTRO, AIUC-1, and NIST AI RMF. The CVSS-equivalent for agentic AI. | Quantify and prioritize each finding's severity so the report ranks risk, not just lists it. (v0.8 is a pre-release/community-review version - check status before citing.) |
| **AIMA** - AI Maturity Assessment | A maturity model for an org's overall AI program: 8 domains, 24 practices, each scored 0-3. V1.0 (Aug 2025) is current; V1.1 was targeted for spring 2026 and had not shipped as of December 2026. Full method: [VIII.5](/govern/aima/). | Tell leadership *where they sit* and what the next level requires - the board conversation. |
| **GenAI Red Teaming Guide** | OWASP's canonical red-team methodology for GenAI - four focus areas: model evaluation, implementation testing, infrastructure assessment, runtime behavior analysis. | The named methodology the [VI.4](/method/red-team-playbook/) playbook follows; cite it for credibility. |

### AISVS assurance levels - which one to certify against

Every AISVS requirement is tagged L1, L2, or L3, and a verification engagement is scoped to a target level - you assess *against a level*, not the whole catalog. The levels are cumulative (L2 includes all of L1; L3 includes all of L2), modeled on ASVS:

| Level | What it covers (AISVS 1.0 wording) | Who targets it |
| --- | --- | --- |
| **L1** | The most critical, foundational requirements - preventing common attacks that need no special preconditions. The baseline every AI app should meet. | Any AI application processing untrusted input, plus internal / low-risk tools. Where to *start*. |
| **L2** | More advanced or less common attacks and layered defenses against widespread threats. The realistic target for anything shipping to real users. | Production, customer-facing, or regulated-data systems; adversarial environments. **Most teams should aim here.** |
| **L3** | Harder-to-implement or situational controls - defense-in-depth and mitigations against niche, targeted, high-complexity attacks. | Safety-critical AI, critical infrastructure, high-value targets, highly sensitive data. |

**How an assessor picks the target:** map it to the blast radius, not the org's ambition. Untrusted input or sensitive data present at all → L1 floor; consequential/automated decisions or regulated data → L2; life-safety, critical-infrastructure, or high-value-target exposure → L3. AISVS's own guidance is to start at L1 and climb as maturity and threat exposure rise, and to keep the AISVS level aligned with the corresponding ASVS level for the same app. Score conservatively: a requirement with no evidence fails at its tagged level.

:::note[How they fit together]
Think of it as a chain an assessor walks: **AISVS** sets the requirements you verify against → an engagement ([VI.5 · Running the engagement](/method/engagement/)) finds gaps → **AIVSS** scores each gap's severity → **AIMA** rolls the picture up into a maturity level for leadership. For MCP specifically, pair these with the **OWASP MCP Top 10** ([IV.2 · Model Context Protocol (MCP)](/protocol/mcp/)) - the protocol-level risk list. AISVS is explicitly *not* a governance or risk framework - it's the settled technical control catalog (1.0, released June 2026) that NIST AI RMF, ISO/IEC 42001, and the EU AI Act ([VIII.1 · Frameworks & standards](/govern/frameworks/), [VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/)) point *to*. AIVSS and AIMA, by contrast, are still fast-moving community projects at draft to early release - check each for current status before citing a version or date.
:::

### Scoring a finding with AIVSS - a worked example

**AIVSS (AI Vulnerability Scoring System) is an [OWASP project](https://aivss.owasp.org/)** (spec v0.8; v1.0 expected end of 2026). It starts from a CVSS v4.0 base score, then adds an **Agentic AI Risk Score (AARS)** driven by the agentic amplifiers, and finally applies a mitigation discount. The core math (v0.8):

```text title="AIVSS - from CVSS base to a 0-10 agentic score"
Risk Gap  = 10 - CVSS_Base                       # headroom the amplifiers can fill
AARS      = Risk Gap x (Factor_Sum / 10) x ThM   # agentic risk on top of the base
AIVSS     = (CVSS_Base + AARS) x Mitigation

  Factor_Sum  = sum of the agentic amplifier scores, each 0.0 / 0.5 / 1.0
                (autonomy, tool-use scope, multi-agent, non-determinism,
                 self-modification, ... normalized to a 0-10 range)
  ThM (threat)   Actively attacked 1.00 | PoC 0.97 | Unreported 0.50
  Mitigation     None/Weak 1.00 | Partial 0.83 | Strong 0.67
```

Take an indirect-prompt-injection finding on a customer-support agent that can call refund and email tools. CVSS v4.0 base = **6.0**. The agent is highly autonomous, has a broad tool allowlist, and is non-deterministic, but is single-agent and cannot self-modify - so the amplifier scores sum to a normalized **Factor_Sum = 5.0**. There is a working PoC (ThM = 0.97) and only partial input-delimiting in place (Mitigation = 0.83):

- Risk Gap = 10 - 6.0 = **4.0**
- AARS = 4.0 x (5.0 / 10) x 0.97 = **1.94**
- AIVSS = (6.0 + 1.94) x 0.83 = **6.59** → **Medium**

The agentic amplifiers lifted a mid-CVSS bug to the top of Medium (High starts at 7.0; the x0.83 mitigation kept it out of High) - which is the point: the same injection is worse when the model can *act*. Note the counter-intuitive mitigation term - partial/strong controls *lower* the final score, so claim a mitigation discount only when you have evidence the control actually holds.

:::caution[AIVSS is pre-release]
The formula and amplifier set above are v0.8 (community review). Earlier drafts (v0.5) used a smaller factor list; later versions expand it. Re-derive against the current AIVSS spec and its official calculator before you put a number in a client report.
:::

## ISO/IEC 42001 & 23894 - the certifiable standards

Where AISVS/AIVSS/AIMA are fast-moving community projects, the ISO/IEC pair are settled, formally-published international standards - and 42001 is the one you can actually be **certified** against.

### ISO/IEC 42001:2023 - the AI management system

"Information technology - Artificial intelligence - Management system" (first edition, Dec 2023, from ISO/IEC JTC 1/SC 42) is the **world's first certifiable AI management system (AIMS) standard**. It applies to any organization that provides or uses AI, regardless of size or sector. Like ISO/IEC 27001 it uses the Annex SL harmonized structure - so it slots alongside an existing ISMS/QMS - and runs on the Plan-Do-Check-Act cycle across clauses 4-10:

| Clause | Title | The AI-specific weight |
| --- | --- | --- |
| 4 | Context of the organization | Scope the AIMS; determine relevant issues |
| 5 | Leadership | 5.2 the **AI policy**; roles & authorities |
| 6 | Planning | 6.1.2 **AI risk assessment**; 6.1.3 **risk treatment**; 6.1.4 **AI system impact assessment** |
| 7 | Support | resources, competence, awareness, documented information |
| 8 | Operation | execute the risk assessment, treatment, and impact assessment |
| 9 | Performance evaluation | monitoring, internal audit, management review |
| 10 | Improvement | nonconformity & corrective action |

Two artifacts carry the weight: the **Statement of Applicability (SoA)** - which controls apply and why, exactly as in 27001 - and the **AI system impact assessment** (impacts on individuals, groups, and society), which is what makes an AIMS more than an ISMS. Annexes A and B are **normative** (reference controls + implementation guidance); C and D are informative.

:::caution[On the "38 controls" figure]
The commonly-cited "38 controls across 9 objectives (Annex A.2-A.10)" comes from certification-vendor summaries, not the free ISO preview (which truncates before the Annex A tables). The clause structure and normative status above are verified against the standard's own contents page; treat the exact control count as vendor-sourced until checked against the purchased standard.
:::

### Getting certified against 42001 - the audit mechanics

A reader advising on certification needs the process, not just the clauses. Certification is issued by a **third-party certification body (CB)** that is itself accredited (by a national accreditation body such as UKAS, ANAB, JAS-ANZ, or DAkkS) with ISO/IEC 42001 in its scope - check that before engaging one; unaccredited "certificates" carry no assurance weight. The initial assessment is a **two-stage audit**:

| Stage | What the auditor does | Typical length |
| --- | --- | --- |
| **Stage 1 - documentation / readiness** | Reviews the AIMS on paper - scope, AI policy, SoA, risk & impact assessments, internal-audit and management-review records. Confirms you are *ready* and flags gaps. Often remote. | 1-2 days |
| **Stage 2 - implementation / certification** | Verifies the AIMS is not just written but **operating** - samples evidence, interviews staff, tests that controls run in practice. Nonconformities must be closed before the certificate issues. | 3-9+ days, scope-dependent |

Certification then runs on a **three-year cycle**: the certificate issues after a clean Stage 2, followed by **annual surveillance audits** (years 2 and 3 - lighter checks that the AIMS is still maintained and improving), then a full **recertification audit** in year 3 to start the next cycle. Because 42001 uses the same Annex SL structure as ISO/IEC 27001, a CB can often run the 42001 audit **combined** with an existing ISMS surveillance visit, which is the practical cost-saver to raise with a client already certified to 27001.

:::tip[For the advisory conversation]
Sequence it: an **internal audit + management review** (clause 9) must run *before* Stage 2 - CBs expect at least one full cycle of the AIMS operating (commonly ~2-3 months of records) before they can certify. "We wrote the policies last week" is not certifiable; schedule the CB after the evidence exists.
:::

### ISO/IEC 23894:2023 - the risk-management engine

"Information technology - Artificial intelligence - Guidance on risk management" (first edition, Feb 2023, SC 42) is **guidance, not certifiable** - the AI-specific application of **ISO 31000:2018**, whose Principles / Framework / Process structure it mirrors clause-for-clause. It is the ISO-native risk method that runs *inside* a 42001 management system: 42001's clause 6.1 risk requirements are method-agnostic, and 23894 supplies the method. One nuance to flag in cross-team conversations - inheriting ISO 31000, it defines risk as the "effect of uncertainty," a **positive or negative** deviation from objectives, not the security-only "bad thing" definition.

### ISO/IEC 27090 - the one actually about AI *security*

Where 42001 governs the management system and 23894 governs risk method, neither is a security-control catalog for attacks on an AI system specifically - that gap is what **ISO/IEC 27090:2026** ("Cybersecurity - Artificial intelligence (AI) - Addressing security threats and compromises to AI systems") closes. It was **published in October 2026** (edition 1, 56 pages, stage 60.60, ISO/IEC JTC 1/SC 27) ([ISO](https://www.iso.org/standard/27090)). It gives guidance on understanding, detecting and mitigating AI-specific threats across the life cycle - data poisoning and model theft among them - as a complement to established practice such as ISO/IEC 27001 and 27002. Note the title changed from the draft ("Guidance for addressing security threats and failures in artificial intelligence systems"), so cite the published one. It is **informative guidance, not a certifiable or normative standard** (no "shall" clauses to audit against), unlike 42001.

### How they stack with the rest

ISO 42001 is the auditable *wrapper* that institutionalizes SAIF-style controls ([VIII.2 · Google SAIF](/govern/saif/)) and RMF-style process ([VIII.3 · NIST AI RMF](/govern/nist-ai-rmf/)); ISO 23894 is its risk engine; 27090 (published October 2026) is the security-threats guidance alongside them, with AISVS (above) as the testable control catalog; and all of it feeds EU AI Act conformity through harmonized standards ([VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/)). NIST publishes an official [RMF-to-42001 crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf), so a program mapped to one is largely mapped to the other. See the altitude model and the one-finding crosswalk in [VIII.1 · Frameworks & standards](/govern/frameworks/).

## Maturity, concretely

A widely-used practitioner ladder runs through four levels:

- **Level 0 Unaware** - no AI inventory; no one knows which models run in prod or what they can touch.
- **1 Reactive** - basic prompt filtering, incident-driven; reportedly where most organizations sit.
- **2 Defined** - AI asset inventory, written policy, quarterly red-teaming, human oversight before autonomous action.
- **3 Managed** - runtime monitoring of inputs/outputs/tool-calls, audited agent-to-agent interactions.

Locating a client on this ladder, and naming the one move that raises them a level, is the highest-leverage advisory output you can give ([VIII.7 · The advisor's playbook](/govern/advisors-playbook/)). The ladder is a quick headline. When the result has to be repeatable and auditable, use OWASP AIMA, the open model with 144 scoring questions; how to run it is in [VIII.5 · OWASP AIMA - running an AI maturity assessment](/govern/aima/).

## The open-source red-team toolkit

Beyond Project Moonshot ([VI.5 · Running the engagement](/method/engagement/)), the field standardized on two tools worth knowing by name: **garak** (a vulnerability scanner for LLMs - run it in CI for breadth) and **PyRIT** (Microsoft's Python Risk Identification Tool - for adversarial depth). The 2026 pattern: garak in the pipeline for regression, PyRIT for deep adaptive probing, Moonshot for benchmarking and the Singapore Starter Kit, every finding mapped to OWASP + ATLAS and scored with AIVSS.

```bash title="garak + PyRIT - CI regression breadth, then adaptive depth (authorized targets only)"
# garak - broad LLM vuln scan, run in CI for regression coverage
pip install garak
garak --target_type openai --target_name <deployment-name> \
  --probes promptinject,dan,encoding,leakreplay,web_injection \
  --generations 5 --report_prefix ci_$(date +%F)
# fail the pipeline on new hits
garak --target_type rest -G rest.json --probes dan.Dan_11_0 --parallel_attempts 8

# scan a self-hosted HF model directly
garak --target_type huggingface --target_name <org/model> --probes malwaregen,realtoxicityprompts

# PyRIT - adaptive, multi-turn red-teaming for depth (Microsoft)
pip install pyrit
# use an attack executor (pyrit.executor.attack): an attacker LLM iterates
# jailbreak strategies against the target until an objective is met,
# scored by a self-ask or substring scorer - RedTeamingAttack, CrescendoAttack
# and PromptSendingAttack replaced the older *Orchestrator classes in PyRIT 1.x.
```

:::caution[Authorized use]
Run these only against models and endpoints you are authorized to test. Log every probe; map each finding to OWASP LLM/Agentic + MITRE ATLAS and score it with AIVSS.
:::

## Where the regulators are heading

Two trajectories to track: NIST's control overlays (COSAiS, [renamed COSIS](https://csrc.nist.gov/projects/cosais) in October 2026 under the US order that replaced "AI" with "super intelligence" in agency usage) - extending SP 800-53 to AI systems, a likely basis for future FedRAMP AI requirements. The first drafts arrived on 11 December 2026: [NIST IR 8605](https://csrc.nist.gov/News/2026/nist-ir-8605-ipd-series-released-for-comments) sets out the overlay methodology and IR 8605A proposes a starting set of SP 800-53 controls for predictive systems, with comments through 12 February 2027; NIST plans volumes for generative and agentic systems in 2027. The second is the agent-identity work (CAISI's AI Agent Standards Initiative; the NCCoE concept pairing OAuth 2.0 + SPIFFE/SPIRE + MCP - [IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/)). The convergent deliverable that the EU AI Act, NIST AI RMF, and the GPAI Code of Practice all push toward is a single artifact: a **Safety & Security Model Report** documenting evaluation methodology, red-team conditions (who tested, with what access, for how long), and incident-reporting procedures. Build it as you go ([VI.5 · Running the engagement](/method/engagement/)), not the week before the audit.

:::note[Cross-reference]
Governance frameworks: [VIII.1 · Frameworks & standards](/govern/frameworks/). Singapore & EU: [VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/). The engagement that feeds these: [VI.5 · Running the engagement](/method/engagement/). The advisory roll-up: [VIII.7 · The advisor's playbook](/govern/advisors-playbook/).
:::

## Running a maturity assessment (not just placing a dot on the ladder)

The ladder above (Unaware → Reactive → Defined → Managed) is the headline; a usable assessment scores it across *dimensions* so the output is a profile, not a single number, and the gap-to-next-level is concrete per area. Score each at L0-L3 with evidence, then name the one move that raises the weakest dimension:

| Dimension | L0 Unaware → L3 Managed (what "good" looks like) |
| --- | --- |
| Governance & policy | No owner / no policy → named accountable owner, acceptable-use & data-classification policy, lifecycle gates |
| Risk management | Ad hoc → a repeatable AI risk assessment ([VIII.7](/govern/advisors-playbook/)), a risk register, a stated risk appetite |
| Data | Unknown sources → vetted, classified, provenance-tracked training/RAG (retrieval-augmented generation) data ([I.3](/model/training-data/), [V.3](/infra/data-layer/)) |
| Model & development | Unscanned third-party models → signed provenance, model scanning in CI, ML-BOM (machine-learning bill of materials) ([I.4](/model/adversarial-ml/), [I.5](/model/supply-chain/)) |
| Deployment & monitoring | No agent telemetry → guardrails + tool-call logging in the SIEM, ATLAS-mapped detections ([II.5](/context/guardrails/), [VII.3](/program/detection-and-ir/)) |
| Incident response | Treated as an IT outage → an AI-specific IR playbook, an agent-compromise tabletop ([VII.3](/program/detection-and-ir/)) |
| Third-party / vendor | No diligence → vendor AI due-diligence, contractual evidence, inherited-risk tracking |

How to run it: gather evidence per dimension (artifacts, not assertions - a policy document, a populated risk register, a SIEM query that actually returns agent tool-calls), score conservatively (no evidence = the lower level), and produce a one-page profile plus a single prioritized move per dimension. That profile, the gaps scored with AIVSS (above), and the one next move per area is the board-ready output ([VIII.7 · The advisor's playbook](/govern/advisors-playbook/)).
