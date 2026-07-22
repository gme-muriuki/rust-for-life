import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import {
	parsePullRequestCache,
	refreshPullRequestCache,
	samePullRequestData,
	serializePullRequestCache,
	type PullRequestCache,
} from '../src/lib/github/cache.ts';
import { createGitHubClient } from '../src/lib/github/client.ts';

const root = process.cwd();
const contributionsPath = resolve(root, 'src/content/contributions/repositories.json');
const cachePath = resolve(root, 'src/data/github/pull-requests.json');
const checkOnly = process.argv.includes('--check');

async function readJson(path: string): Promise<unknown> {
	try {
		return JSON.parse(await readFile(path, 'utf8'));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
		throw error;
	}
}

async function main() {
	const contributions = (await readJson(contributionsPath)) as Array<{
		repository: string;
		featuredPullRequests: number[];
	}>;
	if (!Array.isArray(contributions)) throw new Error('Contribution configuration must be an array.');

	const existingCacheValue = await readJson(cachePath);
	let existingCache: PullRequestCache | undefined;
	try {
		existingCache = parsePullRequestCache(existingCacheValue);
	} catch {
		existingCache = undefined;
	}

	const client = createGitHubClient({ token: process.env.GITHUB_TOKEN });
	const result = await refreshPullRequestCache({
		contributions,
		existingCache: existingCacheValue,
		fetchPullRequest: client.fetchPullRequest,
		verifiedAt: new Date().toISOString(),
		concurrency: 4,
	});

	if (result.source === 'cache') {
		console.warn(result.warning);
		return;
	}

	if (checkOnly) {
		if (!existingCache || !samePullRequestData(existingCache, result.cache)) {
			throw new Error('Checked-in GitHub cache is stale or incomplete. Run `pnpm sync:github`.');
		}
		console.log(`GitHub cache matches live data for ${result.cache.pullRequests.length} pull requests.`);
		return;
	}

	const cacheToWrite =
		existingCache &&
		samePullRequestData(existingCache, result.cache) &&
		Date.parse(existingCache.verifiedAt) >= Date.parse(result.cache.verifiedAt)
			? existingCache
			: result.cache;
	const serialized = serializePullRequestCache(cacheToWrite);
	const existingText = await readFile(cachePath, 'utf8').catch(() => '');
	if (serialized === existingText) {
		console.log('GitHub cache is already current.');
		return;
	}

	await mkdir(dirname(cachePath), { recursive: true });
	await writeFile(cachePath, serialized, 'utf8');
	console.log(`Updated GitHub cache with ${cacheToWrite.pullRequests.length} pull requests.`);
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
});
