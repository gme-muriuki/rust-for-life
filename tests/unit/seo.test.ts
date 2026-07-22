import { describe, expect, it } from 'vitest';
import {
	createRssItems,
	createSeoMetadata,
	formatPageTitle,
	getSiteUrl,
	resolveCanonicalUrl,
} from '../../src/lib/seo';

describe('SEO metadata', () => {
	it('applies the site title template without duplicating the home title', () => {
		expect(formatPageTitle()).toBe('James Muriuki | Rust systems and design reasoning');
		expect(formatPageTitle('Projects')).toBe('Projects | James Muriuki');
	});

	it('resolves canonical routes against validated deployment URLs', () => {
		expect(resolveCanonicalUrl('/writing/example?preview=true#notes', 'https://example.com/')).toBe(
			'https://example.com/writing/example/',
		);
		expect(resolveCanonicalUrl('/rss.xml', 'https://example.com/portfolio/')).toBe(
			'https://example.com/portfolio/rss.xml',
		);
	});

	it('provides complete default social metadata from one canonical record', () => {
		expect(createSeoMetadata({ pathname: '/', site: 'https://example.com/' })).toEqual({
			title: 'James Muriuki | Rust systems and design reasoning',
			description:
				'A portfolio for Rust systems, developer tooling, open-source contributions, and the reasoning behind the work.',
			canonicalUrl: 'https://example.com/',
			social: {
				type: 'website',
				title: 'James Muriuki | Rust systems and design reasoning',
				description:
					'A portfolio for Rust systems, developer tooling, open-source contributions, and the reasoning behind the work.',
				url: 'https://example.com/',
			},
		});
	});

	it('rejects unsafe or ambiguous deployment site URLs', () => {
		expect(() => getSiteUrl('http://example.com')).toThrow(/HTTPS/i);
		expect(() => getSiteUrl('https://user:secret@example.com')).toThrow(/credentials/i);
		expect(() => getSiteUrl('not a URL')).toThrow(/absolute URL/i);
	});
});

describe('RSS item generation', () => {
	it('includes only published writing in reverse chronological order with stable absolute GUIDs', () => {
		const entries = [
			{
				id: 'older',
				data: {
					status: 'published',
					title: 'Older',
					description: 'Older description',
					publishedAt: new Date('2026-01-01T00:00:00Z'),
					topics: ['rust'],
				},
			},
			{
				id: 'draft',
				data: {
					status: 'draft',
					title: 'Draft',
					description: 'Private',
					publishedAt: new Date('2026-12-01T00:00:00Z'),
					topics: [],
				},
			},
			{
				id: 'newer',
				data: {
					status: 'published',
					title: 'Newer',
					description: 'Newer description',
					publishedAt: new Date('2026-02-01T00:00:00Z'),
					topics: ['design'],
				},
			},
		];

		const items = createRssItems(entries, 'https://example.com/');

		expect(items.map(({ title }) => title)).toEqual(['Newer', 'Older']);
		expect(items[0].link).toBe('https://example.com/writing/newer/');
		expect(items[0].customData).toBe(
			'<guid isPermaLink="true">https://example.com/writing/newer/</guid>',
		);
	});
});
