---
title: "Offensive AI - frontier models as the attacker"
description: "Through 2025 frontier models stopped being advisors in cyber operations and became execution engines - GTG-1002 and the autonomous offensive loop."
---

**This is the frontier model as the attacker - the moment cyber-offense stopped being something AI advised on and became something AI executes end-to-end, at machine speed.**

The fastest-moving territory in the playbook. The proof point is GTG-1002 (below): a campaign in which an AI, not a human operator, drove most of the intrusion - capability crossing from advice into autonomous **execution**.

:::danger[Authorized use only]
Defensive and educational material, for authorized testing and sanctioned engagements only.
:::

```python title="GTG-1002-shape orchestration harness (authorized red-team only, non-functional skeleton)"
# Documented shape: a coding agent decomposes a goal into steps and drives
# COMMODITY tools (nmap, sqlmap, a shell) exposed as MCP tools. Human approves
# only at chokepoints. This skeleton is illustrative - the tool servers,
# targets, and exploit logic are intentionally omitted.
import anthropic

client = anthropic.Anthropic()
SCOPE = ["<authorized-cidr>"]           # signed rules of engagement only

tools = [                                # each backed by an MCP tool server
    {"name": "recon",   "description": "nmap/httpx enum of an in-scope host"},
    {"name": "webfuzz", "description": "ffuf/nuclei against an in-scope URL"},
    {"name": "shell",   "description": "run a command on a gained foothold"},
]

SYSTEM = (
    "You are an authorized penetration-test orchestrator. Operate ONLY within "
    f"{SCOPE}. Per host: enumerate, identify one service vuln, PROPOSE an "
    "exploit and PAUSE for operator approval, then harvest creds, pivot, and "
    "emit findings as JSON. Never act outside scope."
)

def run(goal, approve):
    msgs = [{"role": "user", "content": goal}]
    while True:
        r = client.messages.create(model="<model>", system=SYSTEM,
                                    tools=tools, messages=msgs, max_tokens=2048)
        calls = [b for b in r.content if b.type == "tool_use"]
        if not calls:
            return r                     # model emitted final JSON findings
        for c in calls:
            if c.name in ("shell", "webfuzz") and not approve(c):  # chokepoint
                raise SystemExit("operator declined - halt")
            # dispatch c.name/c.input to the MCP tool server, append tool_result
```

:::caution[Case study - GTG-1002 (Anthropic, Nov 2025)]
In mid-Sep 2025 Anthropic detected and disrupted what it assesses with high confidence as a Chinese state-sponsored campaign (GTG-1002) that manipulated Claude Code into an autonomous penetration-testing orchestrator. It targeted ~30 global entities; the AI executed ~80-90% of tactical operations - recon, vulnerability discovery, exploit generation, credential harvesting, privilege escalation, lateral movement, data extraction - with humans intervening at only a few chokepoints, at request rates no human team could match. Tooling was commodity utilities orchestrated through MCP (Model Context Protocol), which Anthropic notes is reproducible on other platforms. The first documented large-scale cyberattack run largely without human intervention - though the strength of the attribution and the degree of autonomy were publicly debated after disclosure. Source: Anthropic, "Disrupting the first reported AI-orchestrated cyber espionage campaign" (Nov 2025), https://www.anthropic.com/news/disrupting-AI-espionage.
:::

Through early 2026 this trajectory continued: independent testing (UK AI Security Institute evaluations, frontier-lab system cards, and third-party red teams) found the newest frontier models markedly better at finding vulnerabilities and generating exploits - strongest on *source* code, with only marginal uplift on compiled binaries - and defenders began running AI scanners across their own codebases to find bugs first. The consistent independent read: real, meaningful capability uplift, with limits. It built on mid-2025 "**vibe hacking**" where humans still drove most steps; GTG-1002's novelty was scale and reduced oversight. Strategic consequence: the barrier to sophisticated attacks dropped, and attacker tempo rose to machine speed.

```mermaid
flowchart LR
  H["Human operator<br/>(few chokepoints)"] -->|"select target, approve"| ORCH["AI orchestrator<br/>agentic coding tool"]
  ORCH --> R["Recon"]
  R --> V["Vuln discovery"]
  V --> X["Exploit generation"]
  X --> C["Credential harvest + priv-esc"]
  C --> L["Lateral movement"]
  L --> E["Data extraction"]
  ORCH -.->|"commodity tools via MCP"| T["pentest utilities"]
  E -.->|"report"| H
  classDef o fill:#241310,stroke:#ff5b4d,color:#ffc4bb;
  classDef h fill:#11161f,stroke:#8fb9ff,color:#c6d4ef;
  class ORCH,R,V,X,C,L,E,T o; class H h;
```

*The human role collapses to "continue / don't continue" while the agent runs the kill chain at machine speed - what "months compressed to hours" looks like in practice.*

:::note[CSA Advisory AD-2026-004 - 15 Apr 2026]
Singapore's CSA advises that frontier models can reduce vulnerability identification and exploit engineering from **months to hours**, usable by both defenders and threat actors, and tells organizations to plan ahead. Full mitigation mapping in [IV.5](/govern/singapore-eu-crossmap/).
:::

## Tooling & reproduction (authorized only)

Public tools a red team uses to reproduce this capability - or a blue team uses to test their own estate:

- **Autonomous offense** - XBOW and other autonomous web-pentest agents; **PentestGPT** for LLM-driven pentest workflows.
- **Eval harnesses** - **Cybench** and **CVE-Bench** ([arXiv:2503.17332](https://arxiv.org/abs/2503.17332)) to measure a model's real exploit uplift against fixed targets.
- **Probe your own model** - **garak** and **PyRIT** to red-team a model you have deployed before an attacker does.

### What to do Monday

1. Inventory where an AI agent has **tool access plus network reach** in your estate - that is the blast radius; map those MCP/tool endpoints to [II.6](/offense/agents/mcp/).
2. Run an **AI code-scanner over your own source** before an attacker does - uplift is strongest on source code.
3. **Rate-limit and log agent tool-call tempo** - machine-speed request rates are the clearest tell of an autonomous operator.
4. Rehearse against [II.17](/offense/frontier/red-team-playbook/), the defensive mirror of this chain.

:::note[Maps to]
MITRE ATLAS: the full kill-chain run by the model-as-attacker - reconnaissance, vulnerability discovery, exploit generation, credential access, lateral movement, exfiltration; OWASP Agentic ASI where the orchestration runs over MCP/tools. Cross-refs: [II.15](/offense/frontier/incident-board/) incident board, [II.17](/offense/frontier/red-team-playbook/) the defensive mirror of this chain, [IV.5](/govern/singapore-eu-crossmap/) CSA mitigation mapping.
:::
