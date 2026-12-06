// "Report an error" form settings, shared by src/components/PageActions.astro
// (the button on every page) and src/pages/report.astro (the form itself).
//
// Readers on corporate laptops often cannot sign in to GitHub, so the report
// button opens a short form on this site instead of a GitHub issue. The form
// posts to /api/report, this site's own Worker (worker/index.js), which checks
// it and emails it to the maintainer. No third-party form service is involved.
//
// TURNSTILE_SITE_KEY is the site key of the Cloudflare Turnstile widget that
// keeps bots out. It is public by design - it sits in the page's HTML - so it
// belongs in the repository. Its partner, the secret key, is a Worker secret
// and never appears here.
//
// Leave it empty and nothing changes for readers: the button keeps opening the
// GitHub Correction issue form, and /report/ points there too. Set it only
// once the Worker's secrets and email routing are in place (docs/report-form.md).
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGih0N15MI7WaGhJ';

if (TURNSTILE_SITE_KEY && !/^[0-9A-Za-z_-]+$/.test(TURNSTILE_SITE_KEY)) {
  throw new Error(`TURNSTILE_SITE_KEY has unexpected characters: "${TURNSTILE_SITE_KEY}"`);
}

/** True once the on-site form is switched on. */
export const REPORT_FORM_ENABLED = Boolean(TURNSTILE_SITE_KEY);

const GITHUB_CORRECTION = 'https://github.com/anguiz7z/aisecurity-zone/issues/new';

/** The GitHub Correction issue form, with the page filled in when known. */
export function githubCorrectionUrl(pageUrl, title) {
  const params = { template: 'correction.yml' };
  if (title) params.title = `[Correction] ${title}`;
  if (pageUrl) params.page = pageUrl;
  return GITHUB_CORRECTION + '?' + new URLSearchParams(params).toString();
}

/** Where the "Report an error" button goes for a page. */
export function reportUrl(pageUrl, title) {
  if (!REPORT_FORM_ENABLED) return githubCorrectionUrl(pageUrl, title);
  return '/report/?' + new URLSearchParams({ page: pageUrl, title }).toString();
}
