import { readdir, readFile, stat } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';

export interface DistPageReport {
	outputPath: string;
	canonicalCount: number;
	hasDescription: boolean;
	internalLinks: string[];
}

export interface BrokenInternalLink {
	from: string;
	href: string;
	reason: 'missing target' | 'missing fragment';
}

export interface DistLinkReport {
	pages: DistPageReport[];
	pagesWithoutOneCanonical: string[];
	pagesWithoutDescription: string[];
	brokenInternal: BrokenInternalLink[];
	externalUrls: string[];
}

async function listFiles(directory: string): Promise<string[]> {
	const entries = await readdir(directory, { withFileTypes: true });
	const nested = await Promise.all(
		entries.map((entry) => {
			const path = resolve(directory, entry.name);
			return entry.isDirectory() ? listFiles(path) : Promise.resolve([path]);
		}),
	);
	return nested.flat();
}

function outputRoute(distDirectory: string, outputPath: string): string {
	const normalized = relative(distDirectory, outputPath).split(sep).join('/');
	if (normalized === 'index.html') return '/';
	if (normalized.endsWith('/index.html')) return `/${normalized.slice(0, -'index.html'.length)}`;
	return `/${normalized}`;
}

function extractAttributeValues(html: string, attribute: 'href' | 'src'): string[] {
	const values: string[] = [];
	const expression = new RegExp(`\\b${attribute}=["']([^"']+)["']`, 'gi');
	for (const match of html.matchAll(expression)) values.push(match[1]);
	return values;
}

function targetPathForUrl(distDirectory: string, pathname: string): string {
	const decoded = decodeURIComponent(pathname);
	if (decoded.endsWith('/')) return resolve(distDirectory, decoded.slice(1), 'index.html');
	return resolve(distDirectory, decoded.slice(1));
}

function hasFragment(html: string, fragment: string): boolean {
	const decoded = decodeURIComponent(fragment).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return new RegExp(`\\b(?:id|name)=["']${decoded}["']`, 'i').test(html);
}

async function fileExists(path: string): Promise<boolean> {
	try {
		return (await stat(path)).isFile();
	} catch {
		return false;
	}
}

export async function validateDistLinks(distDirectory: string): Promise<DistLinkReport> {
	const files = await listFiles(distDirectory);
	const htmlPaths = files.filter((path) => path.endsWith('.html'));
	const htmlByPath = new Map(await Promise.all(htmlPaths.map(async (path) => [path, await readFile(path, 'utf8')] as const)));
	const canonicalUrls = [...htmlByPath.values()].flatMap((html) =>
		[...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map(
			(match) => match[1],
		),
	);
	const siteOrigin = canonicalUrls[0] ? new URL(canonicalUrls[0]).origin : undefined;
	const brokenInternal: BrokenInternalLink[] = [];
	const externalUrls = new Set<string>();
	const pages: DistPageReport[] = [];

	for (const [outputPath, html] of htmlByPath) {
		const route = outputRoute(distDirectory, outputPath);
		const hrefs = [...extractAttributeValues(html, 'href'), ...extractAttributeValues(html, 'src')];
		const internalLinks: string[] = [];

		for (const href of hrefs) {
			if (/^(?:mailto:|tel:|data:|javascript:)/i.test(href)) continue;
			let target: URL;
			try {
				target = new URL(href, `${siteOrigin ?? 'https://portfolio.local'}${route}`);
			} catch {
				continue;
			}

			if (siteOrigin && target.origin !== siteOrigin) {
				externalUrls.add(target.href);
				continue;
			}

			const normalizedHref = `${target.pathname}${target.hash}`;
			internalLinks.push(normalizedHref);
			const targetPath = targetPathForUrl(distDirectory, target.pathname);
			if (!(await fileExists(targetPath))) {
				brokenInternal.push({ from: route, href: normalizedHref, reason: 'missing target' });
				continue;
			}

			if (target.hash && targetPath.endsWith('.html')) {
				const targetHtml = htmlByPath.get(targetPath) ?? (await readFile(targetPath, 'utf8'));
				if (!hasFragment(targetHtml, target.hash.slice(1))) {
					brokenInternal.push({ from: route, href: normalizedHref, reason: 'missing fragment' });
				}
			}
		}

		const canonicalCount = (
			html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi) ?? []
		).length;
		pages.push({
			outputPath,
			canonicalCount,
			hasDescription: /<meta\b[^>]*\bname=["']description["'][^>]*\bcontent=["'][^"']+["'][^>]*>/i.test(
				html,
			),
			internalLinks: [...new Set(internalLinks)].sort(),
		});
	}

	pages.sort((left, right) => left.outputPath.localeCompare(right.outputPath));
	return {
		pages,
		pagesWithoutOneCanonical: pages
			.filter(({ canonicalCount }) => canonicalCount !== 1)
			.map(({ outputPath }) => outputPath),
		pagesWithoutDescription: pages
			.filter(({ hasDescription }) => !hasDescription)
			.map(({ outputPath }) => outputPath),
		brokenInternal,
		externalUrls: [...externalUrls].sort(),
	};
}
