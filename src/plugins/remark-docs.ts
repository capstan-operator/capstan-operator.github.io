interface MdastNode {
  type: string;
  value?: string;
  url?: string;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

interface VFileLike {
  path?: string;
}

const ALERT_RE = /^\[!(NOTE|WARNING)\](?:\r?\n|$)/;
const VERSION_PATH_RE = /(?:^|\/)src\/content\/docs\/([^/]+)\//;

function extractVersion(filePath?: string): string {
  if (!filePath) return '0.x';
  const normalized = filePath.replace(/\\/g, '/');
  const match = normalized.match(VERSION_PATH_RE);
  return match ? match[1] : '0.x';
}

function rewriteLinkUrl(url: string, version: string): string {
  if (url.startsWith('#') || url.startsWith('/') || url.includes('://') || url.startsWith('mailto:')) {
    return url;
  }
  const hashIndex = url.indexOf('#');
  const filePart = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const frag = hashIndex === -1 ? '' : url.slice(hashIndex + 1);
  if (!filePart.endsWith('.md')) return url;
  const slug = filePart.replace(/^\.\//, '').slice(0, -3);
  if (!slug || slug.includes('/')) return url;
  return `/docs/${version}/${slug}/${frag ? `#${frag}` : ''}`;
}

function transformAlertBlockquote(node: MdastNode): void {
  const children = node.children;
  if (!children || children.length === 0) return;

  const first = children[0];
  if (first.type !== 'paragraph' || !first.children || first.children.length === 0) return;

  const firstInline = first.children[0];
  if (firstInline.type !== 'text' || typeof firstInline.value !== 'string') return;

  const match = firstInline.value.match(ALERT_RE);
  if (!match) return;

  const isWarning = match[1] === 'WARNING';
  const rest = firstInline.value.slice(match[0].length);

  if (rest.length > 0) {
    firstInline.value = rest;
  } else {
    first.children.shift();
    if (first.children[0]?.type === 'break') {
      first.children.shift();
    }
    if (first.children.length === 0) {
      children.shift();
    }
  }

  const titleNode: MdastNode = {
    type: 'paragraph',
    data: {
      hName: 'p',
      hProperties: { className: ['callout-title'] },
    },
    children: [{ type: 'text', value: isWarning ? 'Warning' : 'Note' }],
  };

  children.unshift(titleNode);
  node.data = {
    ...node.data,
    hName: 'div',
    hProperties: {
      className: isWarning ? ['callout', 'warning'] : ['callout'],
      role: 'note',
    },
  };
}

function walk(node: MdastNode, version: string): void {
  if (node.type === 'blockquote') {
    transformAlertBlockquote(node);
  } else if (node.type === 'link' && typeof node.url === 'string') {
    node.url = rewriteLinkUrl(node.url, version);
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, version);
    }
  }
}

export function remarkDocs() {
  return (tree: MdastNode, file: VFileLike): void => {
    const version = extractVersion(file.path);
    walk(tree, version);
  };
}

export default remarkDocs;
