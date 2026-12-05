# The AI Security Playbook

**An open, sourced reference for securing modern AI systems - models, retrieval, agents, the protocols that connect them (MCP, A2A), the infrastructure underneath, and the governance forming around all of it.**

Read it at **[aisecurity.zone](https://aisecurity.zone)**.

[![Verify](https://github.com/anguiz7z/aisecurity-zone/actions/workflows/verify.yml/badge.svg)](https://github.com/anguiz7z/aisecurity-zone/actions/workflows/verify.yml)
[![Content: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE.md)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE.md)

## The one idea

For modern AI systems the decisive security boundary is rarely the model's raw output. It is the path from **untrusted content in** to **privileged action out**. Every chapter reads the stack through five recurring boundaries: inputs, the model and runtime, memory and context, tools and actions, and external assets and identities.

## What's inside

| Part | Covers |
|---|---|
| I. The model | How a model works, training data, supply chain, adversarial ML, protecting weights, frontier capability |
| II. The context window | How LLMs work, prompt injection, jailbreaks, multimodal attacks, guardrails |
| III. The agent loop | Agent anatomy, coding agents, browser and computer use, persistence, consent and containment |
| IV. The protocol layer | MCP, A2A, agent identity, MCP hardening and runbook |
| V. The infrastructure | Cloud, the data layer, cloud red teaming |
| VI. The security assessment | Threat modeling, red-team playbook, engagements, capability and assurance |
| VII. The security program | Build and agent lifecycles, shadow AI, detection and IR, retirement |
| VIII. Governance | Frameworks, NIST AI RMF, ISO 42001, SAIF, OWASP AIMA, jurisdictions |

Plus a living [incident board](https://aisecurity.zone/reference/incidents/), an [attack index](https://aisecurity.zone/attack-index/), a glossary, and a reference library.

## Contributing

Contributions are welcome, in the spirit of community references like HackTricks. One rule overrides everything else: **a claim needs a primary source someone personally opened, or it does not merge.**

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Easiest first contributions: a correction to an existing chapter, a new [incident board](src/content/docs/reference/incidents.md) row, or a dead-link fix.
- New chapters start as an issue, because chapter numbers are load-bearing across hundreds of cross-references.
- Every commit needs a `Signed-off-by` line (`git commit -s`). See [the DCO section](CONTRIBUTING.md#sign-off-developer-certificate-of-origin).

## Run it locally

Requires Node 24 (see `.nvmrc`; Astro needs 22.23.4 or later).

```bash
npm ci
npm run dev      # http://localhost:4321
npm run verify   # what CI runs: dash check, build, internal link check
```

## Keeping it current

This is a living document. Every page carries a `lastReviewed` date; a scheduled workflow opens an issue listing pages that have gone more than 90 days without review and external links that have stopped resolving. The [changelog](https://aisecurity.zone/reference/changelog/) records what changed each month.

## Responsible use

The offensive material here is for defensive research, security assessment, and **authorized** testing only. Do not use it against systems you do not own or lack written permission to test. To report a security problem with this site or repository, see [SECURITY.md](SECURITY.md).

## License

Book content (`src/content/docs/`) is [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Site code and tooling are MIT. Details in [LICENSE.md](LICENSE.md).
