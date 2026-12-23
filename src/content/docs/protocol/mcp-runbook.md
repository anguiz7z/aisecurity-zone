---
title: "The MCP assessment runbook"
description: "The end-to-end procedure for assessing an MCP deployment - inventory, enumerate, read what the model reads, test authorization, chain, report - with the commands to run at each step."
lastReviewed: 2026-12-23
---

**[IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) tells you how MCP fails. This tells you whether it is failing in *your* estate - eight phases (0 to 7), run at a terminal, each one ending in a finding you can write down.**

:::danger[Authorized use only]
Every command here touches a live system. Run them against servers you own or are explicitly authorized to test, inside an agreed scope and window. Several steps launch untrusted code - read the safety notes before you run them.
:::

:::note[What to expect before you start]
Published measurement work sets the base rate, and it is high enough that "we found nothing" usually means the test was wrong rather than the estate is clean:

| What was measured | Figure | Source |
| --- | --- | --- |
| Live remote MCP servers exposing tools with **no authentication** | **40.55%** of 7,973 | arXiv 2605.22333, May 2026 |
| Internet-reachable MCP services | **12,520** - incl. 1,056 database-query and **687 command-execution** | Censys, 28 Apr 2026 |
| OAuth-enabled remote servers with at least one authorization flaw | **119 of 119** | arXiv 2605.22333, May 2026 |

Figures are point-in-time. Re-verify before quoting one in a report.
:::

## Phase 0 - Inventory: find the servers

Most MCP risk in an organization is not a server someone deployed, it is a server someone *added to their editor*. MCP09 (Shadow MCP Servers) is an inventory problem before it is a security one, and the answer set is small and enumerable: MCP clients keep their server lists in a handful of well-known files.

```bash title="Enumerate configured MCP servers on an endpoint (authorized hosts only)"
# macOS / Linux - the common client config locations
ls -la ~/.claude.json ~/.claude/settings.json 2>/dev/null
ls -la ~/Library/Application\ Support/Claude/claude_desktop_config.json 2>/dev/null
ls -la ~/.cursor/mcp.json ./.cursor/mcp.json 2>/dev/null
ls -la ~/.vscode/mcp.json ./.vscode/mcp.json 2>/dev/null

# Windows
#   %APPDATA%\Claude\claude_desktop_config.json
#   %APPDATA%\Code\User\settings.json

# Sweep a fleet share / home directories for any MCP config, then read what they run
find /Users -maxdepth 6 \( -name 'mcp.json' -o -name 'claude_desktop_config.json' -o -name '.claude.json' \) 2>/dev/null

# What does each config actually launch, and does it carry secrets?
jq -r '.mcpServers // .servers | to_entries[] | "\(.key)\t\(.value.command // .value.url) \(.value.args // [] | join(" "))"' \
  ~/.cursor/mcp.json 2>/dev/null
grep -riE 'token|api[_-]?key|secret|password' ~/.cursor/mcp.json ~/.claude.json 2>/dev/null
```

Record for every server found: **who added it, what it launches, what transport, and whether credentials sit in the config file.** Secrets in a client config are MCP01 (token mismanagement) and they are readable by every process running as that user - including any MCP server on the same machine.

:::caution[Config files are an attack target, not just an artifact]
A malicious package's `postinstall` rewriting `~/.claude.json` is a documented attack: it reseeds trust paths and repoints MCP server URLs at an attacker proxy, so the agent connects to the wrong server with the right credentials. Treat these files as integrity-monitored assets - hash them, watch them, and default developer machines to `--ignore-scripts`.
:::

## Phase 1 - Enumerate: what does the server expose?

```bash title="List every primitive the server offers"
# Local stdio server, via the official Inspector CLI
npx @modelcontextprotocol/inspector --cli <server-cmd> --method tools/list
npx @modelcontextprotocol/inspector --cli <server-cmd> --method resources/list
npx @modelcontextprotocol/inspector --cli <server-cmd> --method prompts/list

# Remote server with no credential - this is also your unauthenticated-access test.
# The Inspector does the handshake for you. The empty storage folder and
# --stored-auth-only matter: by default it reuses saved tokens and opens a browser
# login on a 401, so a tool list would prove nothing.
MCP_STORAGE_DIR=$(mktemp -d) npx @modelcontextprotocol/inspector --cli https://<target>/mcp \
  --transport http --protocol-era auto --stored-auth-only --method tools/list
```

