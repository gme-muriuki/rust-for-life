import { describe, expect, it } from 'vitest';
import { PROJECT_MATURITY_LANGUAGE, getProjectMaturityLanguage } from '../../src/lib/projects/maturity';
import { PROJECT_MATURITIES } from '../../src/lib/content/types';
import { getOrderedProjects } from '../../src/lib/projects/queries';

describe('project maturity language', () => {
	it('maps every schema maturity to explicit bounded language', () => {
		expect(Object.keys(PROJECT_MATURITY_LANGUAGE)).toEqual(PROJECT_MATURITIES);
		expect(getProjectMaturityLanguage('exploration')).toEqual({
			label: 'Exploration',
			description: 'An active question with working artifacts; no production guarantees.',
		});
		expect(getProjectMaturityLanguage('complete-study')).toEqual({
			label: 'Complete study',
			description: 'A bounded learning artifact, not a maintained product.',
		});
		expect(getProjectMaturityLanguage('maintained')).toEqual({
			label: 'Maintained tool',
			description: 'Supported within its documented scope; broader guarantees are not implied.',
		});
		expect(getProjectMaturityLanguage('production-ready')).toEqual({
			label: 'Production-ready',
			description: 'Backed by explicit operational evidence and a documented support boundary.',
		});
	});

	it('never turns an enum into an unsupported reliability guarantee', () => {
		for (const language of Object.values(PROJECT_MATURITY_LANGUAGE)) {
			expect(language.description).not.toMatch(/guaranteed|battle[- ]tested|enterprise[- ]ready/i);
		}
	});

	it('orders the featured investigation first, then uses stable names', () => {
		const projects = [
			{ data: { featured: false, name: 'syncfoundry' } },
			{ data: { featured: false, name: 'arcnet' } },
			{ data: { featured: true, name: 'quwait' } },
		];

		expect(getOrderedProjects(projects).map(({ data }) => data.name)).toEqual([
			'quwait',
			'arcnet',
			'syncfoundry',
		]);
	});
});
