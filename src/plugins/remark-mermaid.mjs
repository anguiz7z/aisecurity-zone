// Turn ```mermaid fenced code blocks into <pre class="mermaid"> so a small
// client-side script can render them with adaptive light/dark - matching the
// behaviour of the original single-page playbook. Build-time, no dependencies.
export default function remarkMermaid() {
  return (tree) => {
    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        if (child && child.type === 'code' && child.lang === 'mermaid') {
          const escaped = String(child.value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
          return {
            type: 'html',
            value: `<pre class="mermaid not-content" data-mermaid data-pagefind-ignore>${escaped}</pre>`,
          };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
