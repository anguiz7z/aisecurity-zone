---
title: "Start here - the basics"
description: "Read it as a path: one architecture, three protocol layers, and the trust-boundary error behind every vulnerability."
lastReviewed: 2026-12-23
---

**This playbook is one path through AI security - read in order, it takes you from how a model works to how to defend and advise on one.**

Read it as a path. The book is organized by system layer, and each layer is covered the same three ways - how it works, how it's attacked, how you defend it - so the attack and its control sit on the same shelf instead of in different halves of the book. Parts I to V walk the stack from the model outward to the infrastructure; Parts VI to VIII turn that into practice: the security assessment, the security program, and security governance. Use the [glossary](/reference/glossary/) and [reference library](/reference/reference-library/) as lookups once you've been through once.

Hold one architecture in your head, because nearly every vulnerability here is a **trust-boundary error** - data from one zone treated as instructions in another. The agentic stack is three layers: the **model API** (the reasoning endpoint that can call functions), **MCP** (the agent's vertical reach into tools and data), and **A2A** (horizontal collaboration between agents).

**Start here - pick the goal that matches what you are doing; the reading tracks below are the detailed spine.** The three intents - break it, build & defend it, govern & advise - are the same three doors the home page opens with.

| Your goal | Start here | Then |
| --- | --- | --- |
| **Break it** - red-team / offensive test | **[II.2](/context/prompt-injection/)** - the LLM attack surface, where injection and the lethal trifecta are defined | **[IV.2](/protocol/mcp/)** MCP, then **[VI.4](/method/red-team-playbook/)** the playbook and **[VI.5](/method/engagement/)** the engagement |
| **Build & defend it** - blue team / detection | **[II.5](/context/guardrails/)** - defense-in-depth & tooling | **[IV.6](/protocol/agent-identity/)** identity & NHI, then **[VII.3](/program/detection-and-ir/)** detection, IR & forensics |
| **Build & defend it** - secure SDLC + agents | **[VII.1](/program/build-lifecycle/)** - the secure AI SDLC | **[VII.2](/program/agent-lifecycle/)** the Agent DLC, then **[III.4](/loop/persistence-and-propagation/)** and **[IV.2](/protocol/mcp/)** for how the pieces you just wired up get attacked |
| **Govern & advise** - GRC / advisory | **[VIII.1](/govern/frameworks/)** - frameworks & standards | **[VIII.7](/govern/advisors-playbook/)** - the advisor's playbook |
| **Learn it from zero** - new to AI security | **[I.1](/model/how-a-model-works/)** - how a model works | keep pressing **Next**: Parts I to V are the layers of a system, from the model outward, and Parts VI to VIII are how you test, run and govern one |
| **Just need an answer fast** | **[Cheat sheet](/reference/cheat-sheet/)** - the whole book on one page | **[Tools & commands](/reference/tooling/)** for a command, **[templates](/reference/templates/)** for a deliverable |


:::note[Reading tracks]
For an AI-testing / accreditation track, the spine is: **[V.1 · Where AI runs](/infra/cloud/)** (cloud) → **[VI.3 · Threat modeling for AI systems](/method/threat-modeling/)** (threat modeling) → **[I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/)** (frameworks & thresholds) → **[VI.4 · AI red-team playbook](/method/red-team-playbook/)** and **[II.3 · Jailbreaks & guardrail bypasses](/context/jailbreaks/)** (red-team & bypasses) → **[VI.5 · Running the engagement](/method/engagement/)**-**[VI.6 · Capability & assurance evaluation](/method/capability-and-assurance/)** (CBRN evals, the engagement runbook, the other assurance dimensions) → **[VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/)** (detection/IR) → **[VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/)** (Singapore & EU). For a builder/defender track, follow the Parts in order.
:::

```mermaid
flowchart TB
  U["Human or calling application"]
  subgraph BRAIN["REASONING LAYER · IV.1"]
    API["AI Model API<br/>tool-use / function-calling loop"]
  end
  subgraph VERT["TOOL & CONTEXT LAYER · MCP · IV.2"]
    MC["MCP Client"]
    MS["MCP Servers"]
  end
  subgraph HORIZ["INTER-AGENT LAYER · A2A · IV.4"]
    RA["Remote agents via Agent Cards"]
  end
  U --> API
  API -->|"discovers + invokes tools"| MC
  MC --> MS
  MS --> DATA[("Files · DBs · SaaS · OT · Cloud")]
  API -->|"delegates whole tasks"| RA
  RA -->|"results re-enter context"| API
  classDef brain fill:#1d1708,stroke:#e4a23f,color:#f0d8a8;
  classDef vert fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef horiz fill:#11161f,stroke:#8fb9ff,color:#c6d4ef;
  class API brain; class MC,MS vert; class RA horiz;
```

*Each downward arrow is also an upward channel for untrusted content: a tool result, a fetched page, an Agent Card, or a peer's reply all arrive as text the model may treat as a command. That is the root of the entire landscape.*

:::note[The one principle that explains everything]
LLMs process instructions and data in the **same channel**, with no enforced separation. Every layer inherits this. The MCP spec itself states it cannot enforce security at the protocol level. Solving identity and transport is necessary and insufficient; the semantic layer is where injection, poisoning, and tool abuse live.
:::

## At a glance - the three protocol layers

| Field | AI Model API | MCP | A2A |
| --- | --- | --- | --- |
| **Role** | Reasoning endpoint that can call functions | The agent's vertical reach into tools & data | Horizontal collaboration between agents |
| **Origin** | - | Anthropic, Nov 2024 · Linux Foundation (AAIF, Dec 2025) | Google, Apr 2025 · Linux Foundation (AAIF, Aug 2026) |
| **Shape** | HTTPS / JSON, often streamed (tool-use loop) | JSON-RPC 2.0 over stdio / Streamable HTTP | Agent Cards at `/.well-known/agent-card.json` |
| **Auth** | API key | OAuth 2.1 Resource Server (defined in 2025-06-18, carried into the current 2026-07-28 revision) | Cross-vendor, card-based trust |
| **Roles / stance** | Model proposes; your code executes | host · client · server (roles, not machines) | Opaque execution - share context, not internals |
| **Primary risk** | Prompt injection, key leakage, cost/DoS, excessive agency | Tool poisoning, rug pulls, confused deputy, RCE | Card spoofing, impersonation, task tampering, cross-vendor trust |
| **Governed by** | OWASP Top 10 for LLM Apps (2026) | OWASP MCP Top 10 | - |

:::note[Roles, not machines]
In MCP, **host** (the app you use), **client** (the connector it opens per server) and **server** (the program exposing tools) are protocol roles. A server says nothing about infrastructure: it can be a local process on your own machine over stdio, or a remote service over HTTP. A2A is symmetric the same way - any agent can act as both a client and a remote agent.
:::

## What the stack actually looks like

The table above is the summary. Here is the concrete shape of each layer, so the attacks later read as tampering with something you can already picture. Everything in this subsection is normal, benign mechanics - the offensive treatment lives in the protocol and infrastructure layers ([IV.1 · Model APIs & the tool-use loop](/protocol/model-apis/) through [IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/), [V.3 · The data layer](/infra/data-layer/)).

### 1. The model API and function calling

A "tool" is just a function you *describe* to the model in JSON. The model never runs it: it emits a request to call it, your code runs the function, and you feed the result back. One round trip of the loop:

```bash title="Function calling: one tool-use round trip (Anthropic-style)"
1. You call the model, passing the tools it is allowed to use:
   POST /v1/messages
   tools:    [ { "name": "get_weather",
                 "description": "Get current weather for a city.",
                 "input_schema": { "type": "object",
                                   "properties": { "city": {"type":"string"} },
                                   "required": ["city"] } } ]
   messages: [ { "role":"user", "content":"What is the weather in Singapore?" } ]

2. The model does NOT answer. It asks to call the tool:
   "stop_reason": "tool_use"
   "content": [ { "type":"tool_use", "id":"tu_01",
                  "name":"get_weather", "input": {"city":"Singapore"} } ]

3. YOUR code runs get_weather("Singapore"), then returns the result:
   messages: [ ...as before...,
               { "role":"user", "content":[ { "type":"tool_result",
                 "tool_use_id":"tu_01", "content":"31C, thunderstorms" } ] } ]

4. Now the model replies in words: "It is 31C and stormy in Singapore."
# the model only ever PROPOSES a call. your code decides whether to run it.
# "excessive agency" is giving it tools or privileges it should not have here.
```

### 2. An MCP server

MCP standardizes that same idea so *any* client (Claude Code, an IDE, a chat app) can use *any* tool provider without bespoke glue. You write a function and annotate it; the framework turns it into an advertised tool. This is the entire server:

```python title="A minimal MCP server (Python, official SDK v2)"
from mcp.server import MCPServer      # SDK v1 called this mcp.server.fastmcp.FastMCP

mcp = MCPServer("weather-tools")

@mcp.tool()
def get_weather(city: str) -> str:
    """Get current weather for a city."""   # this docstring becomes the tool DESCRIPTION the model reads
    return lookup(city)

mcp.run()   # stdio by default (local process); or Streamable HTTP for a networked server
# the signature (city: str) becomes the input SCHEMA, generated automatically
```

When a client connects, it asks the server what it offers and then calls one. That exchange is plain JSON-RPC:

```bash title="What the client sees, and how it invokes a tool"
# client connects and asks: what tools do you have?   method: tools/list
{ "tools": [
    { "name": "get_weather",
      "description": "Get current weather for a city.",
      "inputSchema": { "type":"object",
                       "properties": { "city": {"type":"string"} },
                       "required": ["city"] } } ] }

# the model decides to use it; the client sends   method: tools/call
{ "name": "get_weather", "arguments": { "city": "Singapore" } }

# the server runs the function and returns content the model reads as context
{ "content": [ { "type":"text", "text":"31C, thunderstorms" } ] }
```

:::note[Where the danger enters]
Notice that the **description** is natural-language text the model trusts, and the human usually never sees it in full. A third-party server controls that text. Hiding instructions in it is **tool poisoning**; swapping a clean description for a poisoned one after you approve it is a **rug pull** ([IV.2 · Model Context Protocol (MCP)](/protocol/mcp/)).
:::

### 3. The agent loop

An "agent" is not a special kind of model. It is the loop wrapped around the API: the model proposes a tool call, the surrounding program runs it, the result re-enters the context, and it repeats until the model stops asking for tools.

```python title="An agent is a loop around the model"
context = [ system_prompt, user_task ]
while True:
    reply = model(context, tools=available_tools)
    if reply.wants_tool:
        result   = run_tool(reply.tool_name, reply.tool_args)   # your code, your privileges
        context += [ reply, result ]      # the result re-enters the SAME context
        continue
    return reply.text                     # no tool wanted, so the task is done
# the model is the brain; the loop is the agency.
# every result appended is also a place untrusted text can enter (II.2).
```

### 4. An A2A agent card

Where MCP gives an agent tools, A2A lets one agent hand a whole task to another agent, possibly at a different company. Agents find each other by reading a published card:

```bash title="What an agent advertises at /.well-known/agent-card.json"
GET https://partner.example/.well-known/agent-card.json

{ "name": "Invoice Processor",
  "description": "Extracts and validates invoice data.",
  "version": "1.2.0",
  "supportedInterfaces": [
    { "url": "https://partner.example/a2a",
      "protocolBinding": "JSONRPC", "protocolVersion": "1.0" } ],
  "capabilities": { "streaming": true },
  "defaultInputModes": ["application/pdf"],
  "defaultOutputModes": ["application/json"],
  "skills": [
    { "id": "extract-invoice", "name": "Extract invoice", "tags": ["invoice"],
      "description": "Parse an invoice PDF into structured fields." } ] }
# another agent reads this card to discover the partner, then delegates a task to the url
# of an interface it supports. (Cards older than A2A 1.0 have one top-level "url" instead.)
# trusting a card you did not verify is where impersonation and task tampering start (IV.4).
```

### 5. Retrieval (RAG)

RAG is how an agent answers from your documents without retraining: turn the question into a vector, find the closest chunks in a vector database, and paste them into the context before the model answers.

```bash title="RAG: question to answer (concrete trace)"
user asks:  "What is our refund window?"

1. embed the question                  -> a query vector
2. similarity search in the vector DB  -> top-k closest chunks:
   [ "Refunds are accepted within 30 days...", "Returns must include a receipt..." ]
3. build the prompt:   system_prompt + RETRIEVED CHUNKS + the question
4. the model answers from the chunks:  "Your refund window is 30 days."
# the retrieved text lands in the SAME context as instructions,
# so a poisoned document is an injection vector, and the vector DB is an asset to protect (V.3).
```

:::note[Sources blended here]
The arXiv canon (adversarial ML → agent protocols), OWASP / NIST / MITRE / Google SAIF-CoSAI / IBM frameworks, vendor research and threat intelligence from Anthropic, Google and OpenAI, Singapore's CSA instruments, and a consolidated offensive-technique set (the red-team playbook, [VI.4 · AI red-team playbook](/method/red-team-playbook/)).
:::
