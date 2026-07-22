import { resolve } from 'node:path';
import { validateDistLinks } from '../src/lib/dist-links.ts';

const report = await validateDistLinks(resolve(process.cwd(), 'dist'));

if (report.externalUrls.length > 0) {
	console.log(`Reported ${report.externalUrls.length} external links without making flaky network requests.`);
}

const discoveryFailures = [
	...report.pagesWithoutOneCanonical.map((path) => `${path}: expected exactly one canonical link`),
	...report.pagesWithoutDescription.map((path) => `${path}: missing description metadata`),
];
const linkFailures = report.brokenInternal.map(
	({ from, href, reason }) => `${from} -> ${href}: ${reason}`,
);
const failures = [...discoveryFailures, ...linkFailures];

if (failures.length > 0) {
	throw new Error(`Built-site validation failed:\n${failures.join('\n')}`);
}

console.log(`Validated ${report.pages.length} HTML pages with no broken internal links.`);
