import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { createRssItems } from '../lib/seo';
import { SITE } from '../lib/site';

export async function GET(context: { site?: URL }) {
	if (!context.site) throw new Error('RSS generation requires a configured Astro site URL.');
	const writing = await getCollection('writing');

	return rss({
		title: `${SITE.name} — Writing`,
		description: 'Field notes, project journals, and design essays about Rust systems and tooling.',
		site: context.site,
		items: createRssItems(writing, context.site),
		customData: '<language>en-us</language>',
		trailingSlash: true,
	});
}
