import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const dist = resolve(process.cwd(), 'dist');

describe('built social assets and share kits', () => {
	it('renders branded 1200×630 PNG cards for core pages and the fallback', async () => {
		for (const path of [
			'og/home.png',
			'og/projects.png',
			'og/projects/open-source.png',
			'social/default.png',
		]) {
			const metadata = await sharp(resolve(dist, path)).metadata();
			expect(metadata.format, path).toBe('png');
			expect(metadata.width, path).toBe(1200);
			expect(metadata.height, path).toBe(630);
		}
	});

	it('places an absolute social image on every built HTML page', async () => {
		const home = await readFile(resolve(dist, 'index.html'), 'utf8');
		const projects = await readFile(resolve(dist, 'projects/index.html'), 'utf8');

		expect(home).toContain('<meta property="og:image" content="https://portfolio.local/og/home.png">');
		expect(projects).toContain(
			'<meta property="og:image" content="https://portfolio.local/og/projects.png">',
		);
		expect(home).toContain('<meta name="twitter:card" content="summary_large_image">');
	});

	it('writes a local-only share-kit manifest for every published entry', async () => {
		const manifestPath = resolve(dist, 'share-kit/manifest.json');
		expect((await stat(manifestPath)).isFile()).toBe(true);
		const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {
			publishingMode: string;
			entries: unknown[];
		};

		expect(manifest.publishingMode).toBe('manual');
		expect(manifest.entries).toEqual([]);
	});
});
