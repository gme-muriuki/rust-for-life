import { describe, expect, it } from 'vitest';
import { normalizePullRequest } from '../../src/lib/github/normalize';
import closed from '../fixtures/github/closed.json';
import incompleteTimestamps from '../fixtures/github/incomplete-timestamps.json';
import malformed from '../fixtures/github/malformed.json';
import merged from '../fixtures/github/merged.json';
import open from '../fixtures/github/open.json';

describe('GitHub pull-request normalization', () => {
	it('maps merged, open, and closed-unmerged outcomes exactly', () => {
		expect(normalizePullRequest('rust-lang/a-mir-formality', merged).outcome).toBe('merged');
		expect(normalizePullRequest('rust-lang/a-mir-formality', open).outcome).toBe('open');
		expect(normalizePullRequest('symposium-dev/recommendations', closed).outcome).toBe('closed');
	});

	it('keeps only factual fields and uses camel-case cache names', () => {
		expect(normalizePullRequest('rust-lang/a-mir-formality', merged)).toEqual({
			repository: 'rust-lang/a-mir-formality',
			number: 434,
			title: 'fix: Accept Rust-style integer literal syntax like `17_u32`',
			url: 'https://github.com/rust-lang/a-mir-formality/pull/434',
			outcome: 'merged',
			createdAt: '2026-07-13T13:22:26Z',
			updatedAt: '2026-07-21T16:00:18Z',
			closedAt: '2026-07-21T16:00:16Z',
			mergedAt: '2026-07-21T16:00:16Z',
		});
	});

	it('preserves absent optional timestamps instead of inventing them', () => {
		const normalized = normalizePullRequest('example/project', incompleteTimestamps);
		expect(normalized.outcome).toBe('closed');
		expect(normalized.closedAt).toBeNull();
		expect(normalized.mergedAt).toBeNull();
	});

	it('rejects malformed API payloads with repository context', () => {
		expect(() => normalizePullRequest('example/project', malformed)).toThrow(
			/example\/project.*malformed/i,
		);
	});
});
