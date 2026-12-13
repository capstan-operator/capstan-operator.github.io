import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    group: z.string(),
    version: z.string(),
    slug: z.string(),
    order: z.number(),
  }),
});

export const collections = { docs };
