---
title: "The Agent Development Lifecycle (Agent DLC)"
description: "Agents need their own lifecycle - evaluation-first, not code-first. Nine build stages, what to secure at each, and how to harden agentic systems with MCP."
lastReviewed: 2026-12-23
---

**An agent tested twice on identical data can behave differently each run, so the SDLC's "deploy once staging passes" breaks - agentic systems need an evaluation-first lifecycle of their own.**

:::note[What's different about agents]
- IBM and Anthropic call this the **ADLC (Agent Development Lifecycle)** - standard DevSecOps, extended for agents. The shift is deterministic → probabilistic, static → adaptive, and **code-first → evaluation-first**: ship only with evidence of *behavior*, not just a green build.
- Four stages have **no analog** in the model lifecycle ([VI.2 · The five boundaries](/method/five-boundaries/)) or the SDLC ([VII.1 · The secure AI SDLC](/program/build-lifecycle/)): tool and MCP integration, memory and context, deploy-time identity (NHI), and runtime guardrails with human-in-the-loop.
- Google's rule for the runtime: **deterministic controls MUST gate any critical or irreversible action** - reasoning-based defenses are inadequate on their own.
- No standards body publishes a canonical numbered agent lifecycle. The nine stages here are a synthesis over the IBM/Anthropic ADLC, Google's SAIF-for-agents, OWASP Agentic guidance, and the vendor agent guides.
:::

## Why agents need their own lifecycle

The SDLC in [VII.1 · The secure AI SDLC](/program/build-lifecycle/) secures the software around a model. An agent is more than software: it perceives context, reasons over goals and constraints, keeps memory, and acts through tools in a continuous loop ([I.2 · Shaping a model](/model/shaping-a-model/)). That changes the build. IBM's *Guide to Architecting Secure Enterprise AI Agents with MCP* (verified by Anthropic, October 2025) names three shifts that break the old cycle:

- **Deterministic → probabilistic.** Traditional software follows predictable paths; agents make dynamic decisions that vary even on identical inputs.
- **Static → adaptive.** Applications have fixed functionality; agents adapt behavior from interactions and feedback.
- **Code-first → evaluation-first.** A perfect implementation can still behave badly, and messy prompts can work great. Success depends on measuring behavior and outcomes, not on inspecting code.

That is why the ADLC adds two inner loops the SDLC has no need for: an **experimentation loop** between Build and Test (agent evaluation and benchmarking drive build-time improvement) and a **runtime optimization loop** after Deploy (inference-time tuning of quality and cost). IBM organizes the ADLC into six DevSecOps phases; the nine stages below elaborate them into the security work a builder does at each step.

```mermaid
flowchart TB
  P1["Plan<br/>use case, KPIs, acceptable agency"] --> P2["Code and Build<br/>prompts, memory, tools and MCP, sandbox"]
  P2 --> P3["Test, Optimize, Release<br/>evals, red-team, certify"]
  P3 --> P4["Deploy<br/>identity, gateway, kill-switch"]
  P4 --> P5["Monitor<br/>drift, agent threats, feedback"]
  P5 --> P6["Operate<br/>governed catalog, decommission"]
  P3 -.->|"experimentation loop"| P2
  P5 -.->|"runtime optimization loop"| P4
  P6 -.->|"lessons"| P1
  classDef p fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef l fill:#1a160f,stroke:#e4a23f,color:#f0d9ad;
  class P1,P2,P3,P5,P6 p;
  class P4 l;
```

*IBM's six ADLC phases with the two signature inner loops. Each phase ships a deliverable behind a gate - use-case charter (leadership approval), design (design review), test (quality and risk thresholds), deploy (change-advisory approval), monitor (operational readiness), review (compliance review closed).*

## The Agent Development Lifecycle (Agent DLC)

No standards body publishes a canonical numbered Agent DLC - this nine-stage sequence is a synthesis. The four stages marked *agent-specific* (tool and MCP, memory, deploy-time identity/NHI, and runtime guardrails) have no analog in the model lifecycle of [VI.2 · The five boundaries](/method/five-boundaries/). Risk IDs use OWASP's agent taxonomy: **T1-T17** from *Agentic AI - Threats and Mitigations*, and **ASI01-ASI10** from the *Top 10 for Agentic Applications*.

:::tip[Explore it interactively]
Click through the nine stages below - each shows what to watch for, what to secure, and the threats it answers (the full text is in the table beneath). The four ◆ stages are agent-specific, with no analog in the model lifecycle.
:::

<script type="application/json" id="adlc-explorer-data">
[
{"n":1,"short":"Design","title":"Design and scoping","tags":["ADLC: Plan","Anthropic + Google"],"cross":false,"one":"Pick the least-agentic pattern that works, bound the autonomy, and name a human controller before any code.","look":["Over-broad task or unbounded autonomy","No well-defined human controller","Ambiguous tool budget","No threat model"],"secure":["Use an agent only when you cannot hardcode a fixed path (Anthropic)","Explicit stopping conditions and max iterations","Assign a human controller and limit powers (Google P1/P2)","Autonomy earned through ongoing evaluation (AWS)"],"threats":[["Tool Misuse","T2 · ASI02"],["Agent Goal Hijack","T6 · ASI01"]]},
{"n":2,"short":"Tools","title":"Tool and MCP integration","tags":["agent-specific","Anthropic + MCP spec"],"cross":true,"crossLabel":"agent-specific","one":"Consolidate to fewer high-signal tools, authorize outside the agent, and treat all tool output as untrusted.","look":["Tool Misuse (T2/ASI02)","Agentic Supply Chain (ASI04)","Unexpected Code Execution (ASI05)","Tool or RAG output trusted as input"],"secure":["Fewer, namespaced tools (Anthropic)","Deterministic infra-level authz external to the agent (AWS/Google)","Vet and pin MCP servers; sandbox tool execution","Remote MCP to OAuth 2.1; local STDIO creds from env"],"threats":[["Tool Misuse","T2 · ASI02"],["Agentic Supply Chain","ASI04"],["Unexpected Code Execution","ASI05"]]},
{"n":3,"short":"Memory","title":"Memory and context","tags":["agent-specific","Google + OWASP"],"cross":true,"crossLabel":"agent-specific","one":"Isolate memory per user and per context, validate before persisting, and keep a rollback to a trusted state.","look":["Memory Poisoning (T1/ASI06)","Cross-user or cross-context contamination","Cascading Hallucination (T5)"],"secure":["Strict memory isolation - users, contexts, and the RAG vector store (per-tenant, query-time ACL)","Validate and sanitize content before persisting","Provenance tracking and rollback to a trusted state (IBM)"],"threats":[["Memory Poisoning","T1 · ASI06"],["Cascading Hallucination","T5"]]},
{"n":4,"short":"Build","title":"Build and orchestration","tags":["ADLC: Build","Anthropic + OpenAI"],"cross":false,"one":"Keep the architecture as simple as the task allows and authenticate every inter-agent message.","look":["Insecure Inter-Agent Communication (T12/ASI07)","Rogue Agents (T13/ASI10)","Identity Spoofing (T9)","Privilege Compromise (T3/ASI03)"],"secure":["Single agent first; add multi-agent only when needed (OpenAI)","Authenticate and authorize every inter-agent message","Enforce a max permission ceiling; block escalation (Google P2)","Structure each agent as Model + Tools + Instructions (OpenAI)"],"threats":[["Rogue Agents","T13 · ASI10"],["Privilege Compromise","T3 · ASI03"]]},
{"n":5,"short":"Evaluate","title":"Evaluation and red-team","tags":["ADLC: Test","Anthropic + AWS"],"cross":false,"one":"Red-team the whole agent loop and earn every autonomy increase with measured evals.","look":["Misaligned or Deceptive Behaviors (T7)","No adversarial test for injection, tool, or memory paths","Autonomy expanded without evidence"],"secure":["Red-team against OWASP T1-T17 / ASI01-ASI10","Extensive sandboxed testing before granting autonomy (Anthropic)","Gate autonomy increases on measured evals (AWS)","Instrument a verify-the-work step (Anthropic Agent SDK)"],"threats":[["Misaligned / Deceptive Behavior","T7"]]},
{"n":6,"short":"Deploy","title":"Deploy: identity, least privilege, sandbox","tags":["agent-specific: NHI","Google + Anthropic + MS"],"cross":true,"crossLabel":"agent-specific","one":"Give each agent a unique verifiable identity, least privilege, and two isolation boundaries.","look":["Agents sharing human identities or broad standing perms","Embedded secrets","No workload sandbox"],"secure":["Unique verifiable NHI per agent, least-privilege at the infra level (Google P1 / AWS IAM)","Access just-in-time, scoped, revoked on completion","Two isolation boundaries - filesystem and network (Anthropic sandboxing)","Zero Trust across the lifecycle (Microsoft)"],"threats":[["Identity / Privilege Abuse","T3 · ASI03"]]},
{"n":7,"short":"Runtime","title":"Runtime: guardrails and HITL","tags":["agent-specific","Google + OpenAI + Anthropic"],"cross":true,"crossLabel":"agent-specific","one":"Deterministic controls MUST gate any irreversible action - reasoning defenses are not enough on their own.","look":["Rogue Actions - injection reaching real tools","Overwhelming HITL (T10)","Human-Agent Trust Exploitation (T15/ASI09)","Resource Overload / denial-of-wallet (T4)"],"secure":["Google hybrid defense-in-depth: L1 deterministic policy + L2 reasoning","Deterministic controls gate critical or irreversible actions","Layered guardrails + HITL on high-risk actions (OpenAI)","PreToolUse hook every-call enforcement (Anthropic SDK); rate-limit"],"threats":[["Rogue Actions","ASI01"],["Overwhelming HITL","T10"],["Denial-of-Wallet","T4"]]},
{"n":8,"short":"Observe","title":"Observability and detection","tags":["ADLC: Monitor","Google + OWASP"],"cross":false,"one":"Log the whole architecture, characterize every action, and surface reasoning so a human can step in.","look":["Repudiation and Untraceability (T8)","Opaque planning and actions (Google P3)","Cascading Agent Failures (ASI08)"],"secure":["Log across the architecture including every tool and API call","Characterize each action read-only vs state-changing (Google)","Surface reasoning and planned actions in real time (Anthropic)","AAA for agents; never log tokens or secrets"],"threats":[["Repudiation and Untraceability","T8"],["Cascading Agent Failures","ASI08"]]},
{"n":9,"short":"Retire","title":"Decommission and offboarding","tags":["ADLC: Operate","IBM/Anthropic + NIST"],"cross":false,"one":"De-provision the identity, revoke every token, and sanitize memory and state on retirement.","look":["Orphaned non-human identities and standing credentials","Residual memory and tool access","No token revocation on shutdown"],"secure":["De-provision the identity and revoke all tokens on retirement","Delete or archive memory and state per retention policy","Retain audit logs for forensics; keep a kill-switch (IBM ADLC)","Bridge to NIST GV-1.7 / MG-2.4"],"threats":[["Orphaned NHIs left live","GV-1.7"],["Standing credentials not revoked","T3 · ASI03"]]}
]
</script>
<div class="lifecycle-explorer" data-src="adlc-explorer-data" data-label="Agent DLC stages" data-loops="↻ Two inner loops: Build ↔ Test (experimentation) · Deploy ↔ Monitor (runtime optimization)"></div>

| Stage | What to look for | What to secure | Source |
| --- | --- | --- | --- |
| **1. Design and scoping** | Over-broad task or unbounded autonomy; no well-defined human controller; an ambiguous tool budget inviting Tool Misuse (**T2 / ASI02**) and Agent Goal Hijack (**T6 / ASI01**); no threat model | Pick the least-agentic pattern that works - Anthropic reserve agents for open-ended problems where you can't hardcode a fixed path, and "maintain simplicity in your agent's design"; add explicit **stopping conditions and max iterations**; assign a well-defined human controller and limit agent powers (Google SAIF-for-agents P1 and P2); treat autonomy as **earned through ongoing evaluation** (AWS). Threat-model → [VI.3](/method/threat-modeling/) | **Anthropic** Building Effective Agents; **Google** SAIF-for-agents P1/P2; **AWS**; **OWASP Agentic** |
| **2. Tool and MCP integration** *(agent-specific)* | Tool Misuse (**T2 / ASI02**); Agentic Supply Chain (**ASI04**); Unexpected Code Execution (**T11 / ASI05**); thin one-tool-per-endpoint wrappers with no namespacing; tool and RAG output treated as trusted input | Consolidate into fewer high-signal tools and **namespace** them (Anthropic); disclose destructive or open-world tools via MCP annotations; enforce **deterministic, infrastructure-level authorization external to the agent** (AWS P3 deterministic external controls; Google P2); vet and pin MCP servers; sandbox tool execution; treat all tool output as untrusted. Remote MCP → OAuth 2.1; local STDIO → credentials from the environment → [IV.2](/protocol/mcp/) | **Anthropic** (writing tools) + MCP spec; **Google** SAIF-for-agents; **AWS**; **OWASP Agentic** |
| **3. Memory and context** *(agent-specific)* | Memory Poisoning (**T1 / ASI06**) - malicious data stored as a "fact"; cross-user or cross-context contamination; Cascading Hallucination (**T5**) | Enforce **strict memory isolation** between users and between contexts, and extend it to the RAG vector store - per-tenant isolation and query-time ACL enforcement (Google); validate and sanitize content before persisting; give users transparency and control over stored memory (Google); track provenance and enable **rollback to a trusted state** (IBM runtime memory-layer protection) | **Google** SAIF-for-agents; **OWASP Agentic** T1 / ASI06; **IBM** agentic runtime |
| **4. Build and orchestration** | Insecure Inter-Agent Communication (**T12 / ASI07**); Rogue Agents in a multi-agent system (**T13 / ASI10**); Identity Spoofing (**T9**); Privilege Compromise and self-escalation (**T3 / ASI03**) | Keep the architecture as simple as the task allows (Anthropic; OpenAI: get a single agent working before manager or decentralized multi-agent patterns); authenticate and authorize **every** inter-agent message; enforce a maximum permission ceiling and block privilege escalation (Google P2); structure each agent as Model + Tools + Instructions (OpenAI) | **Anthropic** Building Effective Agents; **OpenAI** practical guide; **Google** SAIF-for-agents; **OWASP Agentic** |
| **5. Evaluation and red-team** | Misaligned and Deceptive Behaviors (**T7**); no adversarial test for injection, jailbreak, or the specific tool and memory paths; autonomy expanded with no evidence | Red-team against OWASP **T1-T17 / ASI01-ASI10**; do "extensive testing in sandboxed environments" before granting autonomy (Anthropic); gate every autonomy increase on measured evals (AWS earned autonomy); instrument a **verify-the-work** step - rules-based checks are the most reliable feedback, then visual, then LLM-as-judge (Anthropic Agent SDK) | **Anthropic** (Building Effective Agents + Agent SDK); **AWS**; **OWASP Agentic** |
| **6. Deploy: identity, least privilege, sandbox** *(agent-specific: NHI)* | Agents sharing human identities or holding persistent broad permissions; embedded secrets; no workload sandbox | Provision a **unique, verifiable non-human identity** per agent with least-privilege authorization at the infrastructure level (Google P1 distinct identities; AWS IAM); grant access **just-in-time, scoped, and revoked on completion**; enforce the **two isolation boundaries** - filesystem and network - via OS primitives (bubblewrap on Linux, Seatbelt on macOS) with egress through an allowlisting proxy (Anthropic sandboxing); apply Zero Trust across the lifecycle - verify explicitly, least privilege, assume breach (Microsoft) → NHI lifecycle in [IV.6](/protocol/agent-identity/) | **Anthropic** sandboxing; **Google** SAIF-for-agents P1; **Microsoft** Zero Trust; **AWS** IAM |
| **7. Runtime: guardrails and HITL** *(agent-specific)* | Rogue Actions - injection reaching real tools (Google's primary runtime risk); Overwhelming HITL (**T10**); Human-Agent Trust Exploitation (**T15 / ASI09**); Resource Overload and denial-of-wallet (**T4**); reliance on model self-restraint alone | Google **hybrid defense-in-depth**: Layer 1 deterministic runtime policy enforcement (allow / block / require-confirmation) plus Layer 2 reasoning-based defenses - and deterministic controls **MUST** gate critical or irreversible actions because reasoning defenses are "inadequate, on their own." Layer guardrails (OpenAI: relevance and safety classifiers, PII filter, moderation, tool-risk, rules-based checks, output validation) and require HITL on high-risk actions. In the Anthropic Agent SDK, put every-call checks in a **PreToolUse hook** (a hook denial holds even in the most permissive mode). Rate-limit tool calls | **Google** SAIF-for-agents; **OpenAI** practical guide; **Anthropic** Agent SDK; **OWASP Agentic** T4/T10/T15 |
| **8. Observability and detection** | Repudiation and Untraceability (**T8**); opaque planning and actions (Google P3); Cascading Agent Failures (**ASI08**) | Log across the whole architecture including **every** tool and API call; characterize each action as read-only vs state-changing (Google); surface reasoning and planned actions in real time so a human can intervene at any point (Anthropic); adapt AAA - authentication, authorization, audit - for agents; preserve audit integrity via MCP token-audience separation; **never log tokens or secrets** → [VII.3](/program/detection-and-ir/) | **Google** SAIF-for-agents P3; **Anthropic** framework; **OWASP Agentic** T8 / ASI08; **MCP** spec |
| **9. Decommission and offboarding** | Orphaned non-human identities and standing credentials; residual memory and tool access; no token revocation on shutdown | De-provision the agent identity and revoke all credentials and tokens on retirement; securely delete or archive memory and state per retention policy; retain audit logs for forensics before teardown; keep a **kill-switch** to disable the agent under emergencies. Bridge to NIST **GV-1.7** safe decommissioning and **MG-2.4** kill switch → [VIII.3](/govern/nist-ai-rmf/) | **IBM/Anthropic** ADLC (Operate); **NIST AI RMF** |

**Stage 7 in code - the PreToolUse deny hook.** Deterministic controls MUST gate irreversible actions; this is that gate. Route *every* tool call through a `PreToolUse` hook, classify it, and **fail closed**: deny on a matched irreversible or outbound pattern, *ask* a human on anything the static rules cannot fully resolve (a piped or substituted shell command, any MCP tool), and deny on any error - a crashing hook must never let a call through. The script cannot guarantee that last part alone: by default Claude Code [lets the call proceed](https://code.claude.com/docs/en/hooks) when a hook times out, fails to start or has a wrong path, so the config below sets `"onFailure": "block"` (Claude Code 2.1.295 or later). Test it by making `raise SystemExit(1)` the script's first line for a moment and confirming that every call is refused. Renaming the script proves nothing: Python exits with code 2 when the file is missing, and Claude Code blocks on code 2 with or without this setting. A hook decision holds even in bypass-permissions mode, so it is the one control an injected instruction cannot reason its way past. Two things it is **not**: it is not an allowlist you can trust to be complete (a denylist of shell patterns is porous - that is why unresolved commands go to *ask*, not *allow*), and it is not the containment boundary. OS-level sandboxing ([III.5 · Consent & containment](/loop/consent-and-containment/)) is what actually holds; the hook is the deterministic backstop in front of it.

```json title="settings.json - route EVERY tool through the hook (strict JSON: no comments)"
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "*",
        "hooks": [
          {
            "type": "command",
            "command": "python3",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/deny_irreversible.py"],
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

```python title=".claude/hooks/deny_irreversible.py - fail CLOSED, sees every tool"
import json, os, re, sys

def decide(decision, reason):
    print(json.dumps({"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": decision,          # "deny" | "ask" | "allow"
        "permissionDecisionReason": reason}}))
    sys.exit(0)

try:
    e     = json.load(sys.stdin)
    tool  = e.get("tool_name", "")
    inp   = e.get("tool_input", {}) or {}
    root  = os.path.realpath(os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd()))

    def inside_workspace(p):
        # realpath resolves .. and symlinks, so "/workspace/../etc/passwd" is caught
        # instead of passing a naive startswith("/workspace/") check. commonpath is
        # the containment test; it raises on a cross-drive path, which we deny.
        rp = os.path.realpath(os.path.expanduser(p))
        try:
            return os.path.commonpath([rp, root]) == root
        except ValueError:
            return False

    # 1. Writes/edits must stay inside the workspace, and out of .claude/ - an agent
    #    that can edit this hook or its settings has no hook.
    if tool in ("Write", "Edit", "NotebookEdit"):
        path = inp.get("file_path") or inp.get("notebook_path") or ""
        if not path or not inside_workspace(path):
            decide("deny", f"{tool} outside the workspace is irreversible")
        # Relative to the project: a worktree session itself lives in .claude/worktrees/.
        parts = os.path.relpath(os.path.realpath(os.path.expanduser(path)), root).lower().split(os.sep)
        if ".claude" in parts:
            decide("deny", f"{tool} may not change the hooks or settings")
        sys.exit(0)

    # 2. Network egress: allowlist destinations, never denylist them.
    if tool == "WebFetch":
        host = re.sub(r"^https?://([^/]+).*$", r"\1", inp.get("url", "")).lower()
        allowed = {"code.claude.com", "raw.githubusercontent.com"}   # tighten per engagement
        if host not in allowed:
            decide("ask", f"WebFetch to '{host or 'unknown host'}' is not on the allowlist")
        sys.exit(0)

    # 3. Shell: block irreversible/outbound patterns, then ASK on anything with
    #    metacharacters the static rules cannot reason about (never silently allow).
    if tool == "Bash":
        cmd = inp.get("command", "")
        hard = [
            r"\brm\b.*\s(-[a-zA-Z]*[rR]|--recursive)",                 # any recursive delete
            r"\bfind\b.*\s-delete\b", r"\bshred\b", r"\bmkfs", r"\bdd\b.*\bof=/dev/",
            r"\bgit\b.*\bpush\b.*\s(--force|-[a-zA-Z]*f\b|\+\S)",      # history rewrite
            # curl writes. Flags are case-sensitive: -d sends data, -f only means "fail".
            r"\bcurl\b.*\s(-[a-zA-Z]*X\s*|--request[\s=]+)['\"]?(?i:POST|PUT|PATCH|DELETE)\b",
            r"\bcurl\b.*\s(-[a-zA-Z]*[dFT]|--data|--form|--json|--upload-file)",
            r"(?i)/(payments?|charges?|refunds?|transfers?|payouts?)\b",  # money endpoints
        ]
        for pat in hard:
            if re.search(pat, cmd, re.S):
                decide("deny", f"shell command matches an irreversible/outbound rule: {pat}")
        if re.search(r"[|;&`\n]|\$\(|<\(|>>?", cmd) or ".claude" in cmd.lower():
            decide("ask", "shell command chains/redirects or touches .claude; needs review")
        sys.exit(0)

    # 4. Any MCP tool acts through a server this host does not control -> ask.
    if tool.startswith("mcp__"):
        decide("ask", f"MCP tool '{tool}' can act outside this host")

    # 5. Known read-only tools pass. Anything this script has never heard of -> ask.
    if tool not in ("Read", "Glob", "Grep"):
        decide("ask", f"no rule for tool '{tool}'")
    sys.exit(0)

except Exception as ex:
    # An exception must DENY, not fall through.
    decide("deny", f"deny-hook error, failing closed: {ex}")
```


## Securing agentic systems with MCP across the lifecycle

The Model Context Protocol is how most agents reach tools, so it earns its own pass through the lifecycle. This is the *when*; [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) is the deep dive on each control. Requirements below use RFC 2119 force (MUST / SHOULD) where the MCP specification does.

| MCP phase | The move | Deep dive |
| --- | --- | --- |
| **Build and author the server** | Least-privilege tools; validate every input against strict schemas; enforce access controls; rate-limit invocations; sanitize outputs; put no secrets or hidden instructions in tool descriptions (treat tool-authored text as data); clients MUST treat tool annotations as untrusted unless the server is trusted; the server MUST NOT pass a client token upstream; form-mode elicitation MUST NOT request passwords, keys, tokens, or payment credentials (those need URL mode) | [IV.2](/protocol/mcp/) |
| **Curate tools and supply chain** | Pin and allowlist servers; hash tool descriptions and re-verify on change to catch a silent **rug-pull**; guard against **tool poisoning** (Invariant Labs, Apr 2025) and name-collision or shadowing; minimize the number of concurrently trusted servers - an academic study measured a **78.3% attack success rate** with five servers connected and one compromised (arXiv 2601.17549, Maloyan and Namiot - a research result, not a vendor figure) | [IV.2](/protocol/mcp/) |
| **Deploy: gateway, OAuth, transport** | Front servers with a gateway policy-enforcement point (authn, authz, allowlist, rate-limit, audit log); as an OAuth 2.1 resource server the MCP server MUST **validate token audience (RFC 8707)** and reject tokens not issued for it, and MUST NOT accept passthrough tokens; clients MUST implement **PKCE S256**, send the `resource` parameter, and consume **RFC 9728** protected-resource metadata; prefer **Streamable HTTP** (the older HTTP+SSE transport was deprecated 2025-03-26); per-client consent plus an exact `redirect_uri` match defeats the confused deputy; block link-local ranges (including 169.254.169.254) against SSRF | [IV.2](/protocol/mcp/) |
| **Runtime: trust boundaries** | Keep a human able to deny any tool call and show tool inputs before the call; watch the three sampling-abuse vectors - Resource Theft, Conversation Hijacking, Covert Tool Invocation (Unit 42, Dec 2025) - on any server still speaking a pre-2026-07-28 revision (the current spec deprecates Sampling, Roots and Logging); for URL-mode elicitation the client MUST show the full URL and MUST NOT auto-open or pre-fetch it; bind session IDs (state handles in the stateless 2026-07-28 revision) to the user and never use them for authorization; enforce denial-of-wallet rate limits; never log Authorization headers | [IV.2](/protocol/mcp/) |

[IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) also carries the current MCP CVE roll-up and the enterprise **MCP Gateway** pattern - link, don't restate.

## Agent security: four risks, four controls

IBM frames the agent-specific threat as four business-level risks, each answered by one added control area. These sit *across* the lifecycle, not at a single stage - they are the security spine of the ADLC.

| Business risk | Added control (IBM Security Solution Framework) |
| --- | --- |
| **Uncontrolled access and privilege escalation** - agents self-escalate to bypass approval and tracking | **Agent identity and access**: unique credentials per agent, just-in-time access, context-aware controls, continuous audit trails → [IV.6](/protocol/agent-identity/) |
| **Data leakage and prompt exploitation** - sensitive data shared via malicious prompts or nondeterministic responses | **Agent and data protection**: gateway patterns (MCP gateways) that filter prompts for injection, monitor information flow, and isolate and harden deployments → [II.5](/context/guardrails/) |
| **Autonomous attack amplification** - malicious agents outpace human defenders and compress attack timelines | **Autonomous agent defense**: proactive threat hunting, AI-assisted selection of protections, and rapid containment → [VII.3](/program/detection-and-ir/) |
| **Agentic drift and noncompliance** - agents adapt away from policy undetected | **Agent security risk and compliance**: fold agent risk into enterprise decisions across the ADLC; continuously monitor for configuration drift and access-pattern anomalies → [VIII.3](/govern/nist-ai-rmf/) |

Expand third-party risk to the agentic supply chain: **SBOMs** for tools, prompts, and agent code; artifact signing and verification before deployment from trusted registries only; dependency scanning with pinned versions; scoped tool permissions and approvals; and continuous audits for fairness, transparency, and security.

:::note[Back to the five boundaries]
Every stage lands on one of [VI.2 · The five boundaries](/method/five-boundaries/)'s five boundaries: tool and MCP integration and runtime guardrails are **Tools and actions**; memory and context is **Memory and context**; deploy-identity and decommission are **External assets and identities**. The model lifecycle ([VI.2 · The five boundaries](/method/five-boundaries/)), the threat-model decomposition ([VI.3 · Threat modeling for AI systems](/method/threat-modeling/)), the SDLC ([VII.1 · The secure AI SDLC](/program/build-lifecycle/)), and this Agent DLC are four views of one system - so any stage walks straight into SAIF/CoSAI ([VIII.2 · Google SAIF](/govern/saif/)), the NIST AI RMF ([VIII.3 · NIST AI RMF](/govern/nist-ai-rmf/)), or MITRE ATLAS.
:::

## Maps to

**OWASP** Agentic AI - Threats and Mitigations (T1-T17) and Top 10 for Agentic Applications (ASI01-ASI10) [^owasp] · **Google** SAIF-for-agents (3 principles, 2-layer hybrid defense) ([VIII.2 · Google SAIF](/govern/saif/)) · **IBM/Anthropic** ADLC (six phases, gates, MCP server lifecycle) · **MITRE ATLAS** (`AML.T0053` AI Agent Tool Invocation, `AML.T0080` AI Agent Context Poisoning, `AML.T0011.002` User Execution: Poisoned AI Agent Tool, `AML.T0086` Exfiltration via AI Agent Tool Invocation) · **NIST AI RMF** decommission and kill-switch gates ([VIII.3 · NIST AI RMF](/govern/nist-ai-rmf/)).

[^owasp]: The Top 10's formal title is *OWASP Top 10 for Agentic Applications for 2026* (released December 2025), whose risk IDs are ASI01-ASI10; the T-numbered IDs come from the earlier *Agentic AI - Threats and Mitigations* guide (Feb 2025), later extended with [T16 Insecure Inter-Agent Protocol Abuse and T17 Supply Chain Compromise](https://genai.owasp.org/agentic-applications-2026/asi04-agentic-supply-chain-vulnerabilities/).
