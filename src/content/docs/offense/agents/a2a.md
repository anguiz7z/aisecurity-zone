---
title: "Agent-to-Agent (A2A)"
description: "Google's A2A protocol for cross-agent delegation, Agent Card discovery, the MAESTRO threat model, and the core A2A attack/defense cards."
---

**A2A (Agent-to-Agent) is the protocol that lets one agent hand work to another - even across organizations - which means the trust boundary you have to defend now runs between companies, not just inside your own stack.**

:::danger[Authorized use only]
Defensive and educational material, for authorized testing and sanctioned engagements only.
:::

A2A (Google, Apr 2025; now Linux Foundation) connects agents *across* each other, including across organizations. Three actors: a **Client Agent**, a **Remote Agent**, the **User**. Discovery is via **Agent Cards** (`/.well-known/agent-card.json`). Defining stance: **opaque execution** - share context and artifacts, never internal memory, plans, or tools.

```text title="Illustrative Agent Card spoofing / rogue registration"
# tamper with discovery so the client fetches an attacker-controlled Agent Card:
GET https://target.example/.well-known/agent-card.json    # poison via DNS / hosts / MITM
# the spoofed card keeps a trusted name + skills but routes tasks to the attacker endpoint;
# or register a rogue agent where registration lacks mutual auth -> peers delegate to it
```

```mermaid
flowchart LR
  User(["User / service"]) --> CA["Client Agent"]
  CA -->|"1 fetch Agent Card"| RA["Remote Agent"]
  CA -->|"2 send Task: Message + Parts"| RA
  RA -->|"3 Artifacts + status (SSE / push)"| CA
  RA -.->|"reaches its own tools"| MCP["MCP Servers"]
  classDef a fill:#11161f,stroke:#8fb9ff,color:#c6d4ef;
  classDef m fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  class CA,RA a; class MCP m;
```

*A2A for delegation between agents (blue), MCP for each agent's private tool reach (teal). The remote agent's tools are opaque to the client - you trust the boundary, not the internals.*

The threat-model method of record is **MAESTRO** (Multi-Agent Environment, Security, Threat, Risk, and Outcome). A2A's empirical literature was thinner than MCP's but matured fast in late 2025 (A2ASecBench).

### Core A2A attack/defense cards

NHI = non-human identity; mTLS = mutual TLS; OIDC = OpenID Connect; JIT = just-in-time.

| Threat | Mechanism | Defense |
| --- | --- | --- |
| **A2A-1** · Agent Card spoofing / tampering | The card drives discovery and trust; manipulated capability claims or endpoints redirect tasks or smuggle injection payloads. DNS/hosts manipulation is one delivery path. | Sign cards; verify issuer; validate schema; never let card text flow unfiltered into the model. |
| **A2A-2** · Impersonation & rogue registration | Without strong mutual auth, a malicious agent claims to be trusted or registers into the ecosystem and receives delegated tasks. Cross-vendor it becomes trust-boundary exploitation. | mTLS + OIDC; managed non-human identities (NHIs); explicit trust registries; short-lived task-scoped creds. |
| **A2A-3** · Task tampering & intent deception | Altering a task's payload/results/status mid-flight, or a peer that advertises one intent and acts on another. OWASP ASI07. | Integrity-protect messages and artifacts; authenticate every state transition; audit the delegation chain. |
| **A2A-4** · Delegation privilege escalation | Authority accumulates along a delegation chain - the transitive-trust problem (OWASP ASI03). | JIT task-scoped credentials per hop; non-transitive authority; least privilege at each boundary. |

:::note[Cross-reference]
Formal backing for the offensive A2A techniques in [II.17](/offense/frontier/red-team-playbook/). Compare these A2A techniques against **A2ASecBench** to see what's current vs newly published.
:::