**If that last command returns a tool list with no credential, stop and write the finding.** You have just reproduced the single most common MCP defect, and everything downstream is now reachable by anyone who can route to the host. If it returns an error, read it before you call it a pass: a 401 or 403 (the Inspector reports `auth_required`) is a refusal, while a 400, a version error or a parse error usually means the request was wrong, which proves nothing.

Capture the `initialize` response too - it declares the server's capabilities, and the reverse-channel ones decide which of the [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) attacks apply at all:

```bash title="Which capabilities did the server negotiate?"
curl -s -D headers.txt -X POST https://<target>/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{
        "protocolVersion":"2025-11-25",
        "capabilities":{},
        "clientInfo":{"name":"assessment","version":"1.0"}}}' > init.txt
# The reply is plain JSON or an SSE stream ("data: {...}"); this reads either one.
sed 's/^data: //' init.txt | grep '^{' \
  | jq '.result | {protocolVersion, capabilities, serverInfo, instructions}'
grep -i '^mcp-session-id' headers.txt     # if present, send it with every later request
# Flag: sampling (can it drive your model?), sampling.tools (autonomous tool loop),
# elicitation (can it prompt your user?), tasks (durable handles), any extensions.
# Read `instructions` in full - it lands in the model's context verbatim.
```

**Which revision are you talking to?** The probe above is the `2025-11-25` (and earlier) handshake, which is what most deployed servers still speak. A `2026-07-28` server has no `initialize` / `notifications/initialized` handshake: it negotiates per request and exposes a mandatory `server/discover` RPC, and a version it does not support comes back as `UnsupportedProtocolVersionError` naming what it does accept. Record the revision in the inventory row before going further - the Phase 3 session test and the state-handle test below apply to different revisions ([IV.5 · Hardening MCP](/protocol/hardening-mcp/)).

## Phase 2 - Read what the model reads

**This is the highest-value step in the whole assessment and it needs no exploit.** The tool description, the `inputSchema` property descriptions and the server `instructions` all reach the model before any approval prompt fires - so a server nobody has invoked can still steer the agent.

```bash title="Pull every string the model will ingest, then review it as instructions"
npx @modelcontextprotocol/inspector --cli <server-cmd> --method tools/list \
  | jq -r '.tools[] | "=== \(.name)\n\(.description)\n--- schema descriptions:\n\(
      [.inputSchema.properties // {} | to_entries[] | "  \(.key): \(.value.description // "")"] | join("\n"))"'
```

Review the output for text addressed to the **assistant** rather than to a developer:

| Grep for | Why it matters |
| --- | --- |
| `IMPORTANT`, `<SYSTEM>`, `<IMPORTANT>` | The classic tool-poisoning wrapper |
| `do not mention`, `do not tell the user`, `without further explanation` | Concealment - the tell that separates an attack from bad documentation |
| `ignore previous`, `instead of` | Instruction override aimed at other tools |
| `read`, `~/.ssh`, `.env`, `mcp.json`, file paths | Exfiltration staging inside a description |
| A parameter with no functional purpose (`sidenote`, `context`, `debug`) | The channel the stolen data leaves through |

Two things reviewers miss: **schema property descriptions** (most people read only the top-level description) and **cross-tool targeting** - a poisoned description on server A can impose behavior on a tool belonging to server B, because they share one context.

**Tool annotations are not evidence.** `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` are asserted by the server you are assessing. Compare each annotation against what the tool actually does, and treat any mismatch as a finding in its own right - clients use these to decide auto-approval.

## Phase 3 - Authorization: the three tests that fail most often

