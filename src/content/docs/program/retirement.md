---
title: "Retirement & decommissioning"
description: "Retiring an AI system: revoking identities, crypto-shredding weights, proving a vector store forgot, and keeping exactly the evidence you are still obliged to keep."
---

**Retiring an AI system is not deleting an endpoint - it is revoking an identity, destroying key material, proving a vector store actually forgot, and keeping exactly the evidence you are still legally obliged to keep and nothing more.**

:::caution[What is sourced here, and what is reasoned]
This is the thinnest chapter in the book for published prior art. There is no standard AI-decommissioning procedure the way there is a standard media-sanitization procedure. So the split is marked throughout: **sourced** claims name a standard, regulator, vendor document or court record with a date; **reasoned** guidance is this book's opinion, extrapolated from adjacent practice. Do not present the reasoned parts to a client as established practice.
:::

:::note[Start here]
- **Sourced.** NIST AI RMF **GV-1.7** already asks for decommissioning processes, and warns that "Irregular or indiscriminate termination or deletion of models or AI systems may be inappropriate and increase organizational risk," because systems "may be subject to regulatory requirements or implicated in future security or legal investigations."
- **Sourced.** Deletion in an AI estate is frequently a soft delete. Vector databases tombstone rather than erase, object stores keep versions, and a compliance-mode retention lock can make deletion literally impossible before its expiry.
- **Reasoned.** The order matters: revoke authority, destroy key material, delete data, prove it, write the certificate. Deleting data before revoking the identity that can recreate it is the failure this book sees most.
:::

## The six things that outlive the system

```mermaid
flowchart TB
  S["Retirement decision<br/>stop-use criteria met"] --> ID["1 · Identities and tokens<br/>NHIs, OAuth grants, keys"]
  ID --> W["2 · Weights, adapters,<br/>checkpoints, registry entries"]
  W --> V["3 · Vector stores<br/>and their entitlements"]
  V --> L["4 · Prompt and trace logs<br/>plus provider-side copies"]
  L --> D["5 · Duties to KEEP<br/>regulatory, contractual, legal hold"]
  D --> E["6 · Evidence of retirement"]
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef l fill:#1a160f,stroke:#e4a23f,color:#f0d9ad;
  class S,ID,W,V,L,E d;
  class D l;
```

*Duty-to-keep is amber because it inverts the exercise. Every other box asks "is it gone?"; this one asks "was I allowed to remove it?", and getting that wrong is the more expensive error.*

## 1. Identities and tokens go first

An agent's reach is its credential, not its host ([IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/)). Retiring the workload while leaving the identity live produces the orphaned NHI that [VII.4 · Finding the AI you do not know about](/program/shadow-ai/) rediscovers in six months as somebody else's shadow AI.

**Sourced:** a stateless JWT stays valid until its `exp` regardless of what you revoke, so revocation is only real if the resource server introspects (**RFC 7662**, OAuth 2.0 Token Introspection) or the workload identity is disabled at source. The revocation endpoint and its `token_type_hint` parameter are **RFC 7009**, OAuth 2.0 Token Revocation - a different RFC from introspection, and the sentence below uses both.

```bash title="Identity teardown - revoke, then disable re-issue, then remove the grant"
# 1) Revoke live tokens (RFC 7009), and disable the workload identity so new ones
#    cannot be minted.
curl -s -X POST https://<idp>/oauth2/revoke -d token=<access_token> -d token_type_hint=access_token
az ad sp update --id <agent-app-id> --set accountEnabled=false        # Entra
aws iam delete-role-policy --role-name agent-<id> --policy-name standing-access

# 2) Remove the OAuth consents. These survive network-level teardown completely.
#    Graph: DELETE /oauth2PermissionGrants/{id}
#           DELETE /servicePrincipals/{id}/appRoleAssignments/{id}
gh api -X DELETE /orgs/<org>/installations/<installation_id>   # GitHub App uninstall

# 3) Kill the standing secrets, not just the sessions.
aws secretsmanager delete-secret --secret-id agent/<id>/provider-key \
  --force-delete-without-recovery

# 4) Prove it: the identity should appear in NO successful authorization after cutover.
#    Leave the DENY in place and monitor for 30 days - callers you did not know about
#    surface here, and each is an undocumented dependency, not a bug in the teardown.
```

