---
title: "Where AI runs - the cloud"
description: "A plain-language map of the cloud AI systems live in, and why the connections - not the model - are the surface."
---

**Almost every AI system lives in the cloud, and it's the connections between it and cloud services - not the model itself - that carry most of the real risk.**

Here's the plain-language map of what an AI system actually connects to - and why each connection (serving endpoints, data flows, tool access) is the real surface ([II.11](/offense/cloud/cloud-red-teaming/), [II.12](/offense/cloud/supply-chain/), [II.13](/offense/cloud/data-layer/)).

## The three service models

Cloud comes in three service models - **IaaS** (raw building blocks you manage), **PaaS** (managed platforms you build on), **SaaS** (finished apps you just use) - defined in full in [I.5](/foundations/cloud-from-scratch/). What matters for I.4 is where a **model API** sits: a managed model API (OpenAI, Anthropic, Bedrock, Vertex) is effectively SaaS/PaaS - you send prompts, you don't run the model. That convenience is why the *connections* - keys, data flows, tool access - become the surface, not the model's internals.

```mermaid
flowchart TB
  U["User / client"] --> APP["AI application<br/>(orchestration + agent logic)"]
  APP --> API["Model API / serving<br/>OpenAI · Bedrock · Vertex · self-hosted"]
  APP --> VDB[("Vector DB<br/>RAG store")]
  APP --> DATA[("Data lake / warehouse<br/>S3 · Snowflake · BigQuery")]
  APP --> TOOLS["Tools / MCP servers<br/>APIs · functions"]
  IAM["Cloud IAM<br/>roles · keys · tokens"] -. governs .- APP
  IAM -. governs .- VDB
  IAM -. governs .- DATA
  IAM -. governs .- TOOLS
  classDef a fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef i fill:#1d1708,stroke:#e4a23f,color:#f0d8a8;
  class U,APP,API,VDB,DATA,TOOLS a; class IAM i;
```

*The AI app is the hub; everything it touches - the model, the vector store, the data lake, the tools - is a cloud connection mediated by IAM (identity and access management). Each arrow is an attack surface, and each is only as safe as the credential behind it.*

## The pieces an AI system connects to

- **Compute & serving** - where the model runs or is called from ([II.11](/offense/cloud/cloud-red-teaming/)).
- **Object storage & data lakes/warehouses** - S3, Snowflake, BigQuery holding training/RAG data ([II.13](/offense/cloud/data-layer/)).
- **Vector databases** - the RAG retrieval store ([II.13](/offense/cloud/data-layer/)).
- **Tools & MCP servers** - the APIs and functions an agent can call to act ([II.5](/offense/agents/model-apis-and-tool-use/), [II.6](/offense/agents/mcp/)).
- **IAM** - the identity-and-access layer (roles, keys, short-lived tokens) that gates all of the above. For agents, this is the non-human-identity problem ([III.2](/defense/agent-identity-and-access/)), and over-broad IAM is a leading way a small AI bug becomes a big breach.

:::note[Why this matters for testing]
The recurring failure mode isn't exotic: an exposed serving endpoint or vector DB with no auth, an over-permissive role on the data lake, or an agent holding a standing key far broader than its task needs. When you assess an AI system, map these connections first - the cloud wiring *is* the threat model's backbone ([I.8](/foundations/threat-modeling/)), and the controls are least-privilege IAM, network segmentation, and scoped short-lived credentials ([II.11](/offense/cloud/cloud-red-teaming/), [II.12](/offense/cloud/supply-chain/), [III.2](/defense/agent-identity-and-access/)).
:::

:::note[Machine identity - the gate on "action out"]
Humans log in with a password and MFA; **machines and agents authenticate with a secret** - a long-lived **API key**, or, better, a **short-lived token** minted on demand. The modern shape is **OAuth 2.x scopes** (a token that can do only *these* actions) and **workload identity** (a token bound to the running workload - an instance or pod role fetched from the metadata service - so there is no static key to steal). The rule that falls out is the one to remember: **an agent's blast radius equals the identity behind it** - the worst an injected instruction can achieve is bounded by that token's scope and lifetime. That is why "non-human identity" (NHI) is its own discipline ([III.2](/defense/agent-identity-and-access/)): scope it narrow, expire it fast, and pass the *user's* authority on-behalf-of rather than hand the agent a standing super-credential.
:::

## Map the connections

The map above is only useful if you can turn it into a check. On an authorized target, the fastest first pass is to ask which arrows are reachable without a credential - an exposed serving endpoint, an unauthenticated vector store, or an over-broad identity behind the app.

```bash title="Map the connections - is any endpoint exposed? (authorized targets only)"
# 1. Public serving / model endpoints an org forgot to lock down.
nuclei -u https://<ai-app-host> \
  -tags exposure,misconfig,tech -severity medium,high,critical

# 2. Vector DB / RAG store reachable without auth (classic finding).
#    Weaviate / Qdrant / Chroma default ports, unauthenticated:
curl -s http://<vector-db-host>:8080/v1/schema        # Weaviate
curl -s http://<vector-db-host>:6333/collections      # Qdrant

# 3. Which identity is behind the app? Enumerate the caller's own perms.
aws sts get-caller-identity --profile <assessment-profile>
```

Each line maps to one arrow in the diagram: serving endpoint, data/RAG store, IAM. Depth lives in [II.11](/offense/cloud/cloud-red-teaming/) and [II.13](/offense/cloud/data-layer/).
