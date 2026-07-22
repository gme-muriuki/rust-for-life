export type PullRequestOutcome = 'merged' | 'open' | 'closed';

export interface CachedPullRequest {
	repository: string;
	number: number;
	title: string;
	url: string;
	outcome: PullRequestOutcome;
	createdAt: string;
	updatedAt: string;
	closedAt: string | null;
	mergedAt: string | null;
}

function malformed(repository: string, detail: string): Error {
	return new Error(`GitHub response for ${repository} is malformed: ${detail}.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(
	payload: Record<string, unknown>,
	field: string,
	repository: string,
): string {
	const value = payload[field];
	if (typeof value !== 'string' || !value.trim()) throw malformed(repository, `${field} is missing`);
	return value;
}

function timestamp(
	payload: Record<string, unknown>,
	field: string,
	repository: string,
	optional = false,
): string | null {
	const value = payload[field];
	if (optional && value === null) return null;
	if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
		throw malformed(repository, `${field} is not an ISO timestamp${optional ? ' or null' : ''}`);
	}
	return value;
}

export function normalizePullRequest(repository: string, payload: unknown): CachedPullRequest {
	if (!isRecord(payload)) throw malformed(repository, 'expected an object');

	const number = payload.number;
	if (!Number.isInteger(number) || Number(number) <= 0) {
		throw malformed(repository, 'number must be a positive integer');
	}

	const title = requiredString(payload, 'title', repository);
	const url = requiredString(payload, 'html_url', repository);
	try {
		const parsedUrl = new URL(url);
		if (parsedUrl.protocol !== 'https:') throw new Error('not HTTPS');
	} catch {
		throw malformed(repository, 'html_url must be a valid HTTPS URL');
	}

	const state = requiredString(payload, 'state', repository).toLowerCase();
	if (state !== 'open' && state !== 'closed') {
		throw malformed(repository, 'state must be open or closed');
	}

	const createdAt = timestamp(payload, 'created_at', repository);
	const updatedAt = timestamp(payload, 'updated_at', repository);
	const closedAt = timestamp(payload, 'closed_at', repository, true);
	const mergedAt = timestamp(payload, 'merged_at', repository, true);
	const outcome: PullRequestOutcome = mergedAt ? 'merged' : state;

	return {
		repository,
		number: Number(number),
		title,
		url,
		outcome,
		createdAt: createdAt as string,
		updatedAt: updatedAt as string,
		closedAt,
		mergedAt,
	};
}

export function sortPullRequests(pullRequests: readonly CachedPullRequest[]): CachedPullRequest[] {
	return pullRequests.toSorted(
		(left, right) =>
			left.repository.localeCompare(right.repository) || right.number - left.number,
	);
}