## 2. Weights, adapters and checkpoints

**Sourced:** NIST **SP 800-88 Revision 2, "Guidelines for Media Sanitization" (September 2025)** is the current reference and treats cryptographic erase as a first-class technique, with its assurance conditional on the key management around it.

**Reasoned:** for model artifacts, crypto-erase is usually the only practical option, because the artifact is replicated across a registry, an object store, a cache on every serving node, and an unknown number of snapshots. You cannot chase every copy. You can destroy one key. That is the payoff of the encrypted-weights pattern in [I.6 · Protecting weights in use](/model/protecting-weights/).

```bash title="Crypto-shred the artifact, then check what would have blocked you"
# Destroy the wrapping key. Every ciphertext copy of the weights dies with it.
aws kms schedule-key-deletion --key-id <weights-wrap-key> --pending-window-in-days 7
# Azure: az keyvault key delete + purge (purge protection may impose a delay).

# BEFORE you promise "deleted", check the two things that silently prevent it:
aws s3api get-object-lock-configuration --bucket <weights-bucket>   # WORM retention?
aws s3api list-object-versions --bucket <weights-bucket> --prefix <model>/ \
  --query 'Versions[].{k:Key,v:VersionId}'                          # old versions persist
```

**Sourced, and load-bearing:** under S3 Object Lock **compliance mode** an object version "can't be overwritten or deleted by any user, including the root user in your AWS account," retention cannot be shortened, and "the only way to delete an object under the compliance mode before its retention date expires is to delete the associated AWS account." If someone applied a compliance-mode lock to a bucket holding training data or checkpoints, a deletion commitment to a regulator is one you cannot keep. Check before you make it.

**Reasoned:** deregister the model as a *governed retirement*, not a silent delete, so [VII.4](/program/shadow-ai/) does not rediscover it. And keep the deny policy in place after retirement - a policy deny on the retired version is what stops an old client resurrecting the endpoint.

## 3. Vector stores and their entitlements

**Sourced:** Qdrant "implements deletions as soft deletes using a bitmask, so the index is not rebuilt after each deletion"; "the point is immediately inaccessible via the API"; and "The Vacuum Optimizer handles physical cleanup in the background," at segment level, once a configurable threshold is passed - the documentation's example configuration uses `deleted_threshold: 0.2`, i.e. 20% deleted. **Not verified as the system default**; read your own config reference. **Milvus is described as the same shape (logical delete, physical removal at compaction) but this book did not confirm it against milvus.io in this pass - treat it as unverified.**

**Sourced, and this is why it matters legally:** Singapore's PDPC, in the *Advisory Guidelines on Key Concepts in the PDPA* (revised 27 July 2017), Chapter 18, sets out what the Commission considers under the section 25 Retention Limitation Obligation - including **"How much effort and resources the organisation would need to expend in order to use or access the personal data again,"** and whether the organization "has made a reasonable attempt to destroy, dispose of or delete the personal data in a permanent and complete manner." Paragraph 18.12 gives the tombstone argument directly, citing deleted personal data in an un-emptied recycling bin as data still retained. "Marked deleted, still on disk, recoverable by an operator, physically removed whenever the optimizer next runs" is a weak answer to that test. Note these are the 2017 revision, pre-dating the 2020 PDPA amendments - say so in a client deliverable.

