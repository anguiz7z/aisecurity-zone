// The book's chapter-to-chapter cross-reference graph, built once per build from
// the prose itself. Every "[II.2 · ...](/context/prompt-injection/)" link between
// two numbered chapters is an edge; the weight is how many times it is cited.
// Nothing here is hand-maintained, so the footer it feeds cannot drift.
import { getCollection } from 'astro:content';
import { CHAPTERS } from '../nav.mjs';

type Weights = Map<string, number>;
type Graph = { out: Map<string, Weights>; inc: Map<string, Weights> };

// Markdown `](/slug/)` and HTML `href="/slug/"`, anchors ignored.
const LINK = /(?:\]\(|href=")\/([a-z0-9][a-z0-9\-\/]*?)\/?(?:#[^)"]*)?[)"]/g;
const chapters = CHAPTERS as Record<string, { num: string | null }>;
const isChapter = (slug: string) => Boolean(chapters[slug]?.num);

let cache: Promise<Graph> | undefined;

export function xrefGraph(): Promise<Graph> {
  cache ??= (async () => {
    const out = new Map<string, Weights>();
    const inc = new Map<string, Weights>();
    const bump = (g: Map<string, Weights>, a: string, b: string) => {
      if (!g.has(a)) g.set(a, new Map());
      const w = g.get(a)!;
      w.set(b, (w.get(b) ?? 0) + 1);
    };
    for (const doc of await getCollection('docs')) {
      if (!isChapter(doc.slug)) continue;
      for (const m of doc.body.matchAll(LINK)) {
        const to = m[1];
        if (to === doc.slug || !isChapter(to)) continue;
        bump(out, doc.slug, to);
        bump(inc, to, doc.slug);
      }
    }
    return { out, inc };
  })();
  return cache;
}
