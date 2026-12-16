// RSS feed for the weekly brief: https://aisecurity.zone/newsletter/rss.xml
// Built by hand rather than with a feed package: it is one small XML file, and
// every value written into it goes through xml().
import { getCollection } from 'astro:content';
import { briefDate, xml } from '../../lib/briefs.mjs';

export async function GET(context) {
  const site = String(context.site).replace(/\/$/, '');
  const issues = (await getCollection('docs'))
    .map((e) => ({ e, date: briefDate(e.id) }))
    .filter((x) => x.date)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 52);

  const items = issues
    .map(({ e, date }) => {
      const url = `${site}/${e.id}/`;
      return [
        '    <item>',
        `      <title>${xml(e.data.title)}</title>`,
        `      <link>${xml(url)}</link>`,
        `      <guid isPermaLink="true">${xml(url)}</guid>`,
        `      <pubDate>${date.toUTCString()}</pubDate>`,
        `      <description>${xml(e.data.description)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>AI Security Playbook - weekly brief</title>',
    `    <link>${site}/newsletter/</link>`,
    `    <atom:link href="${site}/newsletter/rss.xml" rel="self" type="application/rss+xml" />`,
    '    <description>What changed in AI security this week, each item checked at its primary source.</description>',
    '    <language>en</language>',
    issues[0] ? `    <lastBuildDate>${issues[0].date.toUTCString()}</lastBuildDate>` : '',
    items,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((l) => l !== '')
    .join('\n');

  return new Response(body + '\n', { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
