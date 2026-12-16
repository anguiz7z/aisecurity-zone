// Weekly briefs live at src/content/docs/newsletter/YYYY-MM-DD.md. The date in
// the file name is the issue date; nothing else marks a page as an issue.
const ISSUE = /^newsletter\/(\d{4})-(\d{2})-(\d{2})$/;

/** The issue date for a docs entry id, or null if the entry is not an issue. */
export function briefDate(id) {
  const m = ISSUE.exec(id);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 1, 0, 0));
  // Reject impossible dates (2026-02-31) instead of letting them roll over.
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
}

/** Text safe to place inside an XML element. */
export const xml = (s) =>
  String(s ?? '')
    .replace(/[^\x09\x0A\x0D\x20-퟿-�]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
