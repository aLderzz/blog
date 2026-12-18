import rss from '@astrojs/rss';
import { getPosts } from '../lib';
import { SITE_TITLE, TAGLINE } from '../consts';

export async function GET(context) {
  const posts = (await getPosts()).filter((p) => !p.data.draft);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: SITE_TITLE,
    description: TAGLINE,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      categories: post.data.tags,
      link: `${base}/posts/${post.id}/`,
    })),
    customData: '<language>en-gb</language>',
  });
}
