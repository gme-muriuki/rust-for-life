import { describe, expect, it, vi } from 'vitest';
import { refreshPullRequestCache } from '../../src/lib/github/cache';
import { normalizePullRequest } from '../../src/lib/github/normalize';
import malformed from '../fixtures/github/malformed.json';
import open from '../fixtures/github/open.json';

const contributions = [
	{
		repository: 'rust-lang/a-mir-formality',
		featuredPullRequests: [430],
		role: 'Authored context must remain untouched.',
	},
];
const cachedPullRequest = normalizePullRequest('rust-lang/a-mir-formality', open);
const validCache = {
	verifiedAt: '2026-07-21T19:00:00.000Z',
	pullRequests: [cachedPullRequest],
};

describe('GitHub cache refresh and fallback', () => {
	it('returns a stable API refresh when every configured PR succeeds', async () => {
		const fetchPullRequest = vi.fn().mockResolvedValue({ ...open, title: 'Fresh API title' });
		const result = await refreshPullRequestCache({
			contributions,
			existingCache: validCache,
			fetchPullRequest,
			verifiedAt: '2026-07-22T08:00:00.000Z',
		});

		expect(result.source).toBe('api');
		expect(result.cache.verifiedAt).toBe('2026-07-22T08:00:00.000Z');
		expect(result.cache.pullRequests[0].title).toBe('Fresh API title');
		expect(fetchPullRequest).toHaveBeenCalledWith('rust-lang/a-mir-formality', 430);
	});

	it('preserves a complete valid cache when the API is unavailable', async () => {
		const result = await refreshPullRequestCache({
			contributions,
			existingCache: validCache,
			fetchPullRequest: vi.fn().mockRejectedValue(new Error('network unavailable')),
			verifiedAt: '2026-07-22T08:00:00.000Z',
		});

		expect(result.source).toBe('cache');
		expect(result.cache).toEqual(validCache);
		expect(result.warning).toMatch(/network unavailable.*cached.*2026-07-21/i);
	});

	it('fails when API data and a covering cache are both unavailable', async () => {
		await expect(
			refreshPullRequestCache({
				contributions,
				existingCache: undefined,
				fetchPullRequest: vi.fn().mockRejectedValue(new Error('network unavailable')),
				verifiedAt: '2026-07-22T08:00:00.000Z',
			}),
		).rejects.toThrow(/no valid cache.*rust-lang\/a-mir-formality#430/i);
	});

	it('falls back for malformed API data only when the cache covers the PR', async () => {
		const result = await refreshPullRequestCache({
			contributions,
			existingCache: validCache,
			fetchPullRequest: vi.fn().mockResolvedValue(malformed),
			verifiedAt: '2026-07-22T08:00:00.000Z',
		});

		expect(result.source).toBe('cache');
		expect(result.warning).toMatch(/malformed/i);
	});

	it('never mutates editorial contribution fields', async () => {
		const before = structuredClone(contributions);
		await refreshPullRequestCache({
			contributions,
			existingCache: validCache,
			fetchPullRequest: vi.fn().mockResolvedValue(open),
			verifiedAt: '2026-07-22T08:00:00.000Z',
		});

		expect(contributions).toEqual(before);
	});
});