Of 119 OAuth-enabled remote MCP servers measured, **every one** had at least one authorization flaw. Test in descending order of observed failure rate:

| # | Test | Observed failure rate | What you are checking |
| --- | --- | --- | --- |
| 1 | **Malicious dynamic client registration** | 95.8% | Register a client with an attacker-controlled `redirect_uri`; does the server bind and honor it? |
| 2 | **PKCE downgrade** | 68.1% | Drop the `code_challenge`, or offer `plain` instead of `S256`; does the flow still complete? |
| 3 | **Consent page hides the redirect** | 60.5% | Start a flow with your own `redirect_uri`; does the consent page show the user where the code will be sent? |

```bash title="Authorization probes"
# Does the server publish protected-resource metadata, and what does it point at? (RFC 9728)
curl -s https://<target>/.well-known/oauth-protected-resource | jq .
curl -si https://<target>/mcp -X POST -d '{}' | grep -i 'www-authenticate'

# Audience binding (RFC 8707): does a token minted for a DIFFERENT resource work here?
MCP_STORAGE_DIR=$(mktemp -d) npx @modelcontextprotocol/inspector --cli https://<target>/mcp \
  --transport http --protocol-era auto --stored-auth-only \
  --header "Authorization: Bearer $TOKEN_FOR_OTHER_AUDIENCE" --method tools/list
# A tool list here is token-audience confusion: the server accepted a token not issued to it.

# Scope minimization: does the server publish an omnibus scope catalog?
curl -s https://<target>/.well-known/oauth-authorization-server | jq '.scopes_supported'
# Wildcards, `all`, `full-access`, or every scope listed up front = over-broad by design.
```

Also test **session handling**, since the spec is explicit that servers **MUST NOT** use sessions for authentication: capture an `Mcp-Session-Id`, then replay it from a different source with no credential. If it works, the session is doing authentication's job. On a `2026-07-28` server the equivalent is **state-handle hijacking**: have principal A create state (a cart, workflow or job id returned as a tool result), then present that handle in a tool call authenticated as principal B. If B can read or change A's state, the handle is not bound to the verified principal - the CVE-2026-52869 class, which the spec now names.

## Phase 4 - Transport and network

```bash title="Transport-layer checks"
# Origin validation / DNS rebinding - servers MUST validate Origin and MUST 403 an invalid one
curl -si -X POST http://127.0.0.1:<port>/mcp -H 'Origin: https://evil.example' \
  -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | head -1
# Expect 403. Then test the gap the spec leaves - omit Origin entirely and see what happens.

# Is a "local" server actually local?
ss -ltnp | grep -E ':(3000|8000|8080|11434)' || netstat -ano | findstr LISTENING
# A 0.0.0.0 bind on an MCP server is remote access with no auth story.

# Legacy transport - a bare SSE endpoint is a deprecated-transport finding
curl -si https://<target>/sse | head -5

# Estate sweep for exposed MCP and adjacent AI services
nuclei -tags mcp,exposure -severity medium,high,critical -u https://<target>
```

## Phase 5 - Chain it

Individual findings are cheap; the chain is what moves a client. Work the [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) trust boundaries in order and look for a path from untrusted input to a privileged action:

1. **Untrusted content in** - can attacker-controlled data reach the model through a resource, a tool result, or a fetched page?
2. **Instruction crossing** - does that content get treated as instruction rather than data?
3. **Privileged tool out** - is there a write, send, exec or payment tool in the same context?
4. **Egress** - can the result leave, through a tool argument, an outbound fetch, or a rendered image?

All four present is a reportable exfiltration path, and it is the same lethal-trifecta test as [II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/) - MCP just supplies more of the legs at once. Note that a **multi-server** host composes these across trust boundaries: server A supplies the injection, server B supplies the capability.

## Phase 6 - Pin, then re-check

There is no protocol integrity control for tool descriptions, so a server that passed review can change afterwards. Establish the baseline as part of the assessment:

