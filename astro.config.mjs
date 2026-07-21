// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const DEFAULT_SITE_URL = 'https://portfolio.local';

function getSiteUrl(value = process.env.SITE_URL) {
	let site;

	try {
		site = new URL(value ?? DEFAULT_SITE_URL);
	} catch {
		throw new Error('SITE_URL must be a valid absolute URL.');
	}

	if (site.protocol !== 'https:') {
		throw new Error('SITE_URL must use HTTPS.');
	}

	if (site.username || site.password || site.search || site.hash) {
		throw new Error('SITE_URL must not contain credentials, a query, or a fragment.');
	}

	return site.href;
}

// https://astro.build/config
export default defineConfig({
	site: getSiteUrl(),
	output: 'static',
	trailingSlash: 'always',
	integrations: [mdx(), sitemap()],
	vite: {
		plugins: [tailwindcss()],
	},
});
