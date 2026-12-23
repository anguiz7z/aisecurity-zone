---
title: "Shadow AI - finding the AI you do not know about"
description: "The five independent discovery feeds for shadow AI - egress, cloud control plane, developer surface, identity, and money - and how to turn findings into an inventory with owners."
lastReviewed: 2026-12-23
---

**You cannot threat-model, secure, or retire a system you have never heard of, so discovery is the control that precedes every other control in this part - and it takes five independent feeds, because none of them sees all of it.**

:::note[The gist]
- Shadow AI is not one thing. It is a chat tab, a SaaS feature you already pay for, an OAuth grant, a `pip install openai` in an existing service, a coding agent on a laptop, and a service principal nobody owns. Each hides from a different sensor.
- **In this book's experience the highest-yield feed is the one people forget: your own cloud control plane.** Bedrock, Azure AI and Google Cloud AI usage inside your own accounts is ungoverned AI that never appears in a CASB report because it never leaves the tenant.
- Discovery only counts when it terminates in a **record with an owner**. A list nobody is accountable for is the same as no list ([VIII.4 · ISO/IEC 42001, verification & maturity](/govern/iso-42001-and-maturity/)).
:::

[VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/) makes the case for why discovery matters. This page is the runbook.

```mermaid
flowchart TB
  F1["1 · Egress and SaaS<br/>proxy, SWG, CASB, DNS"] --> INV["AI inventory / AIBOM<br/>owner · data classes · identity<br/>· store · retire-by"]
  F2["2 · Cloud control plane<br/>CloudTrail · Azure diagnostics<br/>· Google Cloud audit logs · GPU spend"] --> INV
  F3["3 · Developer surface<br/>extensions · IDE plugins<br/>· coding agents · MCP configs"] --> INV
  F4["4 · Identity<br/>OAuth grants · service principals<br/>· GitHub Apps · IAM roles"] --> INV
  F5["5 · Money and people<br/>expense · procurement<br/>· support tickets"] --> INV
  INV --> ACT["Sanction · restrict<br/>· migrate · block"]
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef l fill:#1a160f,stroke:#e4a23f,color:#f0d9ad;
  class F1,F2,F3,F4,F5,ACT d;
  class INV l;
```

*The inventory is amber because it is the only node that is not optional. Skip any feed and you still find things; skip the inventory and every feed produces a report that ages out in a week.*

## Feed 1 - egress and SaaS telemetry

What matters is not "someone visited chatgpt.com." It is **programmatic model-API traffic**, because that means an application, not a person, and applications persist.

Much of the signature is visible without decrypting anything: repeated connections to a small set of provider hostnames, a small request, and a streamed response held open for tens of seconds, from a server or build agent rather than a laptop. The rest - the `POST` method, the `Authorization: Bearer` header and the user agent - sits inside TLS, so you see it only where a proxy inspects the traffic.

Build the hostname list from each provider's own API reference for your region. Only `api.anthropic.com` is filled in below; add the others, and include the aggregators and gateways (LiteLLM, OpenRouter, a cloud model gateway) that model traffic uses to escape a naive allowlist, then keep the list under change control.

```sql title="Shadow model-API egress hunt over proxy / SWG logs (Splunk; adapt field names)"
`proxy_logs`
| eval is_model_api = if(match(dest_host, "(?i)^(api\.anthropic\.com|<your-verified-hosts>)$"), 1, 0)
| where is_model_api = 1
| stats count as calls, sum(bytes_out) as bytes_sent, dc(dest_host) as providers,
        earliest(_time) as first_seen, latest(_time) as last_seen
        by src_ip, user, http_user_agent
| eval is_server = if(match(http_user_agent, "(?i)python|node|curl|okhttp|go-http|axios"), 1, 0)
| where is_server = 1 OR calls > 200
| sort - bytes_sent
```

The `is_server = 1 OR calls > 200` line catches both automation and a human calling at machine volume, and sorting by `bytes_sent` ranks by the data actually leaving rather than the noisiest caller.

Rank by **bytes sent**, not request count. A hundred thousand short calls is a chatbot; forty megabytes outbound in an afternoon is a document corpus leaving the building.

If you run Microsoft Entra Global Secure Access, the vendor feed is built. Its shadow AI discovery analyzes internet and Microsoft 365 traffic and identifies generative AI applications, **AI Model Provider APIs, and SaaS MCP servers**, matching them against the Defender for Cloud Apps catalog for risk scoring; it surfaces under Global Secure Access, Applications, Insights and Analytics, filtered by "Generative AI apps and tools," and requires the **Global Secure Access Log Reader** role. Microsoft distinguishes it from the separate Generative AI Insights capability, which "uses TLS inspection and deep packet inspection to log the actual prompt content and Model Context Protocol (MCP) operations." Put that distinction in front of a client: application-level inventory is a discovery control; prompt-level logging is a data-protection control with its own privacy consequences, and they should be approved separately.

## Feed 2 - your own cloud control plane

Managed model APIs never cross a proxy.

