import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve } from 'node:path';
import { parse } from 'yaml';
import { getSiteUrl, resolveCanonicalUrl } from '../src/lib/seo.ts';
import { renderSocialCardPng } from '../src/lib/social/card.ts';
import {
	createShareKit,
	shareKitFilename,
	shareKitMarkdown,
} from '../src/lib/social/share-kit.ts';

const root = process.cwd();
const writingDirectory = resolve(root, 'src/content/writing');
const distDirectory = resolve(root, 'dist');
const outputDirectory = resolve(distDirectory, 'share-kit');
const defaultCardPath = resolve(root, 'public/social/default.png');

interface AuthoredWriting {
	id: string;
	title: string;
	description: string;
	socialDescription?: string;
	kind: 'field-note' | 'project-journal' | 'design-essay';
	status: string;
}

async function listWritingFiles(directory: string): Promise<string[]> {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = await Promise.all(
		entries.map((entry) => {
			const path = resolve(directory, entry.name);
			return entry.isDirectory() ? listWritingFiles(path) : Promise.resolve([path]);
		}),
	);
	return files.flat().filter((path) => ['.md', '.mdx'].includes(extname(path)));
}

function parseFrontmatter(source: string, path: string): Record<string, unknown> {
	const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) throw new Error(`${path} has no YAML frontmatter.`);
	const value = parse(match[1]);
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error(`${path} frontmatter must be an object.`);
	}
	return value as Record<string, unknown>;
}

async function publishedWriting(): Promise<AuthoredWriting[]> {
	const entries = await Promise.all(
		(await listWritingFiles(writingDirectory)).map(async (path) => {
			const data = parseFrontmatter(await readFile(path, 'utf8'), path);
			const id = relative(writingDirectory, path).replace(/\\/g, '/').replace(/\.(?:md|mdx)$/, '');
			return { id, ...data } as unknown as AuthoredWriting;
		}),
	);
	return entries.filter(({ status }) => status === 'published').sort((left, right) => left.id.localeCompare(right.id));
}

async function writeIfChanged(path: string, value: string | Buffer) {
	const current = await readFile(path).catch(() => undefined);
	const next = typeof value === 'string' ? Buffer.from(value) : value;
	if (current?.equals(next)) return;
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, next);
}

async function main() {
	await writeIfChanged(defaultCardPath, await renderSocialCardPng({}));

	const relativeOutput = relative(distDirectory, outputDirectory);
	if (relativeOutput.startsWith('..') || relativeOutput === '') {
		throw new Error('Share-kit output must stay inside dist/.');
	}
	await rm(outputDirectory, { recursive: true, force: true });
	await mkdir(outputDirectory, { recursive: true });

	const site = getSiteUrl();
	const manifestEntries = [];
	for (const entry of await publishedWriting()) {
		const canonicalUrl = resolveCanonicalUrl(`/writing/${entry.id}/`, site);
		const kit = createShareKit(entry, canonicalUrl);
		const filename = shareKitFilename(entry.id);
		await writeFile(resolve(outputDirectory, `${filename}.json`), `${JSON.stringify(kit, null, 2)}\n`);
		await writeFile(resolve(outputDirectory, `${filename}.md`), shareKitMarkdown(kit));
		manifestEntries.push({ id: entry.id, filename, canonicalUrl });
	}

	await writeFile(
		resolve(outputDirectory, 'manifest.json'),
		`${JSON.stringify({ publishingMode: 'manual', entries: manifestEntries }, null, 2)}\n`,
	);
	console.log(`Generated ${manifestEntries.length} manual share-kit entries.`);
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
});
