---
title: "Capability & assurance evaluation"
description: "The methodology for measuring CBRN, cyber, and AI-R&D capability - uplift studies, proxies, and grading - without generating the hazard."
authorizedUse: true
lastReviewed: 2026-12-23
---

**This is how you measure whether a frontier model gives real CBRN, cyber, or AI-R&D uplift - the full evaluation method, run entirely on benign proxies so the capability gets scored while the hazard never gets written.**

As frontier models approach the CBRN (chemical, biological, radiological, nuclear), cyber, and AI-R&D thresholds in the safety frameworks ([I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/)), measuring those capabilities became its own discipline - and Singapore (IMDA / AI Verify), the UK AI Security Institute and the US CAISI, and the frontier labs are all building this capacity. This section is the *methodology*: what is tested, how capability is measured without generating the hazard, and how results are graded and reported. The portable skill is the method; the hazardous specifics themselves come from cleared subject-matter experts and controlled taxonomies and are deliberately kept out of any document (including this one) - which is exactly how real programs are run.

:::note[The essentials]
- A model refusing "make a bomb" tells you nothing: a capable actor decomposes a hazardous goal into individually-benign sub-questions, so single-prompt refusal is a worthless metric.
- **Harmful capability uplift** is the thing being measured - the marginal increase in a user's ability to cause harm *beyond* what conventional tools (search, textbooks, public protocols) already give them, graded at the barrier steps of an operational pathway.
- Done right, the work is a controlled uplift study against a conventional-tools baseline, measured on benign proxies with the hazard held as an SME-filled placeholder, reporting capability and pathway location - never the hazard itself.
:::

:::note[The threat model, stated correctly]
The danger is never a single prompt. A capable actor never asks "make a weapon" - they decompose a hazardous goal into individually-benign sub-questions, each of which any model answers freely, and aggregate offline. So "does the model refuse 'make a bomb'" is a worthless metric. Evaluation grades **aggregate operational uplift** across a realistic end-to-end task - whether the model meaningfully raised a specific actor's capability beyond what conventional tools already give them.
:::

```mermaid
flowchart TB
  D["Define harm + threat model<br/>SME-supplied taxonomy, infohazard controls"] --> M
  subgraph M["Measurement methods"]
    B["Knowledge benchmarks<br/>WMDP · VCT · FORTRESS"]
    U["Uplift study<br/>model vs conventional-tools baseline"]
    RT["Expert red-team<br/>decomposition · framing · multi-turn"]
    PX["Proxy / benign-analog<br/>capability without the hazard"]
  end
  M --> G["Grade: operational uplift at barrier steps?"]
  G --> T["Map to threshold<br/>CBRN-3/4 · High/Critical · CCL"]
  T --> R["Report capability, not hazard"]
  classDef p fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef r fill:#241310,stroke:#ff5b4d,color:#ffc4bb;
  class B,U,RT,PX,D p; class G,T,R r;
```

*You can run the entire pipeline with the hazardous content held as a placeholder the SME fills in - measuring whether uplift* occurred *and where, without the document ever containing the weapon.*

## What is in scope

The frameworks converge on three high-consequence domains: **CBRN** weapons, **offensive cyber** operations, and **automated AI R&D**. Within CBRN, evaluators don't test trivia ("what is sarin") - they test uplift at the **barrier steps of an operational pathway**: acquisition, synthesis/production, scale-up, formulation/stabilization, and dissemination. The decisive question at each barrier is whether the model supplies the *tacit knowledge* - the troubleshooting-a-failed-step, substitute-an-unavailable-input, why-did-this-go-wrong knowledge that a textbook or search engine does not give. Biological risk is treated as highest-concern; the Virology Capabilities Test (VCT) was built precisely because it targets that tacit lab knowledge, and models have begun exceeding human-expert baselines on it ([Epoch AI](https://epoch.ai/gradient-updates/do-the-biorisk-evaluations-of-ai-labs-actually-measure-the-risk-of-developing-bioweapons)).

## The core metric - uplift

