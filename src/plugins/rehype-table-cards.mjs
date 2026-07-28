// Marks tables that are really lists of records, and labels their cells.
//
// Some tables in this book carry 400-character cells across five columns. That
// is prose wearing a table's clothes: it cannot be read on a phone, and it does
// not fit on a laptop either - the widest one wants 1215px against a 767px
// column. Widening the page does not fix it, because the problem is the shape.
//
// This copies each column header onto its own cells as `data-label` and tags the
// table with `data-records` when its longest cell crosses the threshold. CSS then
// restacks only the tagged ones into labelled cards. Tables of short values -
// the cheat sheet, the risk-ID index - are untouched and stay tables.

const LONG_CELL = 120; // characters in one cell before a table stops being a table

const text = (node) => {
  if (node.type === 'text') return node.value;
  if (node.children) return node.children.map(text).join('');
  return '';
};

const findAll = (node, tagName, out = []) => {
  if (node.type === 'element' && node.tagName === tagName) out.push(node);
  for (const child of node.children ?? []) findAll(child, tagName, out);
  return out;
};

// The generated risk-ID index is exempt. Its cells are long, but they are lists
// of links scanned down the ID column, not paragraphs read across - as 71 stacked
// cards it would be far worse than one grid. On a phone it keeps the horizontal
// scroll with its sticky ID column.
const EXEMPT = /reference[\\/]by-id\.mdx?$/;

export default function rehypeTableCards() {
  return (tree, file) => {
    if (file?.path && EXEMPT.test(file.path)) return;
    let tagged = 0;
    for (const table of findAll(tree, 'table')) {
      const headers = findAll(table, 'th').map((th) => text(th).trim());
      const rows = findAll(table, 'tr').filter((tr) => findAll(tr, 'td').length > 0);
      if (!headers.length || !rows.length) continue;

      let longest = 0;
      for (const row of rows) {
        const cells = findAll(row, 'td');
        cells.forEach((td, i) => {
          const value = text(td).trim();
          longest = Math.max(longest, value.length);
          // The label is what the header said, so a stacked card still explains
          // which column each value came from.
          if (headers[i]) {
            td.properties = td.properties ?? {};
            td.properties['data-label'] = headers[i];
          }
        });
      }

      if (longest > LONG_CELL) {
        table.properties = table.properties ?? {};
        table.properties['data-records'] = '';
        tagged++;
      }
    }
    if (tagged && process.env.PB_VERBOSE) {
      console.log(`  ${file?.path ?? '?'}: ${tagged} table(s) restacked as records`);
    }
  };
}
