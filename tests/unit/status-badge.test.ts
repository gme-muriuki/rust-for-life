import { describe, expect, it } from 'vitest';
import { CONTRIBUTION_STATUSES, getContributionStatus } from '../../src/lib/contributions/status';

describe('contribution status language', () => {
	it('maps every outcome to an exact label, icon, and color token', () => {
		expect(CONTRIBUTION_STATUSES).toEqual({
		merged: { label: 'Merged', icon: '✓', colorToken: 'forest' },
		open: { label: 'Open', icon: '○', colorToken: 'cobalt' },
		closed: { label: 'Closed', icon: '×', colorToken: 'clay' },
	});
	});

	it('returns the truthful visual language for a normalized outcome', () => {
		expect(getContributionStatus('merged')).toBe(CONTRIBUTION_STATUSES.merged);
		expect(getContributionStatus('open')).toBe(CONTRIBUTION_STATUSES.open);
		expect(getContributionStatus('closed')).toBe(CONTRIBUTION_STATUSES.closed);
	});
});
