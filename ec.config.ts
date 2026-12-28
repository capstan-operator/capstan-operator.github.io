import { defineEcConfig, type ExpressiveCodePlugin } from 'astro-expressive-code';
import type { Element, ElementContent } from 'astro-expressive-code/hast';

function extractText(node: ElementContent | null | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (node.type === 'element' && Array.isArray(node.children)) {
    return node.children.map(extractText).join('');
  }
  return '';
}

function findByClass(node: ElementContent | null | undefined, cls: string): Element | null {
  if (!node || node.type !== 'element') return null;
  const classes = node.properties?.className;
  if (Array.isArray(classes) && classes.includes(cls)) return node;
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const hit = findByClass(child, cls);
      if (hit) return hit;
    }
  }
  return null;
}

const docsHeaderPlugin: ExpressiveCodePlugin = {
  name: 'capstan-docs-header',
  hooks: {
    postprocessRenderedBlock({ codeBlock, renderData }) {
      if (codeBlock.props.frame === 'none') return;
      const ast = renderData.blockAst;
      if (!ast || ast.type !== 'element' || !Array.isArray(ast.children)) return;

      const pre = ast.children.find(
        (child): child is Element => child.type === 'element' && child.tagName === 'pre',
      );
      if (!pre) return;

      const titleEl = findByClass(ast, 'title');
      const extracted = extractText(titleEl).trim();
      const lang = codeBlock.language && codeBlock.language !== 'plaintext' ? codeBlock.language : 'text';
      const title = extracted || lang;

      ast.properties = { ...ast.properties, className: ['frame'] };
      ast.children = [
        {
          type: 'element',
          tagName: 'figcaption',
          properties: { className: ['doc-code-head'] },
          children: [
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['code-title'] },
              children: [{ type: 'text', value: title }],
            },
            {
              type: 'element',
              tagName: 'button',
              properties: {
                type: 'button',
                className: ['copy'],
                'data-copy': codeBlock.code,
                'aria-label': 'Copy code',
              },
              children: [
                {
                  type: 'element',
                  tagName: 'span',
                  properties: { className: ['swap'], 'aria-hidden': 'true' },
                  children: [
                    {
                      type: 'element',
                      tagName: 'span',
                      properties: { className: ['swap-from'] },
                      children: [{ type: 'text', value: 'Copy' }],
                    },
                    {
                      type: 'element',
                      tagName: 'span',
                      properties: { className: ['swap-to'] },
                      children: [{ type: 'text', value: 'Copied' }],
                    },
                  ],
                },
              ],
            },
          ],
        },
        pre,
      ];
    },
  },
};

export default defineEcConfig({
  themes: ['github-light', 'github-dark'],
  themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
  plugins: [docsHeaderPlugin],
  defaultProps: {
    frame: 'code',
  },
  styleOverrides: {
    borderRadius: '0px',
    borderWidth: '1px',
    borderColor: 'var(--hairline)',
    codeFontFamily: 'var(--mono)',
    codeFontSize: '13px',
    codeLineHeight: '1.7',
    codeBackground: 'var(--bg-elevated)',
    uiFontFamily: 'var(--mono)',
    uiFontSize: '12px',
    frames: {
      frameBoxShadowCssValue: 'none',
      editorTabBarBackground: 'var(--bg-subtle)',
      editorActiveTabBackground: 'var(--bg-subtle)',
      editorActiveTabIndicatorBottomColor: 'transparent',
      editorActiveTabIndicatorTopColor: 'transparent',
      editorTabBarBorderBottomColor: 'var(--rule)',
      terminalTitlebarBackground: 'var(--bg-subtle)',
      terminalTitlebarBorderBottomColor: 'var(--rule)',
      terminalBackground: 'var(--bg-elevated)',
    },
  },
});
