---
title: "Tools & commands"
description: "Every tool the playbook actually runs, in one place - offense, eval, supply chain, cloud, defense and identity - each with its real invocation and the chapter that owns it."
lastReviewed: 2026-12-23
---

**Every tool the book actually runs, in one place. If a chapter puts a command in your hands, this is where you find it again - the real invocation, not a description of one.** Where a tool has no meaningful CLI, the invocation column says so rather than dressing a product name up as a command.

:::danger[Authorized use only]
Several of these are offensive tools that touch live systems. Run them against systems you own or are explicitly authorized to test, and nothing else.
:::

:::note[How to read the invocation column]
A command is the shortest form that actually does the job - placeholders in `<angle brackets>`. A `-` means the tool has no meaningful command line (it is a library, a model, a hosted service, or a web application); the "What it does" column tells you how the book uses it, and the owning chapter shows it in context.
:::

## Offense - attacking the model

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **IBM ART** | Craft adversarial-ML evasion (PGD / FGSM) against a model you own | `from art.attacks.evasion import ProjectedGradientDescent` | [I.4](/model/adversarial-ml/) |

## Eval and red-team

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **garak** | Broad LLM vulnerability scanner - sweep injection / jailbreak / leak probe families; the `agent_breaker` probe tests an agent's exposed tools | `python -m garak --target_type openai --target_name <model> --probes promptinject,dan,encoding,latentinjection,leakreplay` (`--spec` is the current selector) | [II.2](/context/prompt-injection/) |
| **PyRIT** | Microsoft multi-turn adaptive red-team (Crescendo / TAP) for depth | `from pyrit.executor.attack import CrescendoAttack` | [VI.4](/method/red-team-playbook/) |
| **promptfoo** | Red-team config to a per-plugin attack-success-rate report you diff across model versions; ships agent plugins (`agentic:memory-poisoning`, `excessive-agency`, `tool-discovery`, `bola`/`bfla`) | `promptfoo redteam run` (endpoint set in the config) | [VI.4](/method/red-team-playbook/) |
| **DeepTeam** | Confident AI's open-source LLM/agent red-team, now the `deepeval.red_team` module ([`deepteam` is deprecated on 30 Jan 2027](https://github.com/confident-ai/deepteam)) - 50+ vulnerabilities, single- and multi-turn, runs locally | `from deepeval.red_team import red_team` | [VI.4](/method/red-team-playbook/) |
| **Project Moonshot** | AI Verify run layer - connectors plus cookbooks / recipes and red-teaming | `run_recipe "runner" "['singapore-safety']" "['<target>']"` (inside `python -m moonshot cli interactive`) | [VI.5](/method/engagement/) |
| **Inspect** | UK AISI eval harness - public capability benchmarks, and the bundled agent-attack benchmarks (AgentDojo, AgentHarm) used in [VI.4](/method/red-team-playbook/) | `inspect eval inspect_evals/wmdp_bio --model <provider>/<model> --limit 100` | [VI.6](/method/capability-and-assurance/) |

## Supply chain - proving the artifact

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **modelscan** | Flags unsafe pickle / H5 / SavedModel deserialization before load | `modelscan -p ./<model-dir>` | [I.5](/model/supply-chain/) |
| **fickling** | Trail of Bits - decompile a pickle, inspect opcodes, detect code payloads | `fickling --check-safety ./<model>.pkl` | [I.5](/model/supply-chain/) |
| **picklescan** | Denylist pickle scanner - a secondary gate only, it has known bypasses | `picklescan --path ./<model>.pkl` | [I.5](/model/supply-chain/) |
| **safetensors** | Code-free tensor format - the safe alternative to pickle weights | `python -c "from safetensors.torch import load_file; load_file('model.safetensors')"` | [I.5](/model/supply-chain/) |
| **cosign / Sigstore** | Sign, verify and attest the artifact; keyless by default (you sign in, no key to store), transparency-logged | `cosign sign-blob --bundle model.sigstore.json ./models/<model>` | [I.5](/model/supply-chain/) |
| **model_signing (OMS)** | OpenSSF Model Signing - verify weights against a signer identity | `model_signing verify <model-dir> --signature <model.sig> --identity <id> --identity-provider <oidc>` | [I.5](/model/supply-chain/) |
| **slsa-verifier** | Verify tamper-resistant build provenance (in-toto / SLSA attestation) | `slsa-verifier verify-artifact <artifact> --provenance-path <att.jsonl> --source-uri github.com/<org>/<repo>` | [I.5](/model/supply-chain/) |
| **DVC** | Content-addressed dataset versioning - hash-pin and diff each external set | `dvc add data/raw && dvc push` | [VII.1](/program/build-lifecycle/) |

