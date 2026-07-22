// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { getSiteUrl } from './src/lib/seo.ts';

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
