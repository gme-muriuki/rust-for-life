import { SITE } from './site.ts';

const DEFAULT_SITE_URL = 'https://portfolio.local/';

interface SeoMetadataOptions {
	title?: string;
	description?: string;
	pathname: string;
	site: string | URL;
	type?: 'website' | 'article';
}

interface RssWritingEntry {
	id: string;
	data: {
		status: string;
		title: string;
		description?: string;
		publishedAt?: Date;
		topics: string[];
	};
}

export function getSiteUrl(value = process.env.SITE_URL ?? DEFAULT_SITE_URL): string {
	let site: URL;

	try {
		site = new URL(value);
	} catch {
		throw new Error('SITE_URL must be a valid absolute URL.');
	}

	if (site.protocol !== 'https:') throw new Error('SITE_URL must use HTTPS.');
	if (site.username || site.password) throw new Error('SITE_URL must not contain credentials.');
	if (site.search || site.hash) throw new Error('SITE_URL must not contain a query or fragment.');

	if (!site.pathname.endsWith('/')) site.pathname = `${site.pathname}/`;
	return site.href;
}

export function formatPageTitle(title?: string): string {
	return title?.trim() ? `${title.trim()} | ${SITE.name}` : SITE.title;
}

export function resolveCanonicalUrl(pathname: string, site: string | URL): string {
	const base = new URL(getSiteUrl(String(site)));
	const cleanPath = pathname.split(/[?#]/, 1)[0].replace(/^\/+/, '');
	const lastSegment = cleanPath.split('/').at(-1) ?? '';
	const isFilePath = lastSegment.includes('.');
	const normalizedPath = cleanPath && !isFilePath && !cleanPath.endsWith('/') ? `${cleanPath}/` : cleanPath;

	return new URL(normalizedPath, base).href;
}

export function createSeoMetadata(options: SeoMetadataOptions) {
	const title = formatPageTitle(options.title);
	const description = options.description?.trim() || SITE.description;
	const canonicalUrl = resolveCanonicalUrl(options.pathname, options.site);

	return {
		title,
		description,
		canonicalUrl,
		social: {
			type: options.type ?? ('website' as const),
			title,
			description,
			url: canonicalUrl,
		},
	};
}

export function createRssItems(entries: readonly RssWritingEntry[], site: string | URL) {
	return entries
		.filter(
			(entry): entry is RssWritingEntry & {
				data: RssWritingEntry['data'] & { description: string; publishedAt: Date };
			} =>
				entry.data.status === 'published' &&
				Boolean(entry.data.description?.trim()) &&
				entry.data.publishedAt instanceof Date,
		)
		.toSorted(
			(left, right) =>
				right.data.publishedAt.valueOf() - left.data.publishedAt.valueOf() ||
				left.id.localeCompare(right.id),
		)
		.map((entry) => {
			const canonicalUrl = resolveCanonicalUrl(`/writing/${entry.id}/`, site);
			return {
				title: entry.data.title,
				description: entry.data.description,
				pubDate: entry.data.publishedAt,
				link: canonicalUrl,
				categories: entry.data.topics,
				customData: `<guid isPermaLink="true">${canonicalUrl}</guid>`,
			};
		});
}
