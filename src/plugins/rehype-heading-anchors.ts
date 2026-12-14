interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const LINKED_HEADINGS = new Set(['h2', 'h3', 'h4']);

function anchorFor(id: string): HastNode {
  return {
    type: 'element',
    tagName: 'a',
    properties: {
      className: ['heading-anchor'],
      href: `#${id}`,
      ariaLabel: 'Link to this section',
      dataPagefindIgnore: '',
    },
    children: [{ type: 'text', value: '#' }],
  };
}

function walk(node: HastNode): void {
  for (const child of node.children ?? []) {
    const id = child.properties?.id;
    if (child.type === 'element' && LINKED_HEADINGS.has(child.tagName ?? '') && typeof id === 'string') {
      child.children = [...(child.children ?? []), anchorFor(id)];
      continue;
    }
    walk(child);
  }
}

export default function rehypeHeadingAnchors() {
  return (tree: HastNode) => walk(tree);
}
