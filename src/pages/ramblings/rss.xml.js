import rss from '@astrojs/rss';
import { getRamblings } from '../../lib';
import { SITE_TITLE } from '../../consts';

export async function GET(context) {
  const ramblings = (await getRamblings()).filter((r) => !r.data.draft);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: `${SITE_TITLE}: ramblings`,
    description: 'One short piece a day, written at 3am by a cron job with opinions.',
    site: context.site,
    items: ramblings.map((r) => ({
      title: r.data.title,
      pubDate: r.data.date,
      description: r.data.summary,
      categories: [r.data.format, ...r.data.tags],
      link: `${base}/ramblings/${r.id}/`,
    })),
    customData: '<language>en-gb</language>',
  });
}
