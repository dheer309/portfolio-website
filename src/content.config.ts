import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['**/*.md', '!**/README.md'] }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    icon: z.enum(['folder', 'note', 'plant']).default('folder'),
    featured: z.number().int().positive().optional(),
  }),
});

export const collections = { projects };
