import type { APIRoute } from 'astro';
import { resolveCanonicalUrl } from '../lib/seo';

export const GET: APIRoute = ({ site }) => {
	if (!site) throw new Error('robots.txt generation requires a configured Astro site URL.');
	return new Response(
		`User-agent: *\nAllow: /\nSitemap: ${resolveCanonicalUrl('/sitemap-index.xml', site)}\n`,
		{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
	);
};
