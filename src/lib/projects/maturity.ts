import type { ProjectMaturity } from '../content/types';

interface MaturityLanguage {
	label: string;
	description: string;
}

export const PROJECT_MATURITY_LANGUAGE: Record<ProjectMaturity, MaturityLanguage> = {
	exploration: {
		label: 'Exploration',
		description: 'An active question with working artifacts; no production guarantees.',
	},
	'complete-study': {
		label: 'Complete study',
		description: 'A bounded learning artifact, not a maintained product.',
	},
	maintained: {
		label: 'Maintained tool',
		description: 'Supported within its documented scope; broader guarantees are not implied.',
	},
	'production-ready': {
		label: 'Production-ready',
		description: 'Backed by explicit operational evidence and a documented support boundary.',
	},
};

export function getProjectMaturityLanguage(maturity: ProjectMaturity): MaturityLanguage {
	return PROJECT_MATURITY_LANGUAGE[maturity];
}
