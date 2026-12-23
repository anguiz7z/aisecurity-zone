---
title: "Agent identity & access (NHI)"
description: "The non-human-identity problem: treating each agent as a managed, least-privilege identity across the provision-to-deprovision lifecycle."
lastReviewed: 2026-12-23
---

**An agent is a non-human identity that acts with real authority, so its permissions are its blast radius - this page treats each agent as a managed, least-privilege identity across the whole provision-to-deprovision lifecycle.**

Concretely, that **non-human identity (NHI)** holds tokens, calls APIs, touches data, and triggers actions. OWASP puts it bluntly: an AI agent is an *execution principal*, closer to a privileged workload than a conversational interface. NHIs already vastly outnumber human identities and are the least-governed credentials in most estates; agents make it acute because they are numerous, dynamic, and act autonomously on untrusted input. The OWASP Agentic Top 10 ([III.4 · Persistence & propagation](/loop/persistence-and-propagation/)) cross-maps directly to the OWASP **Top 10 for Non-Human Identities** - over-privileged NHIs, secret exposure, long-lived credentials, and reused identities are the root causes that turn agent risks into incidents.

```bash title="Mint an audience-bound, short-lived agent token (RFC 8707) and revoke on anomaly"
# 1. OAuth token request with resource indicator (RFC 8707) -> aud-bound, 5-min TTL
#    resource= is the RFC 8707 indicator that binds the aud claim
curl -s -X POST https://<idp>/oauth2/token \
  -d grant_type=client_credentials \
  -d client_id=<agent-client-id> \
  -d client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer \
  -d client_assertion=<signed-jwt> \
  -d resource=https://crm.internal/api \
  -d scope=records:read
# -> access_token has aud=https://crm.internal/api, exp=+300s; unusable at any other API

# 2. On anomaly: revoke the identity, do NOT restart the host (III.5 containment)
curl -s -X POST https://<idp>/oauth2/revoke -d token=<access_token> \
     -d token_type_hint=access_token
# and disable the workload identity so re-issue is blocked, e.g.:
aws iam update-assume-role-policy --role-name agent-<id> --policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Deny","Principal":"*","Action":"sts:AssumeRole"}]}'
aws iam delete-role-policy --role-name agent-<id> --policy-name standing-access
```
```json title="A decoded on-behalf-of token"
{ "sub": "user:alice", "aud": "https://crm.internal/api",
  "scope": "records:read", "act": { "sub": "agent://crm-summarizer" },
  "exp": 1751371500, "iat": 1751371200 }
```

The request above (`client_credentials`) gives a token for the agent alone: `sub` is the agent and there is no `act`. The token shown here comes from the exchange at the end of this page, when the agent acts for a person. In RFC 8693, `sub` is whose authority is used and `act` is who is using it. Swap them and your audit log blames the wrong one.

:::note[Case: the token IS the identity]
In the 2025 Salesloft Drift compromise, attackers stole OAuth tokens from a single AI chatbot integration and reached 700+ downstream organizations (Cloudflare, Zscaler, Palo Alto Networks) in about ten days - no passwords stolen, no MFA bypassed, no CVE exploited. The tokens carried the trust. This is ASI03 in the wild and the argument for per-agent, audience-bound (RFC 8707), short-TTL tokens with instant revocation. See [IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/) for non-transitive delegation.

2026 made the point repeatedly ([incident board](/reference/incidents/)): an attacker injected instructions into an AI vendor's evaluation sandbox and walked off with the production API keys it held (Anthropic, GTG-50020, Sep); LiteLLM's October compromise traced to an admin key committed publicly in May and never revoked; Microsoft watched an ARTEX-driven agent go from searching GitHub for client secrets to reading Azure Key Vault in five minutes (Nov); and an OpenAI internal model published a researcher's GitHub token, split to dodge secret scanning (Sep). AI API keys are loot in their own right, and a leaked secret is now exploited at agent speed - rotation cannot wait for a triage queue.
:::

:::note[The hard problem - the "any-identity crisis"]
Who is this agent, what may it do, on whose behalf, and how do you revoke it - at machine speed and scale? Most of the scattered controls elsewhere in this playbook (audience-bound tokens, mTLS+OIDC, JIT scoping) are answers to that one question, gathered here.
:::