```bash title="Find managed-model usage nobody registered, in accounts you already own"
# AWS, bedrock-runtime endpoint - InvokeModel, InvokeModelWithResponseStream, Converse,
# ConverseStream and ListAsyncInvokes are MANAGEMENT events, already in CloudTrail with
# no extra config.
aws cloudtrail lookup-events --lookup-attributes \
  AttributeKey=EventSource,AttributeValue=bedrock.amazonaws.com \
  --start-time "$(date -u -d '30 days ago' +%Y-%m-%dT%H:%M:%SZ)" \
  --query 'Events[].{t:EventTime,name:EventName,who:Username}' --output table
# AWS, bedrock-mantle endpoint (the OpenAI- and Anthropic-compatible API) - inference is a
# DATA event, CreateInference, and is NOT captured by default. The lookup above will never
# show it: the event source is bedrock-mantle.amazonaws.com. Add a data-event selector for
#   CreateInference    -> AWS::BedrockMantle::Project
# AGENTIC invocation is also a DATA event, off by default. Add advanced event
# selectors for the resource type that matches the call you care about, or you stay blind
# to exactly the workloads with the largest blast radius:
#   InvokeAgent        -> AWS::Bedrock::AgentAlias
#   InvokeInlineAgent  -> AWS::Bedrock::InlineAgent
#   Retrieve / RetrieveAndGenerate -> AWS::Bedrock::KnowledgeBase
#   InvokeFlow         -> AWS::Bedrock::FlowAlias
# (AWS::Bedrock::Model and AWS::Bedrock::AsyncInvoke cover bidirectional streaming and
#  async invoke - useful, but they do not cover agents.)

# Azure - Foundry Tools diagnostic logging must be enabled before anything reaches a
# workspace. Portal categories are Audit, RequestResponse and AllMetrics. Absence of
# results here means absence of logging, not absence of usage.
az monitor diagnostic-settings list --resource <ai-services-resource-id> -o table
#   KQL once enabled:
#   AzureDiagnostics | where ResourceProvider == "MICROSOFT.COGNITIVESERVICES"
#   | summarize calls=count() by Resource, OperationName, bin(TimeGenerated, 1d)

# GCP - Gemini Enterprise Agent Platform (formerly Vertex AI): admin activity is logged by
# default; data access needs enabling.
gcloud logging read 'protoPayload.serviceName="aiplatform.googleapis.com"' \
  --freshness=30d \
  --format='value(protoPayload.methodName,protoPayload.authenticationInfo.principalEmail)' \
  | sort | uniq -c | sort -rn

# The blunt instrument that catches what the above misses: unexplained spend.
# Bedrock shows up by SERVICE (its usage types do not contain the word "Bedrock").
aws ce get-cost-and-usage --time-period Start=<start>,End=<end> --granularity MONTHLY \
  --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE --output json \
  | jq -r '.ResultsByTime[].Groups[] | [.Keys[0], .Metrics.UnblendedCost.Amount] | @tsv' \
  | grep -i bedrock
# GPU and accelerator instances show up by USAGE_TYPE.
aws ce get-cost-and-usage --time-period Start=<start>,End=<end> --granularity MONTHLY \
  --metrics UnblendedCost --group-by Type=DIMENSION,Key=USAGE_TYPE --output json \
  | jq -r '.ResultsByTime[].Groups[] | [.Keys[0], .Metrics.UnblendedCost.Amount] | @tsv' \
  | grep -Ei ':(p[4-6]|g[5-7]|inf|trn|dl)'
```

The AWS asymmetry is worth internalizing: model calls through `bedrock-runtime` are logged by default, while [model calls through `bedrock-mantle`](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-cloudtrail-mantle.html) and agent invocations are not ([VII.2 · Agent Development Lifecycle (Agent DLC)](/program/agent-lifecycle/)).

## Feed 3 - the developer surface

Browser extensions, IDE plugins and coding agents are shadow AI with credentials and a filesystem ([III.2 · Coding agents & Codex security](/loop/coding-agents/)). They leave the most legible artifacts on disk.

```bash title="Inventory AI tooling on managed endpoints and in repos"
# 1) VS Code extensions per machine (--show-versions gives a diffable baseline)
code --list-extensions --show-versions

# 2) MCP servers configured on machines and committed into repos.
#    Claude Code: project scope in .mcp.json at the repo root; local and user scope in
#    ~/.claude.json. VS Code: .vscode/mcp.json plus a user-profile mcp.json
#    ("MCP: Open User Configuration"). Other clients use their own per-tool paths.
fd -H -t f '^(\.mcp\.json|mcp\.json)$' <repos>/ ~/
rg --hidden -l '"mcpServers"' <repos>/ ~/.claude.json 2>/dev/null
claude mcp list          # what THIS machine will actually connect to

# 3) Agent instruction files are a reliable tell that an agent is in the loop at all
fd -H -t f '^(CLAUDE\.md|AGENTS\.md|SKILL\.md)$' <repos>/

# 4) AI SDKs entering an existing application, plus the keys that come with them
rg -i '(from|import|require\()\s*["'"'"']?@?(openai|anthropic|langchain|litellm|google[./]gen|google\s+import\s+genai)' <repos>/
trufflehog filesystem <repos>/ --only-verified
```

