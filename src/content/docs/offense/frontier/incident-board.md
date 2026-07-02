---
title: "The 2026 incident board"
description: "A current snapshot of what's actually happened - real AI-security incidents as case material, each mapped to a section's threat class."
---

**A running log of real AI-security incidents, each tied to the threat class it illustrates - so the playbook stays grounded in what has actually happened, not theory.**

Treat each entry as case material - it maps to a section's threat class. (A snapshot as of June 2026; details are as reported by the cited researchers and vendors - verify specifics before citing externally.)

| Incident | What happened | Maps to |
| --- | --- | --- |
| **GTG-1002** (Nov 2025) | State-sponsored actor used an AI to orchestrate ~80-90% of an espionage campaign against ~30 targets, largely autonomously (as reported by Anthropic) | [II.14](/offense/frontier/offensive-ai/) Offensive AI |
| **Azure SRE Agent** - [CVE-2026-32173](https://nvd.nist.gov/vuln/detail/CVE-2026-32173) (CVSS 8.6) | As reported in the CVE record, improper authentication on a network-facing endpoint (SignalR hub) let an unauthenticated attacker disclose sensitive information from the agent over the network | [II.11](/offense/cloud/cloud-red-teaming/) Infra · [III.2](/defense/agent-identity-and-access/) identity |
| **Azure MCP Server** - [CVE-2026-32211](https://nvd.nist.gov/vuln/detail/CVE-2026-32211) | As reported, the MCP (Model Context Protocol) server's authentication layer was simply absent - the concrete example of OWASP MCP07 (insufficient authentication); any reachable client could invoke its tools | [II.6](/offense/agents/mcp/) MCP |
| **nginx-ui "MCPwn"** - [CVE-2026-33032](https://nvd.nist.gov/vuln/detail/CVE-2026-33032) (CVSS 9.8) | The MCP `/mcp_message` endpoint enforced only an IP allowlist that defaulted to empty (= allow-all), so any network attacker could invoke MCP tools and take over the server. Actively exploited; the finder reports a fix in v2.3.4, but the official CVE record lists 2.3.5 and prior as affected - update to the latest (2.3.6+) | [II.6](/offense/agents/mcp/) MCP |
| **MCP TypeScript SDK leak** - [CVE-2026-25536](https://nvd.nist.gov/vuln/detail/CVE-2026-25536) (CVSS 7.1) | As reported, reusing one server/transport instance across clients caused JSON-RPC message-ID collisions that routed one client's response to another - a cross-client data leak. Fixed in v1.26.0 | [II.6](/offense/agents/mcp/) MCP · [II.13](/offense/cloud/data-layer/) data |
| **ShareLeak** ([CVE-2026-21520](https://nvd.nist.gov/vuln/detail/CVE-2026-21520), CVSS 7.5) · **PipeLeak** | Indirect prompt injection in Microsoft Copilot Studio via a SharePoint form field made the agent query connected CRM data and exfiltrate it (Capsule Security). PipeLeak is the Salesforce Agentforce sibling (no CVE assigned). See [II.3](/offense/models/llm-attack-surface/) for why patching the prompt does not close the architectural exfiltration path | [II.3](/offense/models/llm-attack-surface/) injection · [II.13](/offense/cloud/data-layer/) data |
| **Boundary Point jailbreaking** (UK AISI, Feb 2026; arXiv:2602.15001) | An automated technique that generates *universal* jailbreaks against even well-defended systems - reinforces that guardrails are a first filter, measured under adaptive attack ([II.18](/offense/frontier/jailbreaks/)) | [II.18](/offense/frontier/jailbreaks/) bypasses |
| **Agentic incident pattern** (2026) | Across the incidents listed above, tool-misuse & privilege-escalation are the most common classes; memory-poisoning & supply-chain are rarer but higher-severity and more persistent | [II.8](/offense/agents/agentic-threats/) Agentic threats |

The recurring pattern across CVE-2026-32211 and CVE-2026-33032 is the same: an MCP tool endpoint reachable with absent or empty-allowlist auth. Find your own exposure before someone else does - see [II.6](/offense/agents/mcp/) for the full MCP attack surface.

```bash title="Hunt for internet-reachable, unauthenticated MCP endpoints (authorized scope only)"
# Sweep for exposed MCP surfaces across your own hosts
nuclei -u https://<host> -tags mcp,exposure -severity high,critical

# Probe the well-known MCP message path directly; a 200 that returns a
# tool list = no auth gate (the MCPwn / Azure MCP class of bug)
curl -s -X POST https://<host>/mcp_message \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' \
  | jq '.result.tools[].name'
```

:::note[The pattern to take away]
Two things recur: the AI is increasingly the *orchestrator* of the attack (GTG-1002), and the breach usually lands through **infrastructure** - an exposed endpoint, a credential, a poisoned dependency - not the model's cleverness. That's why [I.8](/foundations/threat-modeling/) puts the cloud wiring at the center of the threat model and [III.2](/defense/agent-identity-and-access/)/[III.3](/defense/detection-ir-forensics/) weight identity and detection so heavily.
:::

:::note[Maps to]
Each row's **Maps to** column ties the incident to its threat class (II.x) - and through there to the corresponding OWASP LLM/Agentic risk (e.g. MCP07 insufficient auth, ASI06 memory poisoning) and the MITRE ATLAS tactic it exercises (initial access, tool misuse, exfiltration). Read the table as a live index from real event to framework.
:::
