import { describe, expect, it } from 'vitest';
import {
	contributionRepositorySchema,
	pageSchema,
	projectSchema,
	writingSchema,
} from '../../src/content.config';
import { resolveProject, validateContentModel } from '../../src/lib/content/relationships';
import brokenProjectReference from '../fixtures/content/broken-project-reference.json';
import contributionWithSyncedMetadata from '../fixtures/content/contribution-with-synced-metadata.json';
import duplicateProjects from '../fixtures/content/duplicate-projects.json';
import invalidProjectMaturity from '../fixtures/content/invalid-project-maturity.json';
import missingDate from '../fixtures/content/published-missing-date.json';
import missingDescription from '../fixtures/content/published-missing-description.json';
import missingSeriesOrder from '../fixtures/content/series-missing-order.json';
import nowPageMissingDate from '../fixtures/content/now-page-missing-date.json';
import validProjectReference from '../fixtures/content/valid-project-reference.json';
import validContent from '../fixtures/content/valid-content.json';

describe('portfolio content schemas', () => {
	it('accepts a valid fixture for every collection', () => {
		expect(writingSchema.parse(validContent.writing).title).toBe('A reviewed design essay');
		expect(projectSchema.parse(validContent.project).slug).toBe('quwait');
		expect(contributionRepositorySchema.parse(validContent.contribution).repository).toBe(
			'tokio-rs/symposium',
		);
		expect(pageSchema.parse(validContent.page).page).toBe('now');
	});
});

describe('writing content schema', () => {
	it('rejects published writing without complete publication metadata', () => {
		expect(() => writingSchema.parse(missingDescription)).toThrow(/description/i);
		expect(() => writingSchema.parse(missingDate)).toThrow(/publishedAt/i);
	});

	it('requires a positive order for writing in a series', () => {
		expect(() => writingSchema.parse(missingSeriesOrder)).toThrow(/seriesOrder/i);
	});
});

describe('project content schema', () => {
	it('rejects maturity values outside the approved vocabulary', () => {
		expect(() => projectSchema.parse(invalidProjectMaturity)).toThrow(/maturity/i);
	});
});

describe('contribution content schema', () => {
	it('keeps synchronized pull-request metadata out of editorial repository content', () => {
		expect(() => contributionRepositorySchema.parse(contributionWithSyncedMetadata)).toThrow(
			/verifiedAt|unrecognized/i,
		);
	});
});

describe('page content schema', () => {
	it('requires an asOf date for the Now page', () => {
		expect(() => pageSchema.parse(nowPageMissingDate)).toThrow(/asOf/i);
	});
});

describe('content relationships', () => {
	it('rejects duplicate project slugs with an actionable error', () => {
		expect(() => validateContentModel({ writing: [], projects: duplicateProjects })).toThrow(
			/projects.*slug.*quwait/i,
		);
	});

	it('rejects writing that references an unknown project', () => {
		expect(() => validateContentModel(brokenProjectReference)).toThrow(
			/writing\[orphaned-essay\]\.project.*missing-project/i,
		);
	});

	it('resolves an optional writing project by slug', () => {
		expect(
			resolveProject(validProjectReference.writing, validProjectReference.projects)?.id,
		).toBe('quwait');
	});
});