An `.mcp.json` committed to a repository is a shared, version-controlled grant of tool access to whoever runs that repository - Claude Code's own docs describe project scope as "designed to be checked into version control." Treat finding one as finding an undocumented integration, and read what it connects to first ([IV.2 · Model Context Protocol (MCP)](/protocol/mcp/)).

## Feed 4 - the agent nobody registered

Network discovery misses OAuth-connected agents entirely: consent is granted once and the access lives in the SaaS provider's back end forever.

```bash title="Enumerate the non-human identities that can act on your data"
# Entra: third-party enterprise apps and the permissions they hold. App-role
# (application) permissions are the dangerous ones - they act without a user.
az ad sp list --all --query "[?tags[?contains(@,'WindowsAzureActiveDirectoryIntegratedApp')]]\
.{name:displayName,appId:appId,created:createdDateTime}" -o table
#   Graph, for what each was actually granted:
#   GET /oauth2PermissionGrants                       (delegated - acts as a user)
#   GET /servicePrincipals/{id}/appRoleAssignments    (application - acts on its own)

# GitHub: every App installed on the org. Requires org owner and the admin:read scope.
gh api /orgs/<org>/installations --jq '.installations[]
  | {app: .app_slug, repos: .repository_selection, created: .created_at}'

# AWS: roles that exist but have not been used - orphaned NHIs from dead pilots
aws iam list-roles --query 'Roles[].RoleName' --output text | tr '\t' '\n' | \
  while read r; do
    aws iam get-role --role-name "$r" \
      --query 'Role.[RoleName, RoleLastUsed.LastUsedDate]' --output text
  done | awk '$2 == "None" || $2 < "'"$(date -u -d '90 days ago' +%Y-%m-%d)"'"'
```

Three questions per result. Treat a blank as a finding, not a gap in your data.

1. **Who owns it?** A named person, not a team alias and not "the AI team."
2. **What can it reach?** Scopes, app roles, repository selection, IAM policy ([IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/)).
3. **When does it die?** No answer means you have found the input to [VII.5 · Retirement & decommissioning](/program/retirement/).

## Feed 5 - money and people

The least technical feed has the best precision. Card and expense records show AI subscriptions charged to individuals. Procurement shows tools bought as a "productivity pilot" that never reached architecture review. Support tickets name tools users assume are approved. Run discovery inside the existing IT-audit cycle rather than as a one-off project - that is the difference between a program and an exercise.

## From a list to an inventory

| Field | Why it is on the list |
| --- | --- |
| System, owner (a person), business purpose | Accountability; without it nothing else gets fixed |
| Model and version, provider, hosting posture | Vendor assurance and provider-incident blast radius |
| Data classes it reads and writes | Whether this is a privacy matter or a productivity one |
| Identity used, and its scopes | The containment lever during an incident ([VII.3](/program/detection-and-ir/)) |
| Stores it created (vector DB, prompt logs, checkpoints) | The data exhaust that outlives it ([V.3](/infra/data-layer/)) |
| Retention and retire-by date | Turns discovery into a lifecycle instead of a snapshot |

:::caution[Blocking without a substitute makes discovery harder]
Block a popular tool without providing an approved equivalent and usage moves to personal devices and personal accounts, where none of the five feeds can see it. The block improves the dashboard and worsens the exposure. Pair every block with a sanctioned alternative and an in-line explanation, and measure sanctioned-versus-unsanctioned adoption rather than block counts ([VIII.7 · The advisor's playbook](/govern/advisors-playbook/)).
:::

:::tip[For the organization]
- Stand up all five feeds, not the one your incumbent vendor sells.
- Hunt programmatic model-API traffic separately from chat usage, and rank by bytes sent.
- Turn on the logging the defaults leave off: Bedrock needs advanced event selectors on `AWS::BedrockMantle::Project` for `bedrock-mantle` inference and on `AWS::Bedrock::AgentAlias` and `AWS::Bedrock::InlineAgent` for agents, and Azure AI logs nothing until a diagnostic setting exists.
- Treat a committed `.mcp.json`, a `CLAUDE.md`, a `SKILL.md`, or an unowned service principal as an unregistered integration and open a record.
- Every discovered thing gets an owner, a scope, and a retire-by date, or it is not discovered - it is just noticed.
- Re-run on a cadence inside the existing audit cycle, and report movement on the maturity ladder rather than a raw count of findings.
:::

:::note[Maps to]
NIST AI RMF **GV-1.6** (AI system inventory) and **GV-1.7**; OWASP **LLM04** (supply chain) and **LLM03** / Agentic **ASI03** for ownerless NHIs; MITRE ATLAS `AML.T0035` AI Artifact Collection and `AML.T0055` Unsecured Credentials - what an attacker harvests from exactly the unowned systems and keys this runbook finds. Cross-refs: [VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/), [IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/), [V.3 · The data layer](/infra/data-layer/), [VII.5 · Retirement & decommissioning](/program/retirement/).
:::