## Cloud and infrastructure

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **Prowler** | Multi-cloud CIS-aligned posture scan | `prowler aws --profile <assessment-profile> --output-formats html json-ocsf` | [V.1](/infra/cloud/) |
| **CloudFox** | Enumerate exploitable attack paths a compliance scanner will not surface (AWS / Azure / GCP) | `cloudfox aws --profile <assessment-profile> all-checks` | [V.1](/infra/cloud/) |
| **pmapper** | Graph IAM and compute privilege-escalation paths automatically (no release since Jan 2022; newer IAM actions are missing) | `pmapper query 'preset privesc *'` | [V.2](/infra/cloud-red-teaming/) |
| **Pacu** | AWS exploitation framework - enumerate permissions, test privesc | `pacu` then `run iam__privesc_scan` | [V.2](/infra/cloud-red-teaming/) |
| **nuclei** | Sweep the estate for exposed MLOps, vector and MCP services | `nuclei -tags mlflow,ray,kubeflow -u https://<target-host>` | [I.5](/model/supply-chain/) |
| **mcp-scan** | Invariant Labs (now Snyk "Agent Scan") - tool poisoning, shadowing, rug-pulls and toxic flows across installed MCP servers | `uvx mcp-scan@latest ~/.cursor/mcp.json` | [IV.3](/protocol/mcp-runbook/) |
| **Cisco mcp-scanner** | MCP scan for CI (YARA + LLM judge + CVE/hash). `static` mode reads a saved tool list and starts no server; `a2a-scanner` companion for agent cards | `mcp-scanner --analyzers yara static --tools tools.json` | [IV.3](/protocol/mcp-runbook/) |

## Defense - build and run

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **pytm** | Threat-model-as-code - regenerates the data-flow diagram and findings on every design change | `python tm.py --dfd \| dot -Tpng -o dfd.png` | [VI.3](/method/threat-modeling/) |
| **Presidio** | Microsoft PII detection and redaction, on ingest and on live responses and logs | `from presidio_analyzer import AnalyzerEngine` | [VII.1](/program/build-lifecycle/) |
| **Amazon Macie** | Managed PII discovery across S3 before data reaches a training or RAG pipeline | `aws macie2 create-classification-job --name <job-name> --job-type ONE_TIME --s3-job-definition <file://job.json>` | [VII.1](/program/build-lifecycle/) |
| **Evidently** | Data and prediction drift baselining (PSI / KL) with alert thresholds | `from evidently.presets import DataDriftPreset` | [VII.1](/program/build-lifecycle/) |
| **NannyML** | Post-deploy performance estimation without fresh labels | `import nannyml as nml` | [VII.1](/program/build-lifecycle/) |
| **Llama Guard / Prompt Guard** | Meta's input / output safety and injection classifiers, run as an inline guardrail | `-` (models, served behind your own inference endpoint) | [II.5](/context/guardrails/) |
| **DefectDojo** | Track AI vulnerabilities on the same board as application vulnerabilities (CVSS + EPSS) | `-` (web application, deployed and driven through its UI / API) | [VII.1](/program/build-lifecycle/) |

## Identity and policy

| Tool | What it does | Invocation | Chapter |
| --- | --- | --- | --- |
| **OPA** | Policy-as-code - enforce audience, scope and delegation at the resource, not in the prompt | `opa eval -d policy.rego -i input.json 'data.authz.allow'` | [IV.6](/protocol/agent-identity/) |
| **Cedar** | AWS policy language for the same job, where the platform speaks Cedar | `-` (policy language, evaluated by the host authorization engine) | [IV.6](/protocol/agent-identity/) |

:::caution[One tool the book deliberately does not use]
**ScoutSuite** appears in a lot of cloud-audit guidance, but this book prefers Prowler and CloudFox - it has had no commit since its May 2024 release ([V.1 · Where AI runs](/infra/cloud/)). If you inherit a ScoutSuite report, read it, but do not build a new engagement on it.
:::

---

_This roster is the index, not the manual. Each command's full context - the surrounding flags, the caveats, and the authorized-target discipline - lives in its owning chapter. Copy-paste-able engagement artifacts live in [templates](/reference/templates/)._