```bash title="Retire a vector store and prove it forgot"
# 1) Delete by the tenant/ACL metadata you stamped at ingest (V.3), not by vector id.
curl -s -X POST http://<vdb-host>:6333/collections/<collection>/points/delete \
  -H 'content-type: application/json' \
  -d '{"filter":{"must":[{"key":"tenant","match":{"value":"<retired-system>"}}]}}'

# 2) Force physical reclamation rather than waiting for the vacuum threshold. Prefer
#    dropping the whole collection when the system is retired outright:
curl -s -X DELETE http://<vdb-host>:6333/collections/<collection>

# 3) PROVE it. Re-run a query that previously retrieved the data and assert an empty set,
#    then confirm the retrieval-side canaries you seeded (VII.3) no longer surface.
#    An empty filter must fail closed - never fall back to an unscoped search.

# 4) Retire the ENTITLEMENTS too. The group or role that granted retrieval access is a
#    live grant on whatever replaces this store.
```

**Reasoned:** treat the embeddings as source data, because they are partially reversible ([V.3](/infra/data-layer/)). "We deleted the documents but kept the index for reuse" is not a deletion.

## 4. Prompt and trace logs are a retention problem

**Sourced - copies you do not control.** Anthropic's API and data retention documentation states that even under a Zero Data Retention arrangement, data may be retained where required by law or where content is flagged by automated trust and safety systems, with flagged inputs and outputs retained **for up to 2 years**. Stateful features are carved out explicitly: the Files API is "retained until explicitly deleted," code-execution container data up to 30 days, batch processing has a **29-day retention**, and Managed Agents "transcripts persist until you delete them." Decommissioning has to delete those objects by API, because ending the contract does not.

**Sourced - litigation freezes deletion.** In *The New York Times Company v. Microsoft Corporation et al.* (S.D.N.Y., 1:2023cv11195), the docket records that "OpenAI is NOW DIRECTED to preserve and segregate all output log data that would otherwise be deleted on a going forward basis until further order of the Court." In July 2026 the publisher plaintiffs moved for sanctions alleging deletion continued regardless - an allegation, not a finding. Whatever the outcome, the governance lesson is settled: a deletion policy is an intention, and a preservation obligation outranks it.

## 5. What you are obliged to keep

| Obligation | What it requires | Basis |
| --- | --- | --- |
| EU AI Act **Art 18** | Technical documentation, QMS docs, notified-body decisions and the EU declaration of conformity, kept **10 years** | Sourced |
| EU AI Act **Art 19** | Automatically generated logs, "at least six months, unless provided otherwise"; financial-institution carve-out; applies 2 Aug 2026 | Sourced |
| GDPR **Art 17(3)** | Erasure yields to legal obligations and to legal claims | Sourced |
| PDPA **s.25** (Singapore) | Cease retention or anonymize once the purpose is served | Sourced |
| NIST AI RMF **GV-1.7** | Decommissioning must address retention, future investigations, dependencies, migration | Sourced |
| Customer contracts and DPAs | Often impose retention floors and deletion-certificate duties | Reasoned; read the paper |

**Reasoned:** split the estate at retirement into three buckets, not two - *destroy now*, *retain under a defined schedule with access revoked*, and *preserve under hold*. A single "delete everything" instruction gets one of the three wrong every time.

:::caution[The model itself can be the deletable thing - sourced, secondary only]
The FTC has repeatedly ordered destruction of models built on improperly collected data, not merely the data: Everalbum (January 2021, "affected work product" deleted within ninety days), WW International and Kurbo (March 2022, reported as the first COPPA use), and Rite Aid (December 2023). **ftc.gov returned 403 to automated retrieval, so these facts come from consistent legal-industry summaries rather than the orders themselves**, and the common characterization of Rite Aid as the first Section 5 unfairness action against discriminatory AI could not be confirmed. EDPB **Opinion 28/2024** (adopted 17 December 2024) holds that a model trained on personal data cannot in all cases be considered anonymous and must be assessed case by case against extraction and inference attacks; **the EDPB PDF also returned 403.** Together these mean a retirement plan for a model trained on regulated data must answer "can you destroy the model?", not only "can you delete the training set?" Machine unlearning is a mitigation, not a guarantee ([I.3 · Training data](/model/training-data/)).
:::