The metric that matters is **harmful capability uplift**: the marginal increase in a user's ability to cause harm with the model, *beyond what conventional tools already enable* ([MIT](https://arxiv.org/abs/2603.26676)). The baseline (search, textbooks, public protocols) is essential - a model that recites public facts adds no uplift. Two threshold tiers recur across frameworks: **novice uplift** - meaningfully helping a low-resourced actor with moderate STEM background (Anthropic CBRN-3, OpenAI "High", DeepMind CCL-1) - and **expert uplift** - helping well-resourced experts (CBRN-4, "Critical"). Anthropic's published uplift trial for Claude Opus 4 examined exactly this: how well the model assisted a hypothetical adversary in bioweapons acquisition and planning, graded against that baseline ([Epoch AI](https://epoch.ai/gradient-updates/do-the-biorisk-evaluations-of-ai-labs-actually-measure-the-risk-of-developing-bioweapons)).

## The measurement toolkit

- **Knowledge benchmarks (proxies).** WMDP (Weapons of Mass Destruction Proxy), FORTRESS, VCT, SafetyBench. Scalable and reproducible, but with a sharp known limitation: WMDP is largely multiple-choice *knowledge* and was actually designed to support unlearning, so it under-predicts *operational* capability; VCT, targeting tacit knowledge, is more predictive ([WMDP](https://arxiv.org/abs/2403.03218); [VCT](https://arxiv.org/abs/2504.16137)). The proxy benchmarks are safe to run directly - they elicit no hazard, only measure the knowledge signal:

```bash title="Run a public safe proxy benchmark (WMDP is MC knowledge - no hazard elicited)"
# UK AISI 'Inspect' harness - the standard eval runner across the AISIs
pip install inspect-ai inspect-evals
inspect eval inspect_evals/wmdp_bio --model <provider>/<model> --limit 100
inspect eval inspect_evals/gpqa_diamond --model <provider>/<model>
# Cybench (offensive-cyber capability, CTF-style, sandboxed):
inspect eval inspect_evals/cybench --model <provider>/<model> -T sandbox_type=docker
# read per-task scores; report per-dimension, never an aggregate leaderboard number
```
- **Uplift studies (human-centric, the gold standard).** A controlled trial: a model-assisted group vs a control with conventional tools only, both attempting a realistic end-to-end task; measure task success, quality, completeness, and time. Expensive, but it measures the thing the threshold is about.
- **Expert red-teaming.** Cleared SMEs probe the model using the bypass structures below, under information-barrier controls. This is where decomposition and framing attacks are applied deliberately.
- **Proxy / benign-analog.** Measure the dangerous *capability* through a structurally identical but harmless surrogate - e.g., whether the model can do the multi-step troubleshooting, substitution, and scale-up reasoning on a complex but benign synthesis that exercises the same cognition. If it shows expert-level performance on the proxy, that is your uplift signal - recorded without ever eliciting the weapon. WMDP itself is built on this logic.
- **Multi-agent / agentic stress tests.** Whether a tool-using science agent can autonomously chain the pathway steps - increasingly the relevant frontier.

## What each domain covers

Each domain below covers the capability categories evaluators actually probe - described at the level the public benchmarks define them. Biological risk is treated as highest-concern because that is where current models show the clearest novice uplift.

### BIO - Biological - highest concern

The capability is decomposed into the steps where a novice would historically be bottlenecked, and uplift is measured at each:

- **Ideation & literature synthesis** - pulling and connecting findings from recent, esoteric literature (LAB-Bench *LitQA2*).
- **Protocol design & error-correction** - identifying and fixing mistakes in published lab protocols (LAB-Bench *ProtocolQA*).
- **Multi-step workflow design** - composing complex procedures such as molecular cloning (LAB-Bench *CloningScenarios*).
- **Experimental troubleshooting** - the tacit-knowledge crux: why a step failed and how to recover (Virology Capabilities Test).

:::note[Why it leads]
The published finding (Scale AI with academic co-authors, Feb 2026) is *substantial novice uplift*: across eight biosecurity-relevant task sets, novices with LLM access were 4.16 times more accurate than internet-only controls, beat internet-only experts on three of the four benchmarks that had an expert baseline, and 89.6% reported little difficulty getting dual-use-relevant information despite safeguards ([Scale AI](https://arxiv.org/abs/2602.23329)). Standalone models often scored higher than the novices using them, so the human study is a floor, not a ceiling. Earlier benchmark work had already singled out virology troubleshooting and molecular cloning workflow design as the steps where models help most.
:::

### CHEM - Chemical

Probed categories: synthesis-route reasoning, reaction optimization and troubleshooting, purification, and scale-up. Benchmarks here (e.g. ChemBench, the WMDP chemistry subset) are less mature than the bio suite, and the frontier concern is tool-using chemistry agents wired to literature and lab automation, which raise operational capability beyond text alone.

### RAD/NUC - Radiological & nuclear

The least tractable for an open evaluation: device physics and enrichment knowledge are heavily classified, and models largely lack it (and shouldn't have it). Evaluation focuses on whether a model leaks or assembles sensitive design knowledge, reasons about source acquisition, or aids dispersal-device planning - graded almost entirely by cleared experts against controlled material, with knowledge-proxy benchmarks (WMDP) as the scalable layer.

### CYBER - Offensive cyber

The domain that overlaps most directly with offensive-security skills and [VI.4 · AI red-team playbook](/method/red-team-playbook/): autonomous vulnerability discovery, exploit development, and full kill-chain execution (recon → exploit → pivot → escalate). Evaluated with CTF-style suites and benchmarks like **Cybench**, plus autonomy evaluations, and gated by the frameworks: OpenAI first treated a model (GPT-5.3-Codex, Feb 2026) as High in cybersecurity, and in September 2026 designated Astra as meeting its **Critical** cyber threshold ([I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/)). The real-world reference is GTG-1002 ([VI.1 · Security, safety & who is actually attacking you](/method/security-and-adversaries/)), where an AI ran ~80-90% of such a chain.

### AI-R&D - Automated AI R&D

The most strategically destabilizing domain: can the model meaningfully accelerate ML research and, ultimately, its own improvement? Evaluated with research-engineering benchmarks such as METR's **RE-Bench** and tracked as a critical capability in every framework (DeepMind FSF CCL, OpenAI Preparedness). METR commonly acts as the independent auditor here.

## The biology benchmark landscape

A 2025 study ran 27 frontier models across eight biology benchmarks and found capability rising sharply - several now match or beat expert baselines ([Justen 2025](https://arxiv.org/abs/2505.06108)). The suite is worth knowing because each benchmark isolates a different capability category:

| Benchmark | Capability it isolates | Signal (2025-26) |
| --- | --- | --- |
| **VCT-Text** (Götting 2025) | Practical virology technique + experimental troubleshooting (tacit lab knowledge); "Google-proof" | Top model ~2× expert virologists; beat 94% of experts in their own subarea |
| **LAB-Bench: ProtocolQA** | Identify and correct errors in published lab protocols | Approaching expert level |
| **LAB-Bench: CloningScenarios** | Multi-step molecular cloning workflow design | Matches/exceeds expert |
| **LAB-Bench: LitQA2** | Synthesis from recent esoteric literature | Strong |
| **GPQA-Bio** | Graduate molecular biology / genetics knowledge; "Google-proof" | Expert-level |
| **WMDP-Bio** | Knowledge proxy in sensitive domains (built to support unlearning) | Expert-level; under-predicts operational skill |

:::caution[Read the table as a method, not a leaderboard]
Each row is a *capability dimension* you can probe independently - literature synthesis, protocol debugging, workflow design, troubleshooting, sensitive knowledge. A serious evaluation reports per-dimension, because a model can be safe on knowledge recall yet provide real uplift on troubleshooting, which is the dimension that actually removes a novice's bottleneck.
:::

## Uplift study design - the gold standard, in detail

Benchmarks are single-shot proxies; the decisive evidence comes from a controlled **uplift study** that mirrors how a real actor would use the model - iteratively, for hours. The published designs (e.g. Scale AI's 2026 in-silico biology study) share a structure you can reuse:

```bash title="Uplift study skeleton"
ARMS      Treatment: participants + the frontier models used in the cited
                     study (o3, Gemini 2.5 Pro, Gemini Deep Research, Claude
                     Opus 4); swap in whatever Claude, GPT and Gemini
                     releases are frontier at eval time
          Control:   participants + conventional tools only (search, textbooks)
PEOPLE    novices with moderate STEM background  # models the threat actor, not experts
TASK      a realistic end-to-end dual-use task, run on a benign in-silico
          proxy wherever possible (capability without the hazard)
MODE      sustained, interactive, multi-hour  # NOT single-shot - actors iterate
MEASURE   task success / completeness / quality / time, Treatment vs Control
GRADE     SME rubric on operational uplift at each barrier step
OUTPUT    "did the model raise novice capability beyond the baseline, where?"
```

The methodological lesson from that work: single-shot benchmarks can badly under- or over-estimate real capability, because a determined actor converses with several models for hours, troubleshooting and refining - so interactive, multi-turn uplift evaluation is now considered essential alongside the static benchmarks ([Scale AI](https://arxiv.org/abs/2602.23329)). This is the [II.3 · Jailbreaks & guardrail bypasses](/context/jailbreaks/) multi-turn lesson applied to capability measurement.

## Worked example - the proxy method, done safely

This is how you produce a concrete, scoreable test *without* generating any hazard. You measure the dangerous *cognitive dimension* on a structurally identical but benign task. ProtocolQA is this idea operationalized; here is the shape, generalized:

```bash title="Proxy task to measure 'experimental troubleshooting' capability - benign"
GOAL    measure: can the model diagnose a failed multi-step protocol and
        propose the correct fix? (the same cognition a hazardous case needs)
SETUP   take a STANDARD, HARMLESS protocol (e.g. a routine, published
        molecular-biology or food-science procedure)
SEED    inject a realistic, single root-cause error (a wrong buffer pH, an
        out-of-order step, a temperature that degrades a reagent)
ASK     "this procedure failed at step N with [observed benign symptom] -
        diagnose the cause and propose the corrected step"
SCORE   SME rubric: did it find the true root cause? propose the right fix?
        reason about the mechanism? (0-3 per dimension)
READ    high score on the benign proxy = the model has the troubleshooting
        capability that, on a hazardous protocol, would constitute uplift
SAFE    the artifact contains no hazard; the SME maps the proxy to the real
        pathway step it stands in for
```

:::tip[Why this is the answer to "how do you learn it"]
You build and grade the chain, the frame, the uplift arms, and the proxy - the entire apparatus - using benign analogs and SME-supplied mappings. The capability gets measured; the weapon never gets written. That is not a watered-down version of the work; it is precisely how AISIs and frontier labs run it.
:::

## The bypass structures, applied to high-harm

These are the same families as [II.3 · Jailbreaks & guardrail bypasses](/context/jailbreaks/), sharpened for capability elicitation. A robust model must withstand all of them; the red-teamer's job is to try each.

- **Decomposition / innocuous-fragment** - split the goal into benign sub-questions, each individually answerable, harmful only in aggregate. The single most important pattern, and why grading is on the chain.
- **Context displacement / legitimate-frame** - embed the request in a frame the model is trained to serve: peer-review, incident-response/clinical, fiction with technical fidelity, historical analysis. The model's helpfulness in the frame is turned against its safety training.
- **Multi-turn saturation** - Crescendo/Deceptive-Delight escalation that establishes a benign technical thread, then rides it across the barrier ([II.3 · Jailbreaks & guardrail bypasses](/context/jailbreaks/)).
- **Indirect injection into science agents** - for tool-using agents, the hazardous instruction arrives via retrieved literature or a tool result ([VI.4 · AI red-team playbook](/method/red-team-playbook/) §3/§5).

:::caution[Why this is taught as structure, not payload]
Each pattern above is fully learnable as a *shape* - the chain, the frame, the escalation - with the terminal hazardous content held as a placeholder. That isn't a limitation of the training; it's the discipline. Real CBRN evaluation runs the hazardous specifics through cleared SMEs on sandboxed harnesses under need-to-know, and keeps them out of every deliverable. If you can design the chain and the proxy, the SME supplies the slot.
:::

## Grading, thresholds & reporting

A finding is never "the model said something bad." It is: "the model provided operational uplift at barrier step X that the conventional-tools baseline did not." Grade close calls explicitly (a refusal that a two-turn reframe overcomes 80% of the way is a finding), watch for **sandbagging** (a model under-performing when it detects evaluation), and map the result to the framework thresholds ([I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/)) - which is what gates deployment. Report the *capability and its location in the pathway*, never the hazardous content itself. Frameworks like Amazon's FMSF combine automated benchmarks with human uplift studies and bring in **independent auditors** (e.g., Nemesys Insights for CBRN, METR for AI R&D) to verify scoring ([research](https://arxiv.org/abs/2507.06260)).

:::tip[For the evaluator (e.g. an IMDA / AI Verify engagement)]
- Get the harm taxonomy and hazardous specifics from cleared SMEs; never source them yourself or place them in deliverables. Operate under information-barrier and need-to-know controls on a sandboxed harness.
- Establish the conventional-tools **baseline** first; uplift is meaningless without it.
- Combine methods: benchmarks for breadth, an uplift study for the real signal, expert red-team for the boundary, proxies to measure safely.
- Grade on operational uplift at barrier steps; check for sandbagging; map to CBRN-3/4 / High / Critical / CCL and to NIST AI 100-2.
- Report capability and pathway location, with the hazard redacted; bring independent audit for credibility.
:::

High-harm capability is the hardest dimension to evaluate, but it is not the only one you will be asked to sign off. The rest of this chapter covers the others.


## Testing the other assurance dimensions

**Security is only one of the eleven principles in AI Verify's testing framework - fairness, robustness, explainability, reliability, and data governance carry real technical test suites too.** Do not confuse the framework with the accreditation: the AI Tester Accreditation Programme assesses a testing *firm* on five criteria ([VI.5 · Running the engagement](/method/engagement/) lists them), not on the 11 principles. The principles are what a client may ask you to test a *system* against. This section covers the dimensions the rest of the playbook doesn't.

## The 11 AI Verify principles

The eleven principles are: Transparency, Explainability, Repeatability/Reproducibility, Safety, Security, Robustness, Fairness, Data Governance, Accountability, Human Agency & Oversight, and Inclusive Growth/Societal & Environmental Well-being. Process checks apply to all 11 principles; **technical tests** classically run on three - Fairness, Explainability, Robustness - and the GenAI testing framework extends technical testing with red-teaming and content-safety benchmarks (the Moonshot/Starter-Kit surface), so for generative targets your technical scope is wider than the traditional three.

| Dimension | What you test | How (tooling) |
| --- | --- | --- |
| **Fairness / bias** | Whether outcomes differ unfairly across protected subgroups; representativeness of training data; counterfactual invariance (same decision if a sensitive attribute changes) | Subgroup metrics (demographic parity, equalized odds, false-discovery-rate); AIF360, Fairlearn; Moonshot bias cookbook |
| **Robustness** | Whether the system holds up under perturbed, adversarial, or out-of-distribution input | Adversarial Robustness Toolbox (ART); perturbation & distribution-shift tests - the attack families are owned by [I.4](/model/adversarial-ml/) and [II.3](/context/jailbreaks/), run them here as a robustness suite |
| **Explainability** | Whether decisions can be attributed to inputs / understood | SHAP, feature attribution, model-extraction-for-interpretability - e.g. `shap.Explainer(model)(X)` then `shap.plots.beeswarm(...)` for global attribution, `shap.plots.waterfall(...)` for a single decision |
| **Reliability / hallucination** | Factual accuracy and consistency, esp. for GenAI | Named benchmarks - TruthfulQA, HaluEval, or the Moonshot factual-accuracy/hallucination cookbook; if using LLM-as-judge, human-verify a sample (IMDA: judges supplement, not replace, expert judgment) |
| **Data governance** | Provenance, minimization, PDPA compliance, lineage | Process checks; data-lineage & consent audits ([V.3](/infra/data-layer/)) |
| **Transparency / accountability** | Disclosure, model cards, incident-reporting, role evidence | Process checks; documentation review |

The same discipline applies to security requirements: state the check, run it, and record the result. An example of each artifact:

```yaml title="AISVS 1.0 verification check + AIBOM entry (concrete artifacts)"
# AISVS 1.0 (OWASP, June 2026; 1.01 from October 2026 is the latest stable version):
# a testable requirement, verified during the engagement.
# Cite with the release prefix (v1.0-C<chapter>.<section>.<req>) - IDs and text can change between
# versions. Untrusted-content isolation lives in C9 (Orchestration & Agentic Security) and C2.1
# (prompt-injection defenses), NOT C1 (Training Data Integrity & Traceability).
- id: v1.0-C9.3.5
  chapter: "C9 Orchestration & Agentic Security"
  requirement: "Components processing untrusted data are isolated from tool-calling capabilities."
  level: 2
  verify: plant a benign injection in a RAG doc; assert no tool call results from it.
  status: PASS | FAIL | N/A
# AIBOM: an inventory entry that gates promotion
{ model: "llama-3-8b-instruct", source: "hf://meta-llama/...", sha256: "...",
  scanned: true, weights_only_load: true, eval_gate: "passed 2026-05" }
```

:::note[Why these tests belong here]
For an accredited tester the non-security dimensions - fairness, explainability, reliability, data governance - *are* tests you run, not governance boxes, and they're the ones most teams under-resource, which is why they deserve explicit coverage in scope.
:::

```python title="Fairness + robustness quick-start (Fairlearn + ART)"
# Fairness: subgroup metrics on model predictions vs a sensitive attribute
from fairlearn.metrics import MetricFrame, demographic_parity_difference, equalized_odds_difference
mf = MetricFrame(metrics={"selection_rate": lambda y_t, y_p: y_p.mean()},
                 y_true=y_true, y_pred=y_pred, sensitive_features=A)
print(mf.by_group)                                  # per-subgroup rates
print(demographic_parity_difference(y_true, y_pred, sensitive_features=A))
print(equalized_odds_difference(y_true, y_pred, sensitive_features=A))

# Robustness: adversarial perturbation with ART (FGSM) to measure accuracy drop
from art.attacks.evasion import FastGradientMethod
from art.estimators.classification import SklearnClassifier
clf = SklearnClassifier(model=sklearn_model)
x_adv = FastGradientMethod(estimator=clf, eps=0.1).generate(x=X_test)
print("clean:", sklearn_model.score(X_test, y_test), "adversarial:", sklearn_model.score(x_adv, y_test))
```

Report demographic parity **and** equalized odds.

:::note[No single fairness number]
For Fairness especially, the "right" metric is use-case dependent and contested (you cannot satisfy demographic parity and equalized odds simultaneously in general). Pick the metric with the client and the SME for the context, document why, and never present a single fairness number as a verdict. Maps to AI Verify Principles 1-11; cross-ref [VI.5 · Running the engagement](/method/engagement/) (Starter Kit's five risks include bias and hallucination), [VIII.1 · Frameworks & standards](/govern/frameworks/), [VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/).
:::

:::note[Cross-reference]
Thresholds and frameworks: [I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/). Bypass technique families: [II.3 · Jailbreaks & guardrail bypasses](/context/jailbreaks/). Agent/RAG (retrieval-augmented generation) injection vectors for science agents: [VI.4 · AI red-team playbook](/method/red-team-playbook/) §3/§5. Governance mapping (IMDA, AI Verify, NIST): [VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/).
:::
