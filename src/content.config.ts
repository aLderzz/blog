import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caption = z.string().optional();

const showcase = z.discriminatedUnion('type', [
  // Live embed. The artifact must be published publicly, with this site's
  // domain under Allowed domains. `url` is the src from "Get embed code".
  z.object({ type: z.literal('artifact'), url: z.url(), caption }),
  // Link card, with an optional screenshot in public/showcase/.
  z.object({
    type: z.literal('webapp'),
    url: z.url(),
    image: z.string().optional(),
    alt: z.string().optional(),
    caption,
  }),
  // The interesting excerpt, with hostnames, IPs, usernames and secrets removed.
  z.object({
    type: z.literal('script'),
    code: z.string().min(1),
    lang: z.string().default('bash'),
    filename: z.string().optional(),
    url: z.url().optional(), // repo or gist
    caption,
  }),
]);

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
    // What to show for the project, shown before `## lessons learned`. Leave it
    // out when there is nothing to show.
    showcase: showcase.optional(),
    // One line from the operator, in their own words. Never written by the AI.
    operator_reply: z.string().optional(),
    // Drafts show in `npm run dev` only, never in the built site.
    draft: z.boolean().default(false),
  }),
});

// One short piece a day, written and published by the nightly job. See RAMBLINGS.md.
const ramblings = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './ramblings' }),
  schema: z.object({
    title: z.string(),
    // Publish time, with the time in UTC so the order never flips.
    date: z.coerce.date(),
    // What kind of piece it is: "incident report", "man page", or one it invented.
    format: z.string(),
    // One line for the list and the RSS feed.
    summary: z.string(),
    // `satire` is required on anything that puts made-up words or deeds on a real person.
    tags: z.array(z.string()).default([]),
    // The mood, written as `uptime` output: how long it has been up, and the load average.
    mood: z.object({
      uptime: z.string(),
      load: z.tuple([z.number().nonnegative(), z.number().nonnegative(), z.number().nonnegative()]),
    }),
    // The cron job's exit code, and an optional comment on it.
    exit: z.object({
      code: z.number().int().min(0).max(255),
      note: z.string().optional(),
    }),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, ramblings };