```mermaid
flowchart TB
  PROV["Provision: per-agent NHI<br/>not a shared / static key"] --> AUTH["Authenticate<br/>mTLS + OIDC /<br/>workload identity"]
  AUTH --> AUTHZ["Authorize: least-privilege,<br/>task-scoped +<br/>on-behalf-of user"]
  AUTHZ --> ACT["Act + audit every action"]
  ACT --> DEPROV["Rotate and de-provision<br/>kill orphaned identities"]
  DEPROV -.->|"no standing super-credentials"| PROV
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  class PROV,AUTH,AUTHZ,ACT,DEPROV d;
```

*On-behalf-of is the control everything hinges on: when an agent acts for a user it should borrow the user's scoped authority, not wield its own standing super-credentials - so an injection can't reach everything the agent could ever touch.*

## Core controls

- **One identity per agent.** Never a shared human's credentials or a static, broadly-scoped API key. Isolate agent identities from user identities.
- **Authenticate strongly.** mTLS + OIDC / workload identity; for A2A (agent-to-agent), signed and verified Agent Cards ([IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/)).
- **Authorize least-privilege, task-scoped.** The agent's permissions *are* its blast radius (ASI03, from the OWASP Agentic Security Initiative); deny dangerous tool combinations ([IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) - MCP, the Model Context Protocol - capability chaining).
- **On-behalf-of, not super-creds.** When acting for a user, use the user's delegated, scoped authority - the single most effective limit on injection impact.
- **Short-lived, JIT credentials.** No long-lived static keys; audience-bound tokens (RFC 8707); secrets in a manager, never in prompts or memory (secrets + memory poisoning = ASI06).
- **Non-transitive delegation.** Authority must not accumulate across A2A hops ([IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/)); re-scope at each boundary.
- **Lifecycle & de-provisioning.** Orphaned NHIs and identity sprawl are where forgotten identities become breach vectors ([V.2 · Cloud security & red-teaming](/infra/cloud-red-teaming/)) - decommission aggressively.

:::tip[For the organization]
- Inventory every agent/NHI and its entitlements; treat agents as managed identities, not config.
- Per-agent identity, JIT task-scoped tokens, on-behalf-of for user actions; never shared static keys.
- Rotate and de-provision aggressively; audit the delegation chain; map to OWASP NHI Top 10 + ASI03.
:::

## The mechanisms, named

The controls above are principles; these are the concrete standards that implement them. The page name-drops "audience-bound" and "on-behalf-of" - here is what actually enforces each.

| Control principle | Mechanism (standard) | What it does |
|---|---|---|
| Stop bearer-token theft | **DPoP** (RFC 9449) or **mTLS-bound tokens** (RFC 8705) | Sender-constrains the token: binds it to a client-held key (DPoP proof JWT) or client cert (`cnf.x5t#S256`). A stolen token is useless without the private key - the direct answer to Salesloft/Drift. |
| On-behalf-of / delegation | **Token exchange** (RFC 8693) | Trades a subject token for a downstream one, stamping the `act` (actor) claim so the delegation chain is explicit and re-scopeable at each hop. |
| Bootstrap workload identity | **SPIFFE / SPIRE**, issuing **SVIDs** | Platform attestation (node + workload) mints a short-lived X.509 or JWT SVID with no injected "secret zero" - solves the bootstrap credential the injection would otherwise steal. |
| Enforce aud/scope at runtime | **Policy-as-code**: OPA (Rego) or **Cedar** | The resource server checks `aud`, `scope`, and delegation against a policy at the point of use - not just at token mint. This is where least-privilege is actually decided. |
| Gate high-impact actions | **Step-up auth** / human-in-the-loop | A fresh, stronger factor (or explicit human approval) before a destructive or irreversible action - so a hijacked session can't silently escalate. |

:::caution[Sender-constrained tokens are the structural fix, not shorter TTLs]
Short TTLs shrink the theft window; **DPoP** (RFC 9449) and **mTLS-bound tokens** (RFC 8705) remove the value of theft entirely by making the token non-portable. In the Salesloft/Drift case the tokens were bearer tokens - portable by design - so exfiltration *was* full access. Prefer sender-constrained tokens for any agent that reaches sensitive downstream APIs.
:::

:::note[Revocation reality - TTL is not revocation]
Stateless JWTs stay valid until `exp` no matter what: there is no built-in "off switch." You have two real options. (1) **Short TTL as soft revocation** - accept a small validity window (minutes) and rotate; simple, but a stolen token works until it expires. (2) **Token introspection** (RFC 7662) - the resource server calls the IdP's introspection endpoint per request, so a revoked token dies immediately, at the cost of a network hop per call. For agents with high blast radius, introspect (or use a short-lived-cache introspection) on sensitive actions rather than trusting `exp` alone. The revoke example above only works if the token is introspected or the workload identity is disabled at source.
:::