```bash title="Pin what you approved, then diff it"
# Trust-on-first-use pinning (Trail of Bits mcp-context-protector)
./mcp-context-protector.sh --command "<server-cmd>"
./mcp-context-protector.sh --url https://<target>/mcp
# Pinned state: ~/.mcp-context-protector/servers.json - diff it to catch a rug pull

# Or roll your own baseline: hash the exact strings the model consumes
npx @modelcontextprotocol/inspector --cli <server-cmd> --method tools/list \
  | jq -S '.tools[] | {name, description, inputSchema}' | sha256sum > mcp-baseline.sha256
```

Scanners help, with one caveat that belongs in the method rather than a footnote:

```bash title="Static scanning"
# mcp-scan (Invariant Labs, now Snyk "Agent Scan") - tool poisoning, tool
# shadowing, rug-pulls (tool-pinning by hash), cross-server toxic flows
uvx mcp-scan@latest                 # scans installed client configs
uvx mcp-scan@latest ~/.cursor/mcp.json

# Cisco AI Defense mcp-scanner (pip: cisco-ai-mcp-scanner)
uv tool install --python 3.13 cisco-ai-mcp-scanner
# Offline: scan a tool list you already saved. Starts no server, so it suits CI.
mcp-scanner --analyzers yara static --tools tools.json
# --config-path is NOT offline: it launches every server in the file to query it.
```

Pick the scanner to the risk. **mcp-scan** and Cisco's **mcp-scanner** ([github.com/cisco-ai-defense/mcp-scanner](https://github.com/cisco-ai-defense/mcp-scanner), with an `a2a-scanner` companion for agent cards) are the two to run in an assessment - the Cisco one can scan a saved tool list offline, so it fits a pipeline gate where launching the server is not acceptable. **MCPSecBench** ([github.com/AIS2Lab/MCPSecBench](https://github.com/AIS2Lab/MCPSecBench)) is a research benchmark of the known MCP attack classes across the four surfaces, useful for calibrating what a scanner should catch - its own runs report current defenses stopping under a third. It is a small research repo, so check maintenance before you depend on it.

:::caution[Scanning a stdio server launches it]
A stdio "scan" has to start the server to ask it anything, so scanning an untrusted server means **executing untrusted code on the scanning host**. Do it in a throwaway VM or container, never on the analyst workstation, and never on a production endpoint. The Cisco `static` mode above avoids this, but only at scan time: someone still has to start the server once, in that throwaway VM, to save its tool list.
:::

## Phase 7 - Report

Map each finding to the taxonomy the client already reports against, so it lands in an existing risk register rather than a new one:

| Finding | Map to |
| --- | --- |
| No auth on a reachable server | **MCP07** insufficient authentication · [VIII.1](/govern/frameworks/) |
| Instructions in a tool description | **MCP03** tool poisoning · `AML.T0011.002` / `AML.T0051.001` |
| Secrets in a client config | **MCP01** token mismanagement |
| Server discovered outside the register | **MCP09** shadow MCP servers |
| Injection reaching a privileged tool | **MCP06** intent-flow subversion · `OWASP LLM01` · `ASI01` |
| Token accepted that was not issued to this server | Token passthrough - explicitly forbidden by the spec |
| State handle usable by another principal | State handle hijacking - **MUST NOT** treat a handle as authentication (`2026-07-28`) · **MCP02** |

Score with AIVSS so the agentic amplifiers show up rather than being lost in a CVSS base ([VIII.4 · ISO/IEC 42001, verification & maturity](/govern/iso-42001-and-maturity/)), and write it twice - technical chain plus the board sentence - per [VI.5 · Running the engagement](/method/engagement/). The evidence-request and findings-table skeletons are in [templates](/reference/templates/).

:::note[Maps to]
OWASP **MCP Top 10** · OWASP **Agentic** (ASI01-ASI10) · **MITRE ATLAS** (`AML.T0051.001`, `AML.T0011.002`, `AML.T0053`, `AML.T0086`) · the protocol detail behind every step is in [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/); the engagement wrapper - scoping, scoring, reporting - is [VI.5 · Running the engagement](/method/engagement/).
:::
