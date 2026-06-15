---
title: "How models are shaped & deployed"
description: "Training stages, fine-tuning, RAG, and agents."
---

**A raw model becomes a product through stages - training, fine-tuning, retrieval, tools - and each stage is where a different attack attaches.**

A base model isn't shipped raw, and it isn't the same thing as a chatbot or an agent. Knowing the stages tells you exactly where each attack attaches.

## The training stages

- **Pre-training** - the giant first pass over web-scale text, producing a **base model** that predicts text but isn't yet helpful or safe. This is the stage [web-scale data poisoning](/offense/models/data-and-privacy-attacks/) targets.
- **Supervised fine-tuning (SFT)** - further training on curated instruction→response examples to make the model follow instructions.
- **Alignment (RLHF / DPO)** - tuning on human preference signals so the model is helpful, honest, and harmless. Security caveat: alignment is a *behavioral* layer, not a security boundary - [jailbreaks](/offense/frontier/jailbreaks/) defeat it, and Sleeper-Agent backdoors survive it.

## Adapting and extending a deployed model

- **Fine-tuning & LoRA.** You can specialize a base model on your own data. **LoRA** produces a small "adapter" file layered on the base model - convenient, and a [supply-chain artifact to verify](/offense/cloud/supply-chain/).
- **RAG (Retrieval-Augmented Generation).** Instead of retraining, you *retrieve* relevant documents at inference and drop them into the context window so the model can use current or private knowledge. Powerful, and the reason [indirect injection](/offense/models/llm-attack-surface/) is everywhere: retrieved content enters the same stream as instructions.
- **Agents.** An **agent** is an LLM wired to *tools* (via [function calling](/offense/agents/model-apis-and-tool-use/)), plus memory and a loop, so it can take actions in the world, not just answer. This is the leap from "chatbot" to "system that does things," and the whole point of Part II.

:::note[Three things people wrongly treat as the same]
An **LLM** answers from frozen weights. A **RAG system** is an LLM plus a retrieval step over a document store. An **agent** is an LLM plus tools and autonomy. Their risk profiles differ sharply - RAG widens the injection surface, agents add the ability to *act* on an injection - so naming which one you're looking at is the first move in any assessment.
:::
