---
title: "How a model works"
description: "Training vs inference, and what a \"model\" really is - the thing every later attack targets."
lastReviewed: 2026-12-23
---

**A model is a file of numbers produced by training and run by inference - and almost every later attack targets one of those two phases.**

Before any of the security material lands, you need a clear picture of the thing being attacked. Strip away the mystique and a modern AI model is two ideas. First, a **neural network**: many layers of simple numeric connections whose strengths - the **weights**, also called **parameters** - are adjusted until the network maps inputs to desired outputs. A frontier model has billions of these numbers. Second, two distinct phases that people constantly conflate:

- **Training** - the expensive, one-time process of feeding data through the network and nudging the weights to reduce error. The output is the model.
- **Inference** - running the finished, *frozen* model to produce an answer for a given input. This happens on every request and changes nothing about the weights.

```mermaid
flowchart TB
  D[("Training data<br/>text · code · images")] --> TR["Training<br/>adjust weights to cut error"]
  TR --> M["Model = a file of weights<br/>billions of parameters"]
  M --> INF["Inference<br/>frozen weights predict"]
  P["Prompt / input"] --> INF
  INF --> O["Output"]
  classDef t fill:#1d1708,stroke:#e4a23f,color:#f0d8a8;
  classDef i fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  class D,TR,M t; class P,INF,O i;
```

*Training (amber) is rare and costly; inference (teal) is constant. The security relevance is immediate: attacks that poison *data* attach at training, while injection and extraction attack *inference* - the same two-coordinate idea as the lifecycle map in [VI.2 · The five boundaries](/method/five-boundaries/).*

Concretely: *training-phase* attacks include web-scale data poisoning ([I.3 · Training data](/model/training-data/)) and Sleeper-Agent backdoors ([II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)); *inference-phase* attacks include prompt injection, jailbreaks, and training-data extraction ([II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)). Every attack in Parts I to V hangs off which of these two phases it touches.

:::note[The mental hook: a model is a file]
The trained model is literally a file of numbers you load and run. That single fact powers a whole threat class - if you can tamper with the file, or with the data that produced it, you change behavior without touching a line of application code. Hold this when you reach supply-chain attacks ([I.5 · The model artifact & its supply chain](/model/supply-chain/)) and Sleeper Agents ([II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)).
:::

:::caution[What the file actually is]
Weights ship as `.safetensors` (a zero-code tensor container - safe to load), as legacy PyTorch `.bin` / `.pt` / `.ckpt` pickles, or as GGUF for `llama.cpp`. The legacy pickle formats can execute arbitrary Python on load via `__reduce__`. PyTorch 2.6 made `weights_only=True` the default, which closes that route but was not the whole fix: before 2.10.0 a crafted checkpoint could still corrupt memory, and possibly run code, through the restricted loader ([CVE-2026-24747](https://nvd.nist.gov/vuln/detail/CVE-2026-24747), CVSS 8.8). So run 2.10.0 or later, and treat any code that passes `weights_only=False` (still common for older `.ckpt` / Lightning checkpoints) as the live risk: there, swapping the file yields code execution with no model behavior needed. That is the concrete basis of the model-file supply-chain threat in [I.5 · The model artifact & its supply chain](/model/supply-chain/); tools like `fickling` and `modelscan` scan for it, covered there.
:::
