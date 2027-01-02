// Share-preview images: /og/site.png, /og/posts/<id>.png and /og/ramblings/<id>.png.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, getRamblings, isoDate } from '../../lib';
import { renderOg, SITE_CARD, type OgCard } from '../../og';

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  const ramblings = await getRamblings();
  return [
    { params: { slug: 'site' }, props: { card: SITE_CARD } },
    ...posts.map((p) => ({
      params: { slug: `posts/${p.id}` },
      props: {
        card: {
          path: `~/projects/${p.id}.md`,
          command: `less ~/projects/${p.id}.md`,
          title: p.data.title,
          summary: p.data.summary,
          date: isoDate(p.data.date),
          tags: p.data.tags,
        } satisfies OgCard,
      },
    })),
    ...ramblings.map((r) => ({
      params: { slug: `ramblings/${r.id}` },
      props: {
        card: {
          path: '/var/log/ramblings',
          command: `tail -f /var/log/ramblings`,
          title: r.data.title,
          summary: r.data.summary,
          date: isoDate(r.data.date),
          tags: r.data.tags,
          badge: r.data.format,
        } satisfies OgCard,
      },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderOg((props as { card: OgCard }).card), {
    headers: { 'Content-Type': 'image/png' },
  });
