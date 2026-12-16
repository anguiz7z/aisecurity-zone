# Contributing to The AI Security Playbook

This book has one rule that overrides every other consideration: **a claim
needs a primary source someone personally opened, or it does not merge.** A CVE
ID, a version number, a quote, a statistic - each one is only as good as the
record behind it. It costs more to be wrong on a security reference than to be
slow, so every process below exists to hold every contribution, the
maintainer's own included, to that standard.

If you take one thing from this document, take that.

## What this project is

A practitioner reference for securing AI systems - models, agents, MCP and other
protocols, the infrastructure underneath, and the governance around all of it -
organized by [I.x] through [VIII.x] chapter numbers that ~950 cross-references
depend on, plus a living incident board of real, sourced security events.

It is built with [Astro](https://astro.build) and
[Starlight](https://starlight.astro.build), and almost everything that could
drift - the table of contents, the chapter numbering, the identifier index, cross
reference labels - is *generated* from the content by scripts in `scripts/`,
rather than hand-maintained. That matters for you as a contributor: you very
rarely need to edit navigation, numbering, or an index by hand. Write the
content; the build derives the rest, and will refuse to build if something you
changed made the derived state inconsistent.

## The quickest way in

Every page on [aisecurity.zone](https://aisecurity.zone) ends with two links:

- **Edit page** opens that page's source on GitHub. Make your change there and
  GitHub turns it into a pull request for you - no local setup needed for a
  small fix. Remember the sign-off (see below).
- **Report an error** opens a short form on the site with the page already
  filled in - no GitHub account needed. Use it when you know something is
  wrong but would rather a maintainer make the change; include the source that
  shows the correct fact. Reports go to the maintainer by email. If you would
  rather track the fix in public, open a Correction issue on GitHub instead.

Every change reaches `main` through a pull request that passes the checks
below and is reviewed by a maintainer.

## Before you open a pull request

1. **Read [`src/content/docs/reference/about.md`](src/content/docs/reference/about.md)** for the book's organizing idea and house style.
2. **Find the right chapter.** The book is organized by system layer (the model,
   the context window, the agent loop, the protocol layer, the infrastructure),
   then by what you do with that layer (assessment, program, governance) -
   see [`src/nav.mjs`](src/nav.mjs) for the full map. If you are not sure where
   something belongs, open an issue and ask before writing 2,000 words in the
   wrong place.
3. **Check it is not already there.** `grep -ri "your topic" src/content/docs/`
   before you start. The reference library
   (`src/content/docs/reference/reference-library.md`) and the incident board
   (`src/content/docs/reference/incidents.md`) are large; search them.

## The citation rule, precisely

Every factual claim that could be wrong - a CVE ID, a version number, a date, a
spec revision, a statistic, a quote, a vendor statement - needs a link to a
source you **personally opened and read**, not a source you saw mentioned in a
summary, a tweet, or another article's excerpt.

- **Primary beats secondary.** A CVE record at nvd.nist.gov beats a blog post
  describing the CVE. A vendor's own advisory beats a news article about the
  advisory. If you can only find a secondary source, say so explicitly in the
  text ("via \[outlet\], primary source returned 403") rather than presenting it
  as verified.
- **Quote version ranges and fixed versions verbatim from the record**, not from
  memory or from a headline. "Fixed in the next release" is not a version
  number.
- **If you cannot verify something, say so, or leave it out.** "UNVERIFIED",
  "could not confirm", or simply not including the claim are all better outcomes
  than a plausible guess. A reviewer will trust "I could not confirm this" far
  more than confident prose with no working link behind it.
- **Distinguish sourced fact from reasoned inference.** If you are drawing a
  conclusion the sources do not state outright, say that plainly - "this is
  reasoned from X and Y, not stated directly anywhere" - rather than presenting
  inference as established fact.

Reviewers will spot-check citations by opening them. A PR with an unopenable or
non-matching link will be asked to fix it before anything else is discussed.

## House style

- **American spelling.** Not British - "license" not "licence", "color" not
  "colour", "behavior" not "behaviour". Exception: an exact quote of a source
  that itself uses British spelling (e.g. quoting a UK government report's own
  title) - reproduce the quote accurately rather than "correcting" it, but say
  it's a quote.
- **No em dashes or en dashes, anywhere, including in code comments.** Use a
  spaced hyphen: `"the model - not the infrastructure - is usually blamed"`.
  This is enforced by CI; a build with an em dash in the content will fail.
- **Every chapter opens with a bold, one-sentence thesis** stating the chapter's
  central claim, before any heading.
- **Asides carry a specific, informative title**, not a generic one -
  `:::caution[The rung this chapter recommends for unattended runs is still beta]`
  rather than `:::caution[Warning]`.
- **Table cells stay under roughly 120 characters.** Longer than that and the
  content is prose wearing a table's clothes - it will get auto-detected and
  restacked as cards on narrow screens, but it reads badly as a table in the
  first place. Restructure it as a list or a shorter table instead.
- **Cross-references use the generated label format**: `[IV.2 · Model Context
  Protocol (MCP)](/protocol/mcp/)`, not a bare `[IV.2](/protocol/mcp/)`. You
  don't have to get this exactly right by hand - `npm run relabel` fixes it for
  you (see below).

## Diagrams

Every diagram is Mermaid, and the site's renderer strips decorative color at
render time - a `classDef` you add for visual effect will render as a plain gray
node regardless of what color you specify. The one exception: `class NodeName
focus` marks a single node in the brand accent color, for the one thing a
diagram is actually about. Read the full convention in
[`src/content/docs/reference/about.md`](src/content/docs/reference/about.md#diagram-conventions)
before adding one.

## Adding to the incident board

The incident board (`src/content/docs/reference/incidents.md`) is the book's
highest-scrutiny page - every row is a specific, falsifiable claim about a real
event. To add a row:

- Open the actual CVE record, vendor advisory, or primary writeup yourself.
- State what happened in your own words, the practitioner lesson (what should a
  defender change), and the exact source link(s).
- Keep it to one table row. If it needs more than a paragraph, it probably
  belongs as a case study inside a chapter instead - ask in the issue first.
- Link it to the relevant chapter number(s) in the `Maps to` column, using the
  generated label format.

## Running the checks locally

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # full build; this is what CI runs

npm run relabel  # fix any bare [IV.2] cross-references to the labeled form
npm run audit    # formatting audit: dense tables, heading jumps, dashes, spelling
node scripts/check-selflinks.mjs   # pages that link to themselves
```

`npm run build` runs three checks before it will even start building
(`scripts/relabel-xrefs.mjs --check`, `scripts/check-selflinks.mjs`,
`scripts/build-index.mjs`) - if any of them fail, the build fails, and so will
CI on your pull request. Run `npm run build` locally before you open a PR; it is
faster to fix there than to wait for CI to tell you.

## What CI checks, and what it cannot

GitHub Actions runs the build and the audit script on every pull request. That
catches: broken internal links, self-referencing links, un-relabeled cross
references, em/en dashes, unbalanced asides or code fences, missing frontmatter,
and dense tables that need restructuring.

**It cannot check whether your citations are real or say what you claim they
say.** That is a human review step, every time, with no exception - a
contribution that passes every automated check can still cite a source that
doesn't say what the text claims. Do not treat a green CI run as equivalent to
"verified."

## Scope of changes

- **Small, focused pull requests** review faster and are far more likely to
  merge than one PR that touches twelve files. A new incident-board row, a
  correction to one chapter, or one new reference-library entry are each their
  own PR.
- **New chapters are a bigger conversation.** The `[I.x]`-`[VIII.x]` numbering
  is load-bearing across hundreds of cross-references - open an issue proposing
  the chapter and where it fits before writing it, so the placement is agreed
  before the work is done.
- **Corrections to existing content** are always welcome and usually the
  fastest kind of PR to review - cite what's wrong, cite the correct fact, keep
  the diff minimal.

## Keeping content current

Every page carries a `lastReviewed: YYYY-MM-DD` field in its frontmatter. When
you re-check a page's facts against their sources (not just fix a typo), update
that date in the same pull request. A scheduled workflow
(`.github/workflows/freshness.yml`) opens an issue each week listing pages not
reviewed in 90 days and external links that stopped resolving - picking one of
those is a good first contribution.

A second weekly workflow (`.github/workflows/weekly-sweep.yml`) opens an
issue labelled `sweep` with the week's leads from public feeds: new CVEs and
advisories touching the AI stack, CISA KEV additions, new papers, and releases
of the specs and tools the book tracks. Nothing in it is checked yet. Open a
lead at its source, and if the book needs it, send a PR (a new incident row, a
version bump, a correction) and tick the box.

## No secrets, no personal data

- Never commit credentials, tokens, API keys, `.env` files, or real customer or
  engagement data. Use obviously fake placeholders (`sk-EXAMPLE...`,
  `user@example.com`) in examples.
- Incident write-ups name organizations and products, not individual employees,
  unless the person is publicly and directly responsible.
- Do not commit personal notes, AI-assistant context files (`CLAUDE.md`,
  `AGENTS.md` and similar), or local paths. `.gitignore` blocks the common ones,
  and CI runs a secret scan on every pull request.

## Sign-off (Developer Certificate of Origin)

Every commit must be signed off, certifying the
[Developer Certificate of Origin 1.1](https://developercertificate.org/): that you
wrote the change or otherwise have the right to submit it under this project's
licenses.

```bash
git commit -s -m "Add incident: ..."   # adds: Signed-off-by: Your Name <you@example.com>
```

Forgot? `git commit --amend -s` for the last commit, or
`git rebase --signoff main` for all of them. CI checks this on every pull
request. Tip: if you don't want your personal email public, use your GitHub
`noreply` address (Settings, Emails).

## Code of conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). In short: be direct about
disagreements over content and courteous about everything else.

## License

Book content is CC BY-NC-SA 4.0; site code and tooling are MIT. See
[`LICENSE.md`](LICENSE.md). By contributing, you agree your contribution is
licensed under the same terms as the material you're contributing to.
