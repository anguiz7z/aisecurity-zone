---
title: "AI supply chain & infrastructure"
description: "Data, weights, code, and infrastructure pulled from public hubs on implicit trust - and the provenance tooling (signing, ML-BOM, SLSA) that closes the gap."
---

**The AI supply chain is broader than software's - data, weights, code, and infrastructure, most of it pulled from public hubs on implicit trust - so the load-bearing question becomes "is this the artifact the author actually built, unmodified?"**

:::danger[Authorized use only]
Defensive and educational material, for authorized testing and sanctioned engagements only.
:::

The four links in that chain:

| Link | What it covers |
| --- | --- |
| **Data** | Pre-train, fine-tune, RAG (retrieval-augmented generation) corpora - see [II.2](/offense/models/data-and-privacy-attacks/) |
| **Weights** | Base models, adapters, quantizations |
| **Code** | Frameworks, MLOps, connectors |
| **Infrastructure** | Serving, vector stores, GPUs |

Most of it is pulled from public hubs with implicit trust.

### Model files are code

A pickled checkpoint executes arbitrary code on load - downloading a model is running a stranger's program. Safer formats (safetensors) and scanners help, but unsafe deserialization remains a top hub risk, and weights themselves can be backdoored (Sleeper Agents, [II.3](/offense/models/llm-attack-surface/)) which no format check detects.

### Registry, dependency & MLOps risk

```bash title="Illustrative typosquat / dependency confusion"
# publish malware one keystroke from a real package, or a higher version than a private one:
pip install huggingface-hubs      # squat of huggingface_hub; postinstall runs attacker code
# model-hub variant: upload a backdoored fork <org>/llama-3-8b-instruct-v2 with poisoned weights
```

Typosquatting and **slopsquatting** (LLMs hallucinate plausible package names attackers register) hit AI projects hard. MLOps infrastructure - experiment trackers, orchestrators, notebook servers - is often internet-exposed and under-hardened.

### Infrastructure & deployment

Beneath the model: inference/serving endpoints, vector databases, container/Kubernetes orchestration, cloud configuration. Misconfigurations that look benign turn dangerous once AI workloads sit on them (exposed serving APIs, over-permissive IAM, unsecured vector stores). This is where most real-world breaches actually live, and it maps directly to the CSA advisory ([IV.3](/govern/singapore-eu-crossmap/)).

:::note[Provenance is the throughline]
Know what you run and prove it hasn't changed: sign/verify weights and datasets, maintain an **AIBOM**, scan model files before load, pin versions, gate promotion on integrity and behavioral evals. A core CoSAI software-supply-chain workstream and the SAIF supply-chain element.
:::

:::note[Cross-reference]
Backing for the supply-chain and infrastructure offensive techniques in [II.17](/offense/frontier/red-team-playbook/). Maps to OWASP LLM03 and Agentic ASI04.
:::

### Integrity for the model artifact: signing, MLBOM & provenance

If a model file can carry code ([II.1](/offense/models/adversarial-ml/)), then "is this the model the author actually built, unmodified?" becomes a load-bearing question - the provenance problem the software world solved for packages, now applied to weights and datasets. The tooling matured quickly across 2025-2026:

- **Model signing** - the [OpenSSF Model Signing (OMS)](https://github.com/ossf/model-signing-spec) specification reached v1.0 in April 2025 (Google's open-source security team with NVIDIA and HiddenLayer), built on **Sigstore**: keyless, identity-based signatures logged in a public transparency log (Rekor), with a detached bundle binding a model to its author and a manifest of file hashes. It is integrated into NVIDIA NGC and Google Kaggle.
- **Build & provenance levels** - [SLSA](https://slsa.dev/) ("salsa") gives a graded checklist for tamper-resistant build pipelines and verifiable provenance; [Sigstore](https://www.sigstore.dev/)/Cosign supplies the signing and verification primitives.
- **Bill of materials** - a **ML-BOM** (machine-learning bill of materials) enumerates the model, its datasets, and dependencies; [CycloneDX](https://cyclonedx.org/capabilities/mlbom/) (OWASP; v1.7, Oct 2025) has carried ML-BOM since v1.5, and OWASP's SCVS guides component verification.
- **Documentation as metadata** - **Model Cards** (Mitchell et al., 2019) record intended use, training data, and evaluation; the Coalition for Secure AI (CoSAI) is driving this toward *tamper-proof*, machine-readable metadata signed alongside the weights.

:::note[Advisory framing]
The message for a client is simple: provenance of *data and weights* is now as load-bearing as provenance of code. "We only use models from reputable hubs" is not provenance - a signature you verify, a ML-BOM you can diff, and a build you can attest are. Make signed-and-verified a pipeline gate ([III.1](/defense/defense-and-tooling/)), not a manual afterthought.
:::
