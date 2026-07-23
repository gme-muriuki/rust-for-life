interface GitHubClientOptions {
	token?: string;
	timeoutMs?: number;
	userAgent?: string;
	fetchImpl?: typeof fetch;
}

export class GitHubRequestError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'GitHubRequestError';
	}
}

export function createGitHubClient(options: GitHubClientOptions = {}) {
	const fetchImpl = options.fetchImpl ?? fetch;
	const timeoutMs = options.timeoutMs ?? 10_000;
	const userAgent = options.userAgent ?? 'gme-muriuki-portfolio-sync';

	return {
		async fetchPullRequest(repository: string, number: number): Promise<unknown> {
			if (!/^[^/\s]+\/[^/\s]+$/.test(repository) || !Number.isInteger(number) || number <= 0) {
				throw new GitHubRequestError(`Invalid pull-request identifier ${repository}#${number}.`);
			}

			const controller = new AbortController();
			const timeout = setTimeout(() => controller.abort(), timeoutMs);
			const headers: Record<string, string> = {
				Accept: 'application/vnd.github+json',
				'X-GitHub-Api-Version': '2022-11-28',
				'User-Agent': userAgent,
			};
			if (options.token) headers.Authorization = `Bearer ${options.token}`;

			try {
				const response = await fetchImpl(
					`https://api.github.com/repos/${repository}/pulls/${number}`,
					{ headers, signal: controller.signal },
				);

				if (!response.ok) {
					const remaining = response.headers.get('x-ratelimit-remaining');
					const reset = response.headers.get('x-ratelimit-reset');
					if ((response.status === 403 || response.status === 429) && remaining === '0') {
						const resetMessage = reset
							? ` Reset at ${new Date(Number(reset) * 1_000).toISOString()}.`
							: '';
						throw new GitHubRequestError(`GitHub rate limit exhausted.${resetMessage}`);
					}

					throw new GitHubRequestError(
						`GitHub returned ${response.status} for ${repository}#${number}.`,
					);
				}

				return await response.json();
			} catch (error) {
				if (error instanceof GitHubRequestError) throw error;
				if (controller.signal.aborted) {
					throw new GitHubRequestError(`GitHub request timed out for ${repository}#${number}.`);
				}
				throw new GitHubRequestError(
					`GitHub request failed for ${repository}#${number}: ${error instanceof Error ? error.message : String(error)}.`,
				);
			} finally {
				clearTimeout(timeout);
			}
		},
	};
}
