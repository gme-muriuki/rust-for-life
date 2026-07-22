import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateDistLinks } from '../../src/lib/dist-links';

describe('built HTML discovery and links', () => {
	it('has one canonical and one useful description on every HTML page', async () => {
		const report = await validateDistLinks(resolve(process.cwd(), 'dist'));

		expect(report.pagesWithoutOneCanonical).toEqual([]);
		expect(report.pagesWithoutDescription).toEqual([]);
	});

	it('contains no broken internal links and reports external links separately', async () => {
		const report = await validateDistLinks(resolve(process.cwd(), 'dist'));

		expect(report.brokenInternal).toEqual([]);
		expect(report.externalUrls.length).toBeGreaterThan(0);
		expect(report.externalUrls.every((url) => url.startsWith('https://'))).toBe(true);
	});

	it('builds a useful branded 404 page', async () => {
		const report = await validateDistLinks(resolve(process.cwd(), 'dist'));
		const notFound = report.pages.find(({ outputPath }) => outputPath.endsWith('404.html'));

		expect(notFound?.internalLinks).toEqual(
			expect.arrayContaining(['/', '/writing/', '/projects/', '/now/']),
		);
	});

	it('ships no analytics adapter when provider configuration is absent', async () => {
		const home = await readFile(resolve(process.cwd(), 'dist/index.html'), 'utf8');
		expect(home).not.toContain('data-analytics-config');
		expect(home).not.toContain('portfolioAnalytics');
	});
});
