import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { describe, expect, it } from 'vitest';

const dist = resolve(process.cwd(), 'dist');
const parser = new XMLParser({ ignoreAttributes: false });

describe('built discovery documents', () => {
	it('emits a well-formed RSS feed with the configured canonical channel', async () => {
		const source = await readFile(resolve(dist, 'rss.xml'), 'utf8');
		const document = parser.parse(source);

		expect(document.rss['@_version']).toBe('2.0');
		expect(document.rss.channel.title).toBe('James Muriuki — Writing');
		expect(document.rss.channel.link).toBe('https://portfolio.local/');
		expect(source).not.toContain('quwait-design-notes');
	});

	it('emits a valid sitemap index and numbered sitemap', async () => {
		const index = parser.parse(await readFile(resolve(dist, 'sitemap-index.xml'), 'utf8'));
		const sitemap = parser.parse(await readFile(resolve(dist, 'sitemap-0.xml'), 'utf8'));

		expect(index.sitemapindex.sitemap.loc).toBe('https://portfolio.local/sitemap-0.xml');
		expect(sitemap.urlset.url.length).toBeGreaterThanOrEqual(6);
	});

	it('points crawlers to the configured sitemap', async () => {
		const robots = await readFile(resolve(dist, 'robots.txt'), 'utf8');
		expect(robots).toContain('Sitemap: https://portfolio.local/sitemap-index.xml');
	});
});