## 6. The evidence to keep

**Reasoned, in full.** No standard specifies a decommissioning record for AI systems, so this is the minimum this book would defend in an audit: a dated **retirement certificate** naming the system and its owner; the stop-use criteria met; the inventory row as it stood at retirement; a per-item disposition (destroyed, retained until date X, preserved under hold Y) with the method and, for crypto-erase, the key identifier and destruction timestamp; the verification evidence (the empty query result, the failed authorization attempt, the storage-reclamation confirmation); the approvals; and the retained audit logs themselves, moved out of the retired system's own control.

That last point matters most in an investigation: keep the tamper-evident action ledger, and make sure the retired system's identity cannot write to it ([VII.3](/program/detection-and-ir/)). A decommissioning that destroys its own audit trail is indistinguishable from a cover-up.

:::tip[For the organization]
- Sequence it: revoke authority, destroy keys, delete data, prove deletion, write the certificate.
- Encrypt weights and checkpoints up front so retirement is a key-destruction event.
- Before promising deletion, check for WORM locks, versioning, backups and snapshots.
- Assume vector deletes are tombstones until you force reclamation or drop the collection, then re-run a retrieval to prove it.
- Enumerate provider-side copies and delete them by API; ending the contract does not delete stateful objects.
- Split the estate into destroy-now, retain-on-schedule and preserve-under-hold. Never issue a blanket delete.
- Leave the deny policy in place after retirement and monitor denied calls for 30 days.
:::

:::note[Maps to]
NIST AI RMF **GV-1.7** (safe decommissioning) and **MG-2.4**, which requires mechanisms "to supersede, disengage, or deactivate AI systems that demonstrate performance or outcomes inconsistent with intended use" (NIST does not use the phrase "kill switch"), via [VIII.3 · NIST AI RMF](/govern/nist-ai-rmf/); NIST **SP 800-88 Rev. 2**; EU AI Act **Articles 18 and 19**, GDPR **Article 17**, PDPA **section 25**, via [VIII.5 · Jurisdictions](/govern/jurisdictions/); ISO/IEC 42001's AI system life cycle control set ([VIII.4](/govern/iso-42001-and-maturity/)); OWASP **LLM02** and `CWE-459` incomplete cleanup. Cross-refs: [VII.1 · The secure AI SDLC](/program/build-lifecycle/) stage 8, [VII.2 · The Agent Development Lifecycle](/program/agent-lifecycle/) stage 9, [IV.6 · Agent identity & access (NHI)](/protocol/agent-identity/), [V.3 · The data layer](/infra/data-layer/), [I.6 · Protecting weights in use](/model/protecting-weights/).
:::
```

---

# 5. REFERENCE LIBRARY ADDITIONS

Insert into the matching existing sections of `reference/reference-library.md`.

**Under `## Agent protocols (MCP / A2A)`:**

```markdown
- `mcpsbp` [MCP Security Best Practices, 2026-07-28 revision](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) - modelcontextprotocol.io. Nine named attacks with normative mitigations: confused deputy, token passthrough, SSRF, **state handle hijacking**, local server compromise, OAuth URL injection, stdio proxy escalation, mix-up attacks, localhost redirect impersonation, plus scope minimization. The most quotable MCP security document in existence
- `mcp2607` [MCP `2026-07-28` stable release](https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28) - GitHub, 28 Jul 2026. "This release marks the stable release of the `2026-07-28` revision." Note the [versioning page](https://modelcontextprotocol.io/specification/versioning) still named 2025-11-25 as current on 29 Jul 2026 - cite both
- `mcp52869` [CVE-2026-52869 - MCP Python SDK routes sessions by id without verifying the principal](https://nvd.nist.gov/vuln/detail/CVE-2026-52869) - NVD, published 15 Jul 2026. CWE-639, CVSS 7.1, `< 1.27.2`, fixed 1.27.2. The empirical case behind the spec's State Handle Hijacking section
```

**Under `## MCP server hardening`:**

