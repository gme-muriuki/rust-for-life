import { describe, expect, it } from 'vitest';
import {
	getFeaturedWriting,
	getPublishedWriting,
	getSeriesWriting,
	getTopicCounts,
} from '../../src/lib/content/queries';
import seriesEntries from '../fixtures/content/series-entries.json';
import fixtureEntries from '../fixtures/content/writing-entries.json';

const writingEntries = fixtureEntries.map((entry) => ({
	...entry,
	data: {
		...entry.data,
		publishedAt: new Date(entry.data.publishedAt),
	},
}));

describe('writing queries', () => {
	it('returns published writing newest first and excludes drafts', () => {
		expect(getPublishedWriting(writingEntries).map(({ id }) => id)).toEqual([
			'published-newer',
			'published-older',
		]);
	});

	it('selects the newest published featured item', () => {
		expect(getFeaturedWriting(writingEntries)?.id).toBe('published-newer');
	});

	it('aggregates topics from published writing in a stable order', () => {
		expect(getTopicCounts(writingEntries)).toEqual([
			{ topic: 'rust', count: 2 },
			{ topic: 'design', count: 1 },
		]);
	});

	it('orders one published series by its explicit sequence', () => {
		const entries = seriesEntries.map((entry) => ({
			...entry,
			data: { ...entry.data, publishedAt: new Date(entry.data.publishedAt) },
		}));

		expect(getSeriesWriting(entries, 'borrow-checker').map(({ id }) => id)).toEqual([
			'series-one',
			'series-two',
		]);
	});
});
