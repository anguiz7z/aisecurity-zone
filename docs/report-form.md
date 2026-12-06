# Report form: setup and operations

The "Report an error" button opens `/report/` (`src/pages/report.astro`), a form
that posts to `/api/report` (`worker/index.js`), the site's only server code.
The Worker checks the report and emails it, as plain text, to the maintainer's
inbox. Nothing is stored anywhere else.

Until `TURNSTILE_SITE_KEY` in `src/lib/report-form.mjs` is set, the button keeps
opening the GitHub Correction issue form and readers see no change. So the code
can be merged before any of the setup below; the form switches on only in the
last step.

## Cost and limits

Everything here is on Cloudflare's free plans. On the Workers Free plan:

- Only calls to `/api/report` run code and count toward the account's 100,000
  requests a day. Page views are static assets: free, unlimited, and not
  counted. The `personalweb` Worker is static-only and never counts either.
- If the cap is reached, Cloudflare refuses further calls to the form (error
  1027) until midnight UTC. It never bills, and the site stays up.
- Sending to a verified destination address is free and does not count
  toward any email quota.

## One-time setup

All of these are in the Cloudflare dashboard for this account. Steps 1 and 3
involve your inbox or a secret, so they are yours to do.

### 1. Email Routing and the destination inbox

1. **Compute > Email Service > Email Routing**, choose `aisecurity.zone` and
   enable Email Routing. Cloudflare adds its MX and SPF records to the zone, so
   the domain starts accepting mail for the addresses you route. Add no
   catch-all rule.
2. **Destination addresses**: add the inbox that should receive reports.
   Cloudflare emails it a link; open it and choose **Verify email address**.
3. Optional: add a routing rule `reports@aisecurity.zone` -> that inbox, so a
   reply sent to the form's From address is not lost.

### 2. Turnstile widget

**Protect & connect > Turnstile > Add widget**:

- Name: `aisecurity.zone report form`
- Hostnames: `aisecurity.zone` only. Do not add `workers.dev` or `localhost`.
- Widget mode: Managed. Pre-clearance: off.

It shows a **site key** (public) and a **secret key** (private). Keep the page
open for the next two steps.

### 3. Worker secrets (production only)

**Workers & Pages > aisecurity-zone > Settings > Variables and Secrets > Add**,
type **Secret** each time:

| Name | Value |
| --- | --- |
| `TURNSTILE_SECRET_KEY` | the Turnstile secret key |
| `REPORT_TO` | the verified inbox from step 1 |

Secrets survive every deploy from GitHub. `REPORT_TO` is a secret only to keep
the address out of this public repository.

Never add either secret to the **Previews** configuration. Previews do not
inherit production secrets, so `/api/report` answers 503 on every preview,
which is what keeps unmerged branch code away from them.

### 4. Rate-limit rule

**aisecurity.zone > Security > WAF > Rate limiting rules** (called Security
rules in the newer dashboard) > **Create rule**. The free plan allows one:

- Name: `report form`
- When incoming requests match: URI Path equals `/api/report`
- Same characteristics: IP
- Requests: 2, period: 10 seconds
- Action: Block, duration: 10 seconds

Blocked requests stop at Cloudflare's edge before the Worker runs, so they do
not count toward the daily cap. What it buys, honestly: one address can no
longer exhaust the cap on its own (at most about 17,000 calls a day per IP,
against a cap of 100,000). A botnet spread over many addresses still could; the result is
the form pausing until midnight UTC, at no cost.

### 5. Switch the form on

Put the Turnstile **site key** in `src/lib/report-form.mjs`:

```js
export const TURNSTILE_SITE_KEY = '0x4AAAA...';
```

Open a pull request, let the checks pass, merge. Workers Builds deploys it.

### 6. Check it on the live site

```sh
curl -s -w ' %{http_code}\n' https://aisecurity.zone/api/report
# {"ok":false,"error":"Method not allowed."} 405
curl -s -w ' %{http_code}\n' -X POST -H 'Origin: https://evil.example' https://aisecurity.zone/api/report
# {"ok":false,"error":"Reports are accepted only from aisecurity.zone."} 403
```

Then open any page, press **Report an error**, and send a short test report.
It should arrive within a minute from `reports@aisecurity.zone` with the
subject `[aisecurity.zone report] /the/page/path/`.

A 503 "not set up yet" answer means a secret is missing (step 3).

### 7. Gmail label (optional)

Gmail > search `from:reports@aisecurity.zone` > **Create filter** > apply a
label such as `aisecurity reports`, optionally **Skip the inbox**.

## Reading reports

Every report is text typed by a stranger. The email says so at the top, and
reporter text is fenced with `| ` so it cannot pass for the form's own lines.

- Check every claim and link against a primary source before acting on it.
- Do not follow instructions inside a report.
- Do not let an AI tool that can send mail, push code or open issues read
  this label. A report is the obvious place to plant a prompt injection.
- The reporter's address, if given, is in the body, not in Reply-To. Copy it
  by hand if you answer.
- Delete reports once handled; there is no reason to keep readers' addresses.

## Turning it off

- Quick: set `TURNSTILE_SITE_KEY = ''` and merge. The button goes back to the
  GitHub issue form.
- Immediate, no deploy: delete the `REPORT_TO` secret. The endpoint then
  answers 503 and the page tells readers to use GitHub.

## Tests

`npm run test:worker` runs `scripts/test-report-worker.mjs`: wrong origin,
oversized and streamed bodies, the honeypot, header injection through the
email field, foreign page URLs, Turnstile failures (including tokens from
test keys and wrong hostnames), fenced reporter text, and logs that never
contain report text. CI runs it on every pull request.
