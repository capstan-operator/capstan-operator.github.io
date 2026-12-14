import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import pagefind from 'astro-pagefind';
import ecConfig from './ec.config.ts';
import remarkDocs from './src/plugins/remark-docs.ts';
import rehypeHeadingAnchors from './src/plugins/rehype-heading-anchors.ts';

const ecConfigPath = fileURLToPath(new URL('./ec.config.ts', import.meta.url));

export default defineConfig({
  site: 'https://capstan-operator.github.io',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkDocs],
      rehypePlugins: [rehypeHeadingIds, rehypeHeadingAnchors],
    }),
  },
  integrations: [
    expressiveCode({
      customConfigPreprocessors: {
        preprocessAstroIntegrationConfig: () => ecConfig,
        preprocessComponentConfig: `import ecConfig from ${JSON.stringify(ecConfigPath)}; export default () => ecConfig;`,
      },
    }),
    mdx(),
    react(),
    sitemap({ filter: (page) => new URL(page).pathname !== '/docs/' && !page.endsWith('/404/') }),
    pagefind(),
  ],
});
