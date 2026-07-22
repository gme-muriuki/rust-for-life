import type { PullRequestOutcome } from '../github/normalize';

export const CONTRIBUTION_STATUSES = {
	merged: { label: 'Merged', icon: '✓', colorToken: 'forest' },
	open: { label: 'Open', icon: '○', colorToken: 'cobalt' },
	closed: { label: 'Closed', icon: '×', colorToken: 'clay' },
} as const satisfies Record<
	PullRequestOutcome,
	{ label: string; icon: string; colorToken: 'forest' | 'cobalt' | 'clay' }
>;

export function getContributionStatus(outcome: PullRequestOutcome) {
	return CONTRIBUTION_STATUSES[outcome];
}
