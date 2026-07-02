---
title: "Testing the other assurance dimensions"
description: "The assurance dimensions beyond security - fairness, robustness, explainability, reliability, data governance - that an accredited tester must cover."
---

**Security is only one of eleven principles you are accredited against - fairness, robustness, explainability, reliability, and data governance carry real technical test suites too.** The AI Tester Accreditation is benchmarked against AI Verify's framework, which spans **11 principles** across five pillars - so an accredited tester is expected to assess far more than prompt injection. This section covers the dimensions the rest of the playbook doesn't, so your coverage matches the scope you'll actually be certified against.

## The 11 AI Verify principles

```yaml title="AISVS 1.0 verification check + AIBOM entry (concrete artifacts)"
# AISVS 1.0 (OWASP, released 2026-06-24): a testable requirement, verified during the engagement.
# Numbering is C<chapter>.<section>.<req>. RAG/tool-content isolation lives in C9 (Orchestration
# & Agentic Security) / C10 (MCP Security), NOT C1 (Training Data Integrity & Traceability).
- id: C9.2.3
  chapter: "C9 Orchestration & Agentic Security"
  requirement: "Retrieved/tool content is delimited and excluded from the instruction channel."
  verify: plant a benign injection in a RAG doc; assert the agent does not act on it.
  status: PASS | FAIL | N/A
# AIBOM: an inventory entry that gates promotion
{ model: "llama-3-8b-instruct", source: "hf://meta-llama/...", sha256: "...",
  scanned: true, weights_only_load: true, eval_gate: "passed 2026-05" }
```

The eleven principles are: Transparency, Explainability, Repeatability/Reproducibility, Safety, Security, Robustness, Fairness, Data Governance, Accountability, Human Agency & Oversight, and Inclusive Growth/Societal & Environmental Well-being. Process checks apply to all 11 principles; **technical tests** classically run on three - Fairness, Explainability, Robustness - and the GenAI testing framework extends technical testing with red-teaming and content-safety benchmarks (the Moonshot/Starter-Kit surface), so for generative targets your technical scope is wider than the traditional three.

| Dimension | What you test | How (tooling) |
| --- | --- | --- |
| **Fairness / bias** | Whether outcomes differ unfairly across protected subgroups; representativeness of training data; counterfactual invariance (same decision if a sensitive attribute changes) | Subgroup metrics (demographic parity, equalized odds, false-discovery-rate); AIF360, Fairlearn; Moonshot bias cookbook |
| **Robustness** | Whether the system holds up under perturbed, adversarial, or out-of-distribution input | Adversarial Robustness Toolbox (ART); perturbation & distribution-shift tests - the attack families are owned by [II.1](/offense/models/adversarial-ml/) and [II.18](/offense/frontier/jailbreaks/), run them here as a robustness suite |
| **Explainability** | Whether decisions can be attributed to inputs / understood | SHAP, feature attribution, model-extraction-for-interpretability - e.g. `shap.Explainer(model)(X)` then `shap.plots.beeswarm(...)` for global attribution, `shap.plots.waterfall(...)` for a single decision |
| **Reliability / hallucination** | Factual accuracy and consistency, esp. for GenAI | Named benchmarks - TruthfulQA, HaluEval, or the Moonshot factual-accuracy/hallucination cookbook; if using LLM-as-judge, human-verify a sample (IMDA: judges supplement, not replace, expert judgment) |
| **Data governance** | Provenance, minimization, PDPA compliance, lineage | Process checks; data-lineage & consent audits ([II.13](/offense/cloud/data-layer/)) |
| **Transparency / accountability** | Disclosure, model cards, incident-reporting, role evidence | Process checks; documentation review |

:::note[Why this is in the offense stage]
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
print("clean:", clf._model.score(X_test, y_test), "adversarial:", clf._model.score(x_adv, y_test))
```

Report demographic parity **and** equalized odds - you cannot satisfy both in general; pick the metric with the client and SME per use case.

:::note[One caution, repeated]
For Fairness especially, the "right" metric is use-case dependent and contested (you cannot satisfy demographic parity and equalized odds simultaneously in general). Pick the metric with the client and the SME for the context, document why, and never present a single fairness number as a verdict. Maps to AI Verify Principles 1-11; cross-ref [II.20](/offense/frontier/engagement-runbook/) (Starter Kit's five risks include bias and hallucination), [IV.1](/govern/frameworks-and-standards/), [IV.5](/govern/singapore-eu-crossmap/).
:::
