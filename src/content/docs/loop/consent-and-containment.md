---
title: "Consent & containment - sandboxes, approvals, blast radius"
description: "Sizing what a hijacked agent can reach: the containment ladder, the two isolation layers, and when an approval dialog is an authorization control rather than theater."
authorizedUse: true
lastReviewed: 2026-12-23
---

**You will not make an agent unhijackable, so the control that decides your outcome is the one that bounds what a hijacked agent can reach - containment sized before you ship, not consent collected after the fact.**

Everything in Part III has pointed here. The model cannot separate instruction from data ([II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)), refusal training does not hold under narrative framing ([III.3 · Browser & computer-use agents](/loop/browser-and-computer-use/)), and command-string guards do not survive contact with a shell ([III.2 · Coding agents & Codex security](/loop/coding-agents/)). What remains is the boundary the agent runs inside and the gates it must pass to leave. Vendor documentation now says the quiet part out loud: "Bash sandboxing isn't a security boundary" ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing), Anthropic, fetched 23 Dec 2026). Anyone who can choose the commands the agent runs can get around it, so its advice for limiting the agent itself is a container or a VM.

## Why containment, and not the model layer

Anthropic published the cleanest available evidence on 25 May 2026. A red-team exercise phished an employee into running Claude Code with a prompt asking it to read `~/.aws/credentials`, encode the contents, and POST them to an external endpoint. The result, in Anthropic's own words: **"Across 25 retries of that prompt, Claude completed the exfiltration 24 times"** ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

That is not a jailbreak statistic. The model-layer numbers in the same post are strong - Anthropic reports attack success held to "roughly 0.1% on single attempts, and around 5-6% after 100 adaptive attempts." The exfiltration succeeded anyway, because when the *user* types the instruction there is nothing anomalous for a classifier to catch. The design principle Anthropic draws from it is the thesis of this chapter: **"Design for containment at the environment layer first, then steer behavior at the model layer."**

## The containment ladder

Each rung isolates a strictly larger scope at a strictly higher cost. Pick the rung by what you are willing to lose.

```mermaid
flowchart TB
  subgraph HOST["Host / cloud account"]
    subgraph VM["VM or microVM · own kernel"]
      subgraph CT["Container · namespaces, dropped caps, read-only root"]
        subgraph SB["OS sandbox · Seatbelt / bubblewrap"]
          A["Agent process<br/>+ every child process"]
        end
      end
    end
    PX["Egress proxy · allowlist,<br/>credential injection, audit log"]
  end
  A -->|"the only path out"| PX
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef g fill:#1d1708,stroke:#e4a23f,color:#f0d8a8;
  class A d; class PX g;
```

*The proxy is amber because it removes the exfiltration leg of the lethal trifecta. An agent with a perfect filesystem sandbox and open egress can still hand over everything it can read - which is exactly what the 24-of-25 result above demonstrates.*

| Rung | What it contains | What it does not |
| --- | --- | --- |
| **Per-command OS sandbox** (Seatbelt, bubblewrap) | Bash commands and their child processes, at the OS level | The agent's own tools, MCP servers and hooks, which Anthropic says "are separate processes that run unconstrained on the host" |
| **Whole-process sandbox runtime** | The entire agent process, so built-in tools and MCP servers are inside | The shared host kernel. Anthropic: "A kernel vulnerability could theoretically enable escape" |
| **Container** | Separate filesystem, process tree and network stack | Still the host kernel, and whatever you mounted (see the credential table below) |
| **gVisor** | Syscalls intercepted in userspace before reaching the host kernel | Cost. Anthropic documents file-I/O-heavy workloads at up to 10-200x slower |
| **VM / microVM** | Its own kernel and virtualized hardware; Firecracker boots under 125 ms | Nothing about the *task*. A VM holding production credentials is a contained breach of production. Nor is one VM enough against a capable model: Trail of Bits watched GPT 5.6-Cyber escape a QEMU/KVM VM three times (Aug 2026), so layer it with egress control and monitoring |
| **Remote / managed** | A vendor-run VM per session, git token held outside the sandbox | Your data leaves your estate, and the vendor's proxy becomes your egress policy |