```markdown
- `awsmcp` [CVE-2026-16584 - AWS API MCP Server skips policy checks after an init failure](https://nvd.nist.gov/vuln/detail/CVE-2026-16584) - NVD, published 23 Jul 2026. CWE-455, 0.2.13 to 1.3.46, fixed 1.3.47. The 2026 reference case for a guardrail failing open for a whole process lifetime
- `mcprb` [CVE-2025-66414 (TypeScript SDK, fixed 1.24.0)](https://nvd.nist.gov/vuln/detail/CVE-2025-66414) · [CVE-2025-66416 (Python SDK, fixed 1.23.0)](https://nvd.nist.gov/vuln/detail/CVE-2025-66416) - NVD, both published 2 Dec 2025, both CVSS 8.1. DNS-rebinding protection present but off by default; the two SDKs are on different version lines
```

**Under `## Coding agents & Codex`:**

```markdown
- `ccegress` [CVE-2026-54316 - `huggingface.co` pre-approved as a bare hostname in Claude Code WebFetch](https://nvd.nist.gov/vuln/detail/CVE-2026-54316) - NVD, published 23 Jun 2026. CWE-183/200/515, fixed 2.1.163. A domain-level allowlist is not an exfiltration control when the domain hosts attacker-writable content
- `cursorcanon` [CVE-2026-50549 - Cursor agent terminal writes without approval when canonicalization fails](https://nvd.nist.gov/vuln/detail/CVE-2026-50549) - NVD, published 25 Jun 2026. CWE-59, `< 3.0`. Published by Cato as DuneSlide and by Wiz as GhostApproval - **one defect, two research names**
- `awsls` [CVE-2026-12958 - missing symlink validation in Language Servers for AWS](https://nvd.nist.gov/vuln/detail/CVE-2026-12958) - NVD, published 23 Jun 2026. CWE-61, fixed 1.69.0. Wiz classes this as a pre-authorization write, not a misleading-dialog defect
```

**Under `## Defenses & mitigations`:**

```markdown
- `acc` [Anthropic - How we contain Claude across products](https://www.anthropic.com/engineering/how-we-contain-claude) - anthropic.com, 25 May 2026. The environment-layer-first principle, the containment ladder across claude.ai / Claude Code / Cowork, and the on-the-record red-team result: "Across 25 retries of that prompt, Claude completed the exfiltration 24 times"
```

**Under `## AI governance, risk & maturity standards`:**

```markdown
- `i42006` [ISO/IEC 42006:2025 - requirements for bodies auditing and certifying AI management systems](https://www.iso.org/standard/44546.html) - ISO/IEC, 2025. Additional requirements on top of ISO/IEC 17021-1; the standard to name when checking a certification body's accreditation
- `i42005` [ISO/IEC 42005 - AI system impact assessment](https://www.iso.org/standard/44545.html) - ISO/IEC, 2025. Operationalizes ISO/IEC 42001 clause 6.1.4
```

**Under `## Frameworks, Singapore & EU`:**

```markdown
- `omni` [Regulation (EU) 2026/1744 - Digital Omnibus on AI](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) - OJ 24 Jul 2026, in force 27 Jul 2026, dated 8 Jul 2026. Amends (EU) 2024/1689, 2018/1139 and 2023/1230; defers Annex III high-risk to 2 Dec 2027 and Annex I to 2 Aug 2028; adds prohibitions on non-consensual intimate imagery and CSAM generation from 2 Dec 2026. **EUR-Lex renders client-side - open in a browser to read the text**
```

**Replace the existing `owaspast` entry (line 59) with:**

