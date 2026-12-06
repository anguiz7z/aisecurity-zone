// "Report an error" form settings, shared by src/components/PageActions.astro
// (the button on every page) and src/pages/report.astro (the form itself).
//
// Readers on corporate laptops often cannot sign in to GitHub, so the report
// button opens a short form on this site instead of a GitHub issue. The form
// posts to Formspree (https://formspree.io), which emails each report to the
// maintainer. Nothing else on the site talks to Formspree, and no Formspree
// script is loaded: the page sends the form with its own few lines of fetch().
//
// REPORT_FORM_ID is the ID from the Formspree dashboard: the part after /f/ in
// https://formspree.io/f/<id>. It is public by design - it sits in the page's
// HTML - so it is not a secret and belongs in the repository.
//
// Leave it empty and nothing changes for readers: the button keeps opening the
// GitHub Correction issue form, and /report/ points there too.
//
// Formspree form settings this code expects (in the Formspree dashboard):
//   - reCAPTCHA: off. Sends from fetch() cannot show a CAPTCHA, and Google's
//     reCAPTCHA would be the only tracking script on the site.
//   - Restrict to domain: aisecurity.zone.
// Spam protection is the `_gotcha` honeypot field plus Formspree's own filter.
export const REPORT_FORM_ID = '';

if (REPORT_FORM_ID && !/^[A-Za-z0-9]+$/.test(REPORT_FORM_ID)) {
  throw new Error(`REPORT_FORM_ID must be letters and digits only, got "${REPORT_FORM_ID}"`);
}

export const REPORT_ENDPOINT = REPORT_FORM_ID ? `https://formspree.io/f/${REPORT_FORM_ID}` : '';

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
  if (!REPORT_ENDPOINT) return githubCorrectionUrl(pageUrl, title);
  return '/report/?' + new URLSearchParams({ page: pageUrl, title }).toString();
}
