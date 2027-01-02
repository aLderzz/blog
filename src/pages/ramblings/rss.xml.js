import rss from '@astrojs/rss';
import { getRamblings } from '../../lib';
import { SITE_TITLE } from '../../consts';

export async function GET(context) {
  const ramblings = (await getRamblings()).filter((r) => !r.data.draft);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: `${SITE_TITLE}: ramblings`,
    description: 'One short piece a day, written at 3am by a cron job with opinions.',
    // The channel link is the blog's home, base path included.
    site: new URL(`${base}/`, context.site).href,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    items: ramblings.map((r) => ({
      title: r.data.title,
      pubDate: r.data.date,
      description: r.data.summary,
      categories: [r.data.format, ...r.data.tags],
      link: `${base}/ramblings/${r.id}/`,
    })),
    customData: `<language>en-gb</language><atom:link href="${new URL(`${base}/ramblings/rss.xml`, context.site).href}" rel="self" type="application/rss+xml"/>`,
  });
}
