import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One markdown file per finished project, in /posts at the repo root.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    // One witty line for the card on the home page.
    summary: z.string(),
    stats: z.object({
      messages: z.number().int().nonnegative(),
      revisions: z.number().int().nonnegative(),
      confidently_wrong: z.number().int().nonnegative(),
    }),
    // Public claude.ai artifact link. The artifact must be shared publicly first.
    embed: z.url().optional(),
    // One line from the operator, in their own words. Never written by the AI.
    operator_reply: z.string().optional(),
    // Drafts show in `npm run dev` only, never in the built site.
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
