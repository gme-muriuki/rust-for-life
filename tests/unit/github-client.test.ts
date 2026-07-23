import { describe, expect, it, vi } from 'vitest';
import { createGitHubClient } from '../../src/lib/github/client';

describe('GitHub API client', () => {
	it('sends the required API headers and keeps authentication out of request URLs', async () => {
		const fetchImpl = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ number: 430 }), {
				status: 200,
				headers: { 'content-type': 'application/json' },
			}),
		);
		const client = createGitHubClient({
			token: 'secret-token',
			userAgent: 'portfolio-test',
			fetchImpl,
		});

		await client.fetchPullRequest('rust-lang/a-mir-formality', 430);

		const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('https://api.github.com/repos/rust-lang/a-mir-formality/pulls/430');
		expect(url).not.toContain('secret-token');
		expect(init.headers).toMatchObject({
			Accept: 'application/vnd.github+json',
			Authorization: 'Bearer secret-token',
			'User-Agent': 'portfolio-test',
			'X-GitHub-Api-Version': '2022-11-28',
		});
	});

	it('reports an actionable rate-limit reset without exposing credentials', async () => {
		const fetchImpl = vi.fn().mockResolvedValue(
			new Response('', {
				status: 403,
				headers: {
					'x-ratelimit-remaining': '0',
					'x-ratelimit-reset': '1784707200',
				},
			}),
		);
		const client = createGitHubClient({ token: 'secret-token', fetchImpl });

		await expect(client.fetchPullRequest('example/project', 1)).rejects.toThrow(
			/GitHub rate limit exhausted\. Reset at \d{4}-\d{2}-\d{2}T/i,
		);
		await client.fetchPullRequest('example/project', 1).catch((error: Error) => {
			expect(error.message).not.toContain('secret-token');
		});
	});

	it('aborts requests that exceed the configured timeout', async () => {
		const fetchImpl = vi.fn((_url: string | URL | Request, init?: RequestInit) =>
			new Promise<Response>((_resolve, reject) => {
				init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
			}),
		) as unknown as typeof fetch;
		const client = createGitHubClient({ timeoutMs: 5, fetchImpl });

		await expect(client.fetchPullRequest('example/project', 1)).rejects.toThrow(
			/GitHub request timed out for example\/project#1/i,
		);
	});
});
