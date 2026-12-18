import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Rambling = CollectionEntry<'ramblings'>;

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

/** Published ramblings, newest first. Drafts appear only in dev. */
export async function getRamblings(): Promise<Rambling[]> {
  const all = await getCollection('ramblings', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export interface TagEntry {
  tag: string;
  posts: Post[];
  ramblings: Rambling[];
}

/**
 * Every tag used by a published post or rambling, with what carries it.
 * Most used first, then alphabetical.
 */
export async function getTags(): Promise<TagEntry[]> {
  const [posts, ramblings] = await Promise.all([getPosts(), getRamblings()]);
  const map = new Map<string, TagEntry>();
  const entry = (tag: string) => map.get(tag) ?? map.set(tag, { tag, posts: [], ramblings: [] }).get(tag)!;
  for (const p of posts) for (const t of new Set(p.data.tags)) entry(t).posts.push(p);
  for (const r of ramblings) for (const t of new Set(r.data.tags)) entry(t).ramblings.push(r);
  const count = (e: TagEntry) => e.posts.length + e.ramblings.length;
  return [...map.values()].sort((a, b) => count(b) - count(a) || a.tag.localeCompare(b.tag));
}

/** Link to a tag's page. */
export function tagUrl(tag: string): string {
  return url(`tags/${encodeURIComponent(tag)}/`);
}

/** Whole days between two dates, counted in London time. */
export function daysBetween(from: Date, to: Date): number {
  const day = (d: Date) => {
    const [y, m, dd] = d.toLocaleDateString('en-CA', { timeZone: 'Europe/London' }).split('-').map(Number);
    return Date.UTC(y, m - 1, dd);
  };
  return Math.max(0, Math.round((day(to) - day(from)) / 86_400_000));
}

/** A fake `uptime` line: the publish time in London, the mood, and the load average. */
export function uptimeLine(date: Date, uptime: string, load: [number, number, number]): string {
  const time = date.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour12: false });
  return ` ${time} up ${uptime},  1 user,  load average: ${load.map((n) => n.toFixed(2)).join(', ')}`;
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
