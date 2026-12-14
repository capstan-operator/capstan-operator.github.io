import { getCollection } from 'astro:content';
import { OGImageRoute } from 'astro-og-canvas';

const entries = await getCollection('docs');

const pages = {
  index: {
    title: 'Kubernetes operator framework for people and coding agents.',
    description:
      'Capstan · Build and test an operator in Go, with tests that run without a Kubernetes cluster.',
  },
  ...Object.fromEntries(
    entries.map((entry) => [
      `docs/${entry.data.version}/${entry.data.slug}`,
      {
        title: entry.data.title,
        description: `${entry.data.group} · Capstan ${entry.data.version} docs`,
      },
    ]),
  ),
};

const inter = (weight: 500 | 600) =>
  `./node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`;

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getSlug: (path) => `${path}.png`,
  getImageOptions: (_path, page) => ({
    title: page.title,
    description: page.description,
    bgGradient: [[253, 253, 252]],
    padding: 72,
    logo: { path: './public/og-logo.png', size: [72] },
    font: {
      title: { color: [33, 32, 28], size: 68, weight: 'SemiBold', families: ['Inter'], lineHeight: 1.1 },
      description: { color: [99, 99, 94], size: 30, weight: 'Medium', families: ['Inter'], lineHeight: 1.4 },
    },
    fonts: [inter(600), inter(500)],
  }),
});
