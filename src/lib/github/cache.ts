import {
	sortPullRequests,
	type CachedPullRequest,
	type PullRequestOutcome,
} from './normalize.ts';
import { normalizePullRequest } from './normalize.ts';

export interface PullRequestCache {
	verifiedAt: string;
	pullRequests: CachedPullRequest[];
}

interface ContributionConfiguration {
	repository: string;
	featuredPullRequests: readonly number[];
}

interface RefreshOptions {
	contributions: readonly ContributionConfiguration[];
	existingCache: unknown;
	fetchPullRequest: (repository: string, number: number) => Promise<unknown>;
	verifiedAt: string;
	concurrency?: number;
}

interface RefreshResult {
	cache: PullRequestCache;
	source: 'api' | 'cache';
	warning?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
	return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function parseCachedPullRequest(value: unknown): CachedPullRequest {
	if (!isRecord(value)) throw new Error('Cached pull request must be an object.');
	const outcome = value.outcome;
	if (outcome !== 'merged' && outcome !== 'open' && outcome !== 'closed') {
		throw new Error('Cached pull request has an invalid outcome.');
	}
	if (
		typeof value.repository !== 'string' ||
		!value.repository.includes('/') ||
		!Number.isInteger(value.number) ||
		Number(value.number) <= 0 ||
		typeof value.title !== 'string' ||
		!value.title ||
		typeof value.url !== 'string' ||
		!isTimestamp(value.createdAt) ||
		!isTimestamp(value.updatedAt) ||
		!(value.closedAt === null || isTimestamp(value.closedAt)) ||
		!(value.mergedAt === null || isTimestamp(value.mergedAt))
	) {
		throw new Error('Cached pull request is malformed.');
	}

	return {
		repository: value.repository,
		number: Number(value.number),
		title: value.title,
		url: value.url,
		outcome: outcome as PullRequestOutcome,
		createdAt: value.createdAt,
		updatedAt: value.updatedAt,
		closedAt: value.closedAt,
		mergedAt: value.mergedAt,
	};
}

export function parsePullRequestCache(value: unknown): PullRequestCache {
	if (!isRecord(value) || !isTimestamp(value.verifiedAt) || !Array.isArray(value.pullRequests)) {
		throw new Error('GitHub pull-request cache is malformed.');
	}

	const pullRequests = value.pullRequests.map(parseCachedPullRequest);
	const keys = pullRequests.map(pullRequestKey);
	if (new Set(keys).size !== keys.length) throw new Error('GitHub pull-request cache has duplicates.');

	return { verifiedAt: value.verifiedAt, pullRequests: sortPullRequests(pullRequests) };
}

export function pullRequestKey(pullRequest: Pick<CachedPullRequest, 'repository' | 'number'>): string {
	return `${pullRequest.repository}#${pullRequest.number}`;
}

function configuredPullRequests(contributions: readonly ContributionConfiguration[]) {
	return contributions.flatMap(({ repository, featuredPullRequests }) =>
		featuredPullRequests.map((number) => ({ repository, number })),
	);
}

function missingCacheKeys(
	cache: PullRequestCache | undefined,
	configured: readonly { repository: string; number: number }[],
): string[] {
	const cachedKeys = new Set(cache?.pullRequests.map(pullRequestKey) ?? []);
	return configured.map(pullRequestKey).filter((key) => !cachedKeys.has(key));
}

async function mapWithConcurrency<Item, Result>(
	items: readonly Item[],
	limit: number,
	mapper: (item: Item) => Promise<Result>,
): Promise<Result[]> {
	const output = new Array<Result>(items.length);
	let nextIndex = 0;

	async function worker() {
		while (nextIndex < items.length) {
			const index = nextIndex++;
			output[index] = await mapper(items[index]);
		}
	}

	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
	return output;
}

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

export async function refreshPullRequestCache(options: RefreshOptions): Promise<RefreshResult> {
	const configured = configuredPullRequests(options.contributions);
	let existingCache: PullRequestCache | undefined;
	try {
		existingCache = parsePullRequestCache(options.existingCache);
	} catch {
		existingCache = undefined;
	}

	try {
		if (!isTimestamp(options.verifiedAt)) throw new Error('verifiedAt is not a valid timestamp');
		const pullRequests = await mapWithConcurrency(
			configured,
			Math.max(1, options.concurrency ?? 4),
			async ({ repository, number }) =>
				normalizePullRequest(repository, await options.fetchPullRequest(repository, number)),
		);

		return {
			source: 'api',
			cache: { verifiedAt: options.verifiedAt, pullRequests: sortPullRequests(pullRequests) },
		};
	} catch (error) {
		const missing = missingCacheKeys(existingCache, configured);
		if (existingCache && missing.length === 0) {
			return {
				source: 'cache',
				cache: existingCache,
				warning: `GitHub refresh failed: ${errorMessage(error)}; using cached verification from ${existingCache.verifiedAt}.`,
			};
		}

		throw new Error(
			`GitHub refresh failed: ${errorMessage(error)}; no valid cache covers ${missing.join(', ') || 'the configured pull requests'}.`,
		);
	}
}

export function samePullRequestData(left: PullRequestCache, right: PullRequestCache): boolean {
	return JSON.stringify(sortPullRequests(left.pullRequests)) === JSON.stringify(sortPullRequests(right.pullRequests));
}

export function serializePullRequestCache(cache: PullRequestCache): string {
	return `${JSON.stringify(
		{ verifiedAt: cache.verifiedAt, pullRequests: sortPullRequests(cache.pullRequests) },
		null,
		2,
	)}\n`;
}
