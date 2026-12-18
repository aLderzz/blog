import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** Prefix a site-relative path with the configured base. */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

/**
 * Published posts, newest first. Drafts appear only in dev.
 * Same-day posts need a time in `date` (e.g. 2026-12-18T14:30:00Z) to sort correctly;
 * if two still tie, the order falls back to the filename so it never flips between builds.
 */
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Rough reading time from the raw markdown. */
export function readingTime(body = ''): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** A slug a shell would accept, for the unit name in the stats box. */
export function unitName(id: string): string {
  return id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
}