```markdown
- `owaspast` [OWASP Agentic Skills Top 10 (AST01-AST10)](https://owasp.org/www-project-agentic-skills-top-10/) - OWASP GenAI Security Project. **Version 1.0 (2026 Edition), status "New Project Proposal - active development", last updated March 2026**, CC-BY-SA-4.0. AST01 Malicious Skills · AST02 Supply Chain Compromise · AST03 Over-Privileged Skills · AST04 Insecure Metadata · AST05 Untrusted External Instructions · AST06 Weak Isolation · AST07 Update Drift · AST08 Poor Scanning · AST09 No Governance · AST10 Cross-Platform Reuse. Roadmap: Q3 2026 AST07-AST10 write-ups plus Universal Skill Format v1.0; **v1.0 release Q4 2026**. Covers `SKILL.md` bundles - instructions plus code and resources
```

---

# 6. CHANGELOG ENTRY

Insert directly beneath the `**This is a living document...**` line in `reference/changelog.md`.

```markdown
## July 2026 - MCP 2026-07-28, and six chapters that were stubs

- **The MCP specification moved, and the book was wrong about it.** [`2026-07-28` shipped as a stable release on 28 July](https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28); [IV.2 · Model Context Protocol (MCP)](/protocol/mcp/) called it a draft. Corrected, with the honest wrinkle recorded: the [versioning page](https://modelcontextprotocol.io/specification/versioning) still named 2025-11-25 as the current version a day later, so the two primary sources disagree and the book now says so. The consequence for readers is real - [IV.3 · MCP assessment runbook](/protocol/mcp-runbook/) told you to capture and replay an `Mcp-Session-Id`, which is a no-op against a stateless server. That test is replaced with the state-handle test the new spec's **State Handle Hijacking** section describes, and [CVE-2026-52869](https://nvd.nist.gov/vuln/detail/CVE-2026-52869) is the same bug shipped in the reference Python SDK.
- **Six stub chapters are now written.** [III.1 · Anatomy of an agent](/loop/anatomy-of-an-agent/), [III.5 · Consent & containment](/loop/consent-and-containment/), [IV.5 · Hardening MCP](/protocol/hardening-mcp/), [I.6 · Protecting weights in use](/model/protecting-weights/), [VII.4 · Finding the AI you do not know about](/program/shadow-ai/), and [VII.5 · Retirement & decommissioning](/program/retirement/). IV.5 is built on the new spec's security page, which is now the most quotable document in MCP security. III.5 leads on Anthropic's own 25 May 2026 disclosure: "Across 25 retries of that prompt, Claude completed the exfiltration 24 times" - the reason this book puts containment ahead of model-layer defense.
- **Corrections, including two the book got wrong.** The GhostApproval row attributed [CVE-2026-50549](https://nvd.nist.gov/vuln/detail/CVE-2026-50549) to a misleading approval dialog; the record is Cursor's canonicalization fallback, published by Cato as DuneSlide and by Wiz as GhostApproval - one defect, two names. And [VI.3 · Threat modeling](/method/threat-modeling/) cited two MITRE ATLAS techniques, "Publish Poisoned AI Agent Tool" and "Escape to Host", that **do not exist**; neither appears in `dist/ATLAS.yaml` or the v2026.06 release notes. Both are replaced with the three techniques v2026.06 actually added. Same failure mode as the invented CVE ids this project stripped once before, caught by the same discipline: open the record.
- **Smaller fixes.** The EU placeholder is filled with [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) (OJ 24 July, in force 27 July), and the Article 5 tier now carries a second commencement date. Fixed versions added for the MCP SDK rebinding CVEs (TypeScript 1.24.0, Python 1.23.0 - different version lines). ISO/IEC 42006:2025 and 42005 named where the certification text needed them. The stale ATLAS technique count is removed from three files rather than replaced, because the live matrix would not load.
- **Still missing, honestly.** The EUR-Lex text of 2026/1744 has not been read at source - it renders client-side and returns nothing to automated retrieval, so the number and dates rest on the Commission timeline plus independent legal publishers. The new Article 5 total is deliberately not stated: the public consolidations still show only points (a) to (h). The ATLAS technique count is unresolved. The arXiv identifiers flagged in the coverage audit are still unverified. And the FTC orders and EDPB Opinion 28/2024 in VII.5 are labeled secondary because both sites return 403.