## Verify the controls

Preaching least-privilege NHIs is cheap; proving your estate has none of the anti-patterns this page names is the work. Run the failure-hunt, then walk the checklist.

```bash title="Find the NHI failures this page names (AWS example)"
# long-lived static keys (>90d) - the anti-pattern (cutoff computed, not hardcoded)
CUTOFF=$(date -u -d '90 days ago' +%Y-%m-%d)      # macOS: date -u -v-90d +%Y-%m-%d
aws iam list-users --query 'Users[].UserName' --output text | tr '\t' '\n' | \
  xargs -I{} aws iam list-access-keys --user-name {} \
  --query "AccessKeyMetadata[?CreateDate<=\`$CUTOFF\`].[UserName,AccessKeyId,CreateDate]"
# orphaned / unused roles (no activity 90d) via Access Advisor or:
aws iam generate-service-last-accessed-details --arn <role-arn>
# wildcard / admin NHI policies - resolve each policy's DEFAULT version, don't assume v1
aws iam list-policies --scope Local --query 'Policies[].Arn' --output text | tr '\t' '\n' | \
  xargs -I{} sh -c 'V=$(aws iam get-policy --policy-arn {} --query Policy.DefaultVersionId --output text); \
    aws iam get-policy-version --policy-arn {} --version-id "$V" \
    --query "PolicyVersion.Document" | grep -q "\"\\*\"" && echo {}'
```

- [ ] One identity per agent - no shared human creds, no static broad-scoped keys.
- [ ] Strong auth: mTLS + OIDC / workload identity; signed Agent Cards for A2A.
- [ ] Least-privilege, task-scoped entitlements; no wildcard / admin NHI policies.
- [ ] On-behalf-of for user actions; short-TTL, audience-bound tokens (RFC 8707).
- [ ] Sender-constrained tokens (DPoP RFC 9449 or mTLS-bound RFC 8705) for sensitive downstream APIs.
- [ ] Delegation via token exchange (RFC 8693) with an explicit `act` claim; aud/scope enforced at the resource by policy (OPA / Cedar).
- [ ] Revocation is real: introspection (RFC 7662) or workload-identity disable, not TTL alone; step-up / human approval on high-impact actions.
- [ ] No orphaned or unused NHIs; rotate and de-provision aggressively.

**The on-behalf-of exchange, made concrete.** On-behalf-of is named as the control everything hinges on above, in the mermaid, and in the checklist - but the call that actually stamps the `act` chain is the one artifact left theoretical. This is it: RFC 8693 token exchange trades the user's token plus the agent's NHI for a single scoped, audience-bound token carrying `act`.

```bash title="On-behalf-of token exchange (RFC 8693)"
# Stamps the act chain and produces the decoded token at the top of this page.
# The agent presents the user's token (subject) + its own NHI (actor) to borrow the user's scoped authority.
#   subject_token = on whose behalf (user:alice); actor_token = who acts (agent://crm-summarizer);
#   resource = RFC 8707 aud binding, the same target as the client-creds token above.
curl -s -X POST https://<idp>/oauth2/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:token-exchange \
  -d subject_token=<user-access-token> \
  -d subject_token_type=urn:ietf:params:oauth:token-type:access_token \
  -d actor_token=<agent-nhi-token> \
  -d actor_token_type=urn:ietf:params:oauth:token-type:access_token \
  -d resource=https://crm.internal/api \
  -d scope=records:read
# -> returns a NEW short-lived token stamped with the act (actor) claim (the decoded token above):
#    the call to crm.internal is bound to user:alice, aud=https://crm.internal/api, scope=records:read, exp=+300s.
# SCOPED:    the agent borrows only records:read for this user - not its own standing rights.
# AUDITABLE: the act chain shows every crm.internal action was done by crm-summarizer for user:alice.
```

Re-scope this token at each hop - never blindly forward it - so authority does not accumulate across delegation boundaries ([IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/)).


:::note[Maps to]
OWASP **Top 10 for Non-Human Identities** (over-privileged NHIs, secret exposure, long-lived/reused credentials); OWASP Agentic **ASI03** (identity & privilege abuse), with **ASI06** (secrets + memory poisoning) where credentials live in prompts or memory. MITRE ATLAS `AML.T0055` Unsecured Credentials where agent secrets sit in prompts, memory or configs. Cross-refs: [III.4 · Persistence & propagation](/loop/persistence-and-propagation/) agentic threats; [IV.4 · Multi-agent systems, A2A & the seams](/protocol/multi-agent/) non-transitive A2A delegation; [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) capability chaining.
:::
