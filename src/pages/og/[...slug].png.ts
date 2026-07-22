import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { formatTaxonomyLabel, toTaxonomySlug } from '../../lib/content/taxonomy';
import { resolveCanonicalUrl } from '../../lib/seo';
import { getSocialCardMetadata, renderSocialCardPng } from '../../lib/social/card';
import { SITE } from '../../lib/site';

interface CardProps extends Record<string, unknown> {
	title: string;
	description: string;
	canonicalPath: string;
}

const CORE_CARDS: Array<{ slug: string; props: CardProps }> = [
	{
		slug: 'home',
		props: { title: SITE.title, description: SITE.description, canonicalPath: '/' },
	},
	{
		slug: 'about',
		props: {
			title: 'About James Muriuki',
			description: 'A narrative profile of a Rust developer learning in public through systems work.',
			canonicalPath: '/about/',
		},
	},
	{
		slug: 'now',
		props: {
			title: 'Now',
			description: 'Current work, active technical questions, and near-term direction.',
			canonicalPath: '/now/',
		},
	},
	{
		slug: 'writing',
		props: {
			title: 'Writing',
			description: 'Field notes, project journals, and design essays about Rust systems.',
			canonicalPath: '/writing/',
		},
	},
	{
		slug: 'projects',
		props: {
			title: 'Projects as investigations',
			description: 'Personal Rust projects presented through questions, evidence, and open boundaries.',
			canonicalPath: '/projects/',
		},
	},
	{
		slug: 'projects/open-source',
		props: {
			title: 'Upstream work, with context',
			description: 'A repository-led record of verified upstream pull requests and their outcomes.',
			canonicalPath: '/projects/open-source/',
		},
	},
];

export const getStaticPaths: GetStaticPaths = async () => {
	const writing = (await getCollection('writing')).filter(({ data }) => data.status === 'published');
	const topics = new Set(writing.flatMap(({ data }) => data.topics));
	const series = new Set(writing.flatMap(({ data }) => (data.series ? [data.series] : [])));

	return [
		...CORE_CARDS.map(({ slug, props }) => ({ params: { slug }, props })),
		...writing.map((entry) => ({
			params: { slug: `writing/${entry.id}` },
			props: {
				title: entry.data.title,
				description: entry.data.socialDescription ?? entry.data.description ?? SITE.description,
				canonicalPath: `/writing/${entry.id}/`,
			},
		})),
		...[...topics].map((topic) => ({
			params: { slug: `tags/${toTaxonomySlug(topic)}` },
			props: {
				title: `Writing about ${formatTaxonomyLabel(topic)}`,
				description: `Published writing filed under ${formatTaxonomyLabel(topic)}.`,
				canonicalPath: `/tags/${toTaxonomySlug(topic)}/`,
			},
		})),
		...[...series].map((name) => ({
			params: { slug: `series/${toTaxonomySlug(name)}` },
			props: {
				title: formatTaxonomyLabel(name),
				description: `An ordered writing series: ${formatTaxonomyLabel(name)}.`,
				canonicalPath: `/series/${toTaxonomySlug(name)}/`,
			},
		})),
	];
};

export const GET: APIRoute<CardProps> = async ({ props, site }) => {
	const canonicalUrl = resolveCanonicalUrl(props.canonicalPath, site ?? 'https://portfolio.local/');
	let fallback = false;
	let png: Buffer;
	try {
		png = await renderSocialCardPng({ ...props, canonicalUrl });
	} catch (error) {
		fallback = true;
		console.warn(`Social card failed for ${props.canonicalPath}; using the branded default.`, error);
		png = await renderSocialCardPng(getSocialCardMetadata());
	}

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
			'X-Social-Card-Fallback': String(fallback),
		},
	});
};
