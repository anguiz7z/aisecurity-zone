---
title: "The AI attack surface & secure lifecycle"
description: "Two reusable maps: the four-region attack surface and the model lifecycle where attacks and controls attach."
---

**Two reusable maps - a four-region attack surface and a six-stage lifecycle - tell you where every later attack and control attaches.**

Before the specific attacks, fix the two maps you'll reuse throughout. The **surface** has four regions, and every later section lives in one of them:

- **Data** - training, fine-tune, RAG (Retrieval-Augmented Generation) corpora ([II.2](/offense/models/data-and-privacy-attacks/), [II.13](/offense/cloud/data-layer/)).
- **Model** - weights, the inference behavior ([II.1](/offense/models/adversarial-ml/)).
- **Application** - prompts, tools, agent logic, the protocols ([II.3](/offense/models/llm-attack-surface/), [II.5](/offense/agents/model-apis-and-tool-use/)-[II.10](/offense/agents/browser-and-computer-use-agents/)).
- **Infrastructure** - serving, vector stores, pipelines, cloud ([II.7](/offense/agents/a2a/), [II.11](/offense/cloud/cloud-red-teaming/), [II.12](/offense/cloud/supply-chain/), [II.13](/offense/cloud/data-layer/)).

Google's SAIF (Secure AI Framework) maps cleanly onto these four areas, which is why it crosswalks well to everything else.

```text title="Enumerating an AI attack surface (concrete checklist)"
[ ] Which features are model-backed? (search, summarize, chat, autocomplete)
[ ] What model/version + guardrail sits behind each? (fingerprint, II.17 Ch2)
[ ] What can the model reach? tools, RAG corpus, memory, other agents (MCP/A2A)
[ ] Which actions are irreversible / outbound? (email, payments, code exec)
[ ] Where does untrusted content enter? (user, web fetch, files, tool results)
# the answers are the map you attack (II.17) and defend (III.1)
```

The **lifecycle** is the second map: data collection → training/fine-tuning → evaluation → deployment → monitoring → retirement. Attacks attach at each stage (poisoning at training, extraction and injection at inference, drift and abuse in production), and so do controls. Thinking in lifecycle stages is what turns a list of attacks into a defensible program - it tells you *where* a given control belongs.

:::note[Use this as your filing system]
As you move through Part II, place each attack on both maps: which surface region, which lifecycle stage. That two-coordinate habit is exactly how the frameworks in Part IV (SAIF/CoSAI, NIST AI RMF, MITRE ATLAS) organize their controls, so you arrive at governance already fluent.
:::