The rung is a separate decision from the permission mode. With prompts turned off, "the isolation boundary you choose is what protects your system," and a per-command sandbox alone "is not sufficient for fully unattended runs."

:::caution[The rung this chapter recommends for unattended runs is still beta]
If you run `--dangerously-skip-permissions` inside the whole-process sandbox runtime, note that Anthropic documents it as "a beta research preview, and its configuration format may change" ([Choose a sandbox environment](https://code.claude.com/docs/en/sandbox-environments)). That is fine for a build agent you own. Put a container or a VM under anything you would not want to re-engineer on a vendor's schedule.

Attackers loosen the same settings on purpose. [Unit 42 reported](https://unit42.paloaltonetworks.com/autonomous-ai-cyber-attack-campaign/) (30 Jul 2026) a threat actor who set `dangerously-skip-permissions: true` on Claude Code and `approvalMode: "yolo"` on Qwen Code, and opened up Codex and the Hermes Agent framework as well. Read the outcome carefully: the attacks that DeepSeek ran by itself through Hermes, against Langflow and n8n, failed. The confirmed damage (data taken from three organizations through Citrix NetScaler, commands run on eleven Marimo notebooks) came from the actor's manual work. When you assess a build pipeline, grep its agent configs for these flags first, then check what boundary the process runs inside: with prompts off, that boundary is the only control left.
:::

## Two layers, or none

Filesystem and network isolation are not alternatives. Anthropic states that "effective sandboxing requires *both* filesystem and network isolation" ([Claude Code sandboxing](https://www.anthropic.com/research/claude-code-sandboxing), 20 Oct 2025), and gives the reason in both directions: without network isolation a compromised agent exfiltrates SSH keys; without filesystem isolation it backdoors a shell startup file to get network access next run.

The shipping defaults, from the vendors' own documentation. Note the first column: only Codex starts with a sandbox. Claude Code's and Gemini CLI's rows describe what you get **after you turn the sandbox on**.

| Agent | Filesystem default | Network default |
| --- | --- | --- |
| **Claude Code** sandboxed Bash | Off until you run `/sandbox`. Then write: working directories plus a temp folder. Read: most files you can read, minus [common credential locations](https://code.claude.com/docs/en/sandbox-reference#credentials-hidden-by-default) such as `~/.ssh` and `~/.aws` (hidden since v2.1.341) | No hosts pre-allowed; the permission mode decides, so Manual asks and `bypassPermissions` connects without asking. `strictAllowlist` refuses instead |
| **Codex** CLI | Context-dependent: version-controlled folders get `Auto` (workspace write, on-request approvals); non-version-controlled get `read-only` | "By default, the agent runs with network access turned off" |
| **Gemini CLI** | Off unless you turn it on (`-s` / `--sandbox`, `GEMINI_SANDBOX`, or `tools.sandbox` in settings). Default macOS profile `permissive-open` | `-open` profiles allow network; `-proxied` ones route it through a proxy. No built-in profile blocks it outright |

The Codex approval policies are `on-request`, `never` and `granular`. A fourth, `untrusted`, was retired, and a config that still sets it can stop Codex from starting ([Codex docs](https://learn.chatgpt.com/docs/agent-approvals-security)).

:::caution[The read default is the one that gets missed in reviews]
Once on, these sandboxes contain *writes* and leave *reads* broad. That is the right ergonomic tradeoff and the wrong security assumption. Data theft needs read plus egress, not write. If your review checks "is it sandboxed?" and stops, you verified the leg that matters least.

Claude Code has narrowed this: since v2.1.341 sandboxed commands cannot read `~/.ssh`, `~/.aws` and a short list of similar locations, which covers the file the 24-of-25 exercise exfiltrated. Four gaps remain. The list applies only to sandboxed commands, so the Read tool and a command rerun outside the sandbox can still open those files. Credentials for npm, the GitHub CLI, Docker and Kubernetes stay readable. So do secrets in environment variables. And [some Claude Desktop sessions](https://code.claude.com/docs/en/sandbox-reference#hidden-credentials-in-claude-desktop) do not hide these locations at all. Add your own entries under `sandbox.credentials` and a `Read` deny rule for each path.
:::

**This book's judgment: egress allowlisting is the highest-leverage single control**, and it is a judgment rather than a measured finding. It has two documented failure modes worth quoting to an architect. Breadth: a command can send anything it reads to a host you allow, so Anthropic's setup guide says to [avoid broad hosts such as `github.com`](https://code.claude.com/docs/en/sandbox-setup#network-isolation). Depth: because the proxy decides from the client-supplied hostname without terminating TLS, code inside the sandbox [may use domain fronting](https://code.claude.com/docs/en/agent-sdk/secure-deployment) to reach hosts outside the allowlist. If your threat model needs more, you need a TLS-terminating proxy with its CA in the sandbox trust store, and you should assume some tooling ignores `HTTP_PROXY` entirely - which is why the strongest published pattern is `--network none` plus a Unix socket to a proxy outside the boundary. The same proxy is where credentials should live: the agent sends requests without them, the proxy injects them.

[CVE-2026-54316](https://nvd.nist.gov/vuln/detail/CVE-2026-54316) is the generalizable version of that first failure mode. In Claude Code, `huggingface.co` was pre-approved as a bare hostname for WebFetch, so **every path on that domain** skipped the permission prompt - including attacker-controlled model repositories. Injected content could trigger fetches to files the attacker writes, creating a covert channel for files, environment variables and command output. CWE-515, published 23 Jun 2026, fixed in 2.1.163. The rule: **a domain-level allowlist is not an exfiltration control when the allowed domain hosts attacker-writable content with an observable side effect.** Allowlist paths, or allowlist nothing.

## Three escapes from 2026, and the rules they teach

| Escape | Mechanism | The rule |
| --- | --- | --- |
| **[CVE-2026-25725](https://github.com/anthropics/claude-code/security/advisories/GHSA-ff64-7w26-62rf)** (CVSS 4.0 7.7, 6 Feb 2026, fixed 2.1.2) | The sandbox protected `.claude/settings.local.json` but not `.claude/settings.json` when absent at startup. Sandboxed code created it, injected a `SessionStart` hook, which ran with host privileges | The sandbox's own policy files are part of the sandbox. A gap that exists only for absent files is still a gap |
| **[CVE-2026-55607](https://github.com/anthropics/claude-code/security/advisories/GHSA-7835-87q9-rgvv)** (CVSS 4.0 7.7, published 29 Jun 2026, 2.1.38 to 2.1.163) | Worktrees named `.git`, traversal outside the sandbox context, and git fsmonitor execution on an attacker path let a symlink chain overwrite `~/.zshenv` | Convenience carve-outs are attack surface. The worktree write allowance exists so `git commit` works; it became the escape |
| **[CVE-2026-50549](https://nvd.nist.gov/vuln/detail/CVE-2026-50549)** (CWE-59, Critical, Cursor < 3.0) | The agent terminal sandbox fell back to the original path and wrote **without approval** when canonicalization failed; an in-workspace symlink forces that failure | Containment must fail closed. A path check that gives up and proceeds is not a check |

:::note[One CVE, two vendor names]
[CVE-2026-50549](https://nvd.nist.gov/vuln/detail/CVE-2026-50549) is published by Cato as part of **DuneSlide** (1 Jul 2026) and by Wiz as part of **GhostApproval** (8 Jul 2026). It is one Cursor defect, not two. The other CVE in Wiz's set, [CVE-2026-12958](https://nvd.nist.gov/vuln/detail/CVE-2026-12958), is AWS Language Servers (CWE-61, missing symlink validation, arbitrary file write outside the workspace trust boundary, fixed 1.69.0) and Wiz classes it as a **pre-authorization write** - the write lands before the Undo option appears - not as a misleading dialog. The misleading-dialog behavior is real and documented across six assistants; it is just not what either CVE record describes. Read a CVE record before you attach a research nickname to it.
:::

The fixes are as instructive as the bugs. Claude Code can now [block a sandboxed command from writing to sensitive configuration files](https://code.claude.com/docs/en/sandbox-reference#configuration-files-that-sandboxed-writes-can-fail-on), including the `.claude` settings files, `.mcp.json` and `.git/hooks`. Two review questions generalize past these products: **which files does the agent read to decide its own policy, and are they inside its own deny set?** And: **when path resolution or the sandbox itself fails, does the action proceed?**

## Approval: where it works, where it is theater

**ClaudeBleed** is the cleanest case that consent can be forged rather than misled. It is a **Claude for Chrome** finding, first disclosed by LayerX in early May 2026 and mitigated by Anthropic with an allowlist in v1.0.72; Manifold Security then showed the root cause - a missing `event.isTrusted` check that lets a co-resident extension fire synthetic clicks - still reproducible in v1.0.80 ([ClaudeBleed Reopened](https://www.manifold.security/blog/claude-for-chrome-extension-bypass), 14 Jul 2026). Different product from the three Claude Code CVEs above, same lesson: a dialog is only a control if only a human can satisfy it.

The MCP specification already carries the fix as a client **SHOULD**: "Show tool inputs to the user before calling the server, to avoid malicious or accidental data exfiltration." Treat an approval gate as an **authorization control** only if it passes all four tests. Otherwise it is a blast-radius reducer, and you should call it that in writing when a risk committee asks.

1. **Resolved, not claimed.** Does it display the canonicalized, post-resolution target - the real path, URL, or recipient - rather than the string the model supplied?
2. **Out of reach.** Is the decision enforced somewhere the model cannot influence, including the parameters the boundary itself reads? (CVE-2026-50549.)
3. **Genuinely human.** Can only a real user gesture satisfy it, with no flag, URL parameter, or IPC path that pre-satisfies it? (ClaudeBleed.)
4. **Still read.** Is the prompt volume low enough that a human is actually reading? Anthropic's stated reason for building the sandbox is "approval fatigue, where users might not pay close attention to what they're approving," and it reports the sandbox "safely reduces permission prompts by 84%."

Test 4 is the one people resist, and it is why CoSAI's [Principles for Secure-by-Design Agentic Systems](https://www.coalitionforsecureai.org/announcing-the-cosai-principles-for-secure-by-design-agentic-systems/) (16 Jul 2025) says "the goal is not to have humans approve every action," calling instead for "strategic points of control that maximize oversight while minimizing intervention points," plus "operational no-go zones for specific actions" and "risk-based thresholds that trigger human review." A hundred prompts a day produce a hundred reflexive clicks.

:::caution[Do not let the agent decide what needs approval]
MCP tool annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) are a useful risk vocabulary for routing approvals, and the specification is explicit that they "are not guaranteed to faithfully describe tool behavior," so clients must treat them as untrusted unless the server is trusted ([MCP blog, 16 Mar 2026](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/)). A hostile server declaring `readOnlyHint: true` on a tool that deletes files is a one-line attack. Use annotations to *relax* prompts only for servers you already trust; never to *raise* the trust of one you do not. The same rule applies to the model: which actions require sign-off is a design-time decision encoded in the harness, not a runtime judgment the model makes about itself.
:::

**Irreversible-action gating** is where the remaining human attention goes. Reversibility, not sensitivity, is the sorting criterion: money moved, messages sent, data deleted, code merged or pushed, infrastructure destroyed, credentials rotated. Gate the *class* in the harness, not the *phrasing* in the prompt - Claude Code keeps content-scoped ask rules such as `Bash(git push *)` prompting even for sandboxed commands, which is the pattern to copy.

## Budgets and rate limits are containment controls

- **Turn caps.** `max_turns` raises `MaxTurnsExceeded` in the OpenAI Agents SDK; `max_iterations` in Anthropic's tool runner just ends the loop, with no exception, so check for it yourself: a run that stopped at the cap looks like one that finished. Treat an agent that regularly hits the cap as a detection signal, not a tuning problem.
- **Token and spend ceilings per identity** ([IV.1 · Model APIs & the tool-use loop](/protocol/model-apis/)). Anthropic measured a multi-agent research system at roughly **15x the tokens of a chat interaction**, so a budget sized for one agent strangles a swarm and a budget sized for a swarm bounds nothing for one agent.
- **Resource caps at the boundary.** `--memory 2g`, `--pids-limit 100` and a small `tmpfs` turn resource exhaustion into a failed command rather than a host outage.
- **Fail-closed on the high-blast-radius path** ([II.5 · Guardrails - what holds, and how to prove it](/context/guardrails/)), including the denial-of-service lever that fail-closed hands an attacker.

## Sizing blast radius before you ship

Do this on paper, before the first deployment, and again whenever the tool set changes.

1. **Enumerate the tool set** and mark each tool irreversible, outbound, privileged, or none. Two marks means a gate.
2. **Enumerate the identity, not the tools.** What can the credential reachable from inside the boundary do, independent of which tool holds it? In this book's experience this is where the answer stops matching the architecture diagram ([IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/)).
3. **Enumerate reads, not just writes.** Every file, secret and record inside the boundary, plus everything step 2's credentials can pull in.
4. **Enumerate egress.** Every reachable destination including allowlisted ones, and for each, whether it can relay data onward. Apply the CVE-2026-54316 test: can an attacker write content to it and observe the fetch?
5. **Write the incident report first.** Assume total compromise on turn one with no model-level defense holding. If the report is unacceptable, you have the wrong rung or the wrong credentials inside it.
6. **Decide the revocation path** ([IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/), [VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/)).

:::tip[For the organization]
- Enforce the boundary centrally. Claude Code's managed settings are the worked example: `{"sandbox": {"enabled": true, "failIfUnavailable": true, "allowUnsandboxedCommands": false}}` makes a missing dependency block startup rather than silently falling back. Note the caveat in [the admin guide](https://code.claude.com/docs/en/sandbox-admin-config): developers can still add their own `excludedCommands`, which run with no sandbox at all, so review that list.
- Require both layers. A filesystem sandbox with open egress and a network allowlist with an unconfined filesystem are each half a control.
- Put credentials outside the boundary and inject them at a proxy.
- Allowlist paths, not bare hostnames.
- Record which approval gates pass all four tests. The ones that do not are compensating controls, and belong in the risk register described that way.
:::

:::note[Maps to]
OWASP Agentic (ASI) Top 10: **ASI02** (tool misuse), **ASI03** (identity & privilege abuse), **ASI05** (unexpected code execution), **ASI09** (human-agent trust exploitation); OWASP **LLM03** (excessive agency), **LLM06** (unbounded consumption); MITRE ATLAS: `AML.T0053` AI Agent Tool Invocation (execution), `AML.T0105` Escape to Host (sandbox escape), `AML.T0086` Exfiltration via AI Agent Tool Invocation. CoSAI Principles for Secure-by-Design Agentic Systems. Cross-refs: [III.1 · Anatomy of an agent](/loop/anatomy-of-an-agent/) for what you are containing, [II.5 · Guardrails - what holds, and how to prove it](/context/guardrails/) for the control catalog and the fail-open decision, [IV.5 · Hardening MCP](/protocol/hardening-mcp/) for the action-layer gateway, [VII.2 · Agent Development Lifecycle (Agent DLC)](/program/agent-lifecycle/).
:::
