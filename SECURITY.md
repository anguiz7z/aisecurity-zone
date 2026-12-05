# Security policy

This repository is a static documentation site. It has no user accounts, no database, and no server-side code beyond static asset hosting. The realistic security problems are therefore:

- a vulnerability in the site build or its dependencies that affects visitors (for example, script injection through a rendered page);
- a committed secret, credential, or piece of personal data that should not be public;
- content that is **dangerously wrong** - an incorrect fixed version, a mitigation that does not mitigate, a command that does something other than described.

## How to report

**Please do not open a public issue for a security problem.**

Use GitHub's private vulnerability reporting: go to the repository's **Security** tab and choose **Report a vulnerability**. That creates a private advisory visible only to you and the maintainer.

For a plain factual error that creates no risk to readers, a normal [correction issue](.github/ISSUE_TEMPLATE/correction.yml) is fine and faster.

## What to include

- the page URL or file path;
- what is wrong, and why it matters to a reader or visitor;
- for a vulnerability, the steps to reproduce;
- for a content error, the primary source that shows the correct fact.

## What to expect

This is a volunteer-maintained project, so there is no formal SLA. The aim is to acknowledge a report within 7 days and to fix or retract dangerous content as soon as it is confirmed. Reporters are credited in the changelog unless they ask not to be.

## Out of scope

- Findings that require a compromised maintainer account or local machine.
- Missing security headers that are documented as deliberate in `public/_headers`.
- Automated scanner output with no demonstrated impact.

## Using the techniques in this book

The offensive techniques documented here are for authorized testing only. Reports about third-party products described in the book belong with that product's vendor, not here.
