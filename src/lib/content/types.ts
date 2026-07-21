export const WRITING_KINDS = ['field-note', 'project-journal', 'design-essay'] as const;
export type WritingKind = (typeof WRITING_KINDS)[number];

export const PUBLICATION_STATUSES = ['draft', 'published'] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export interface PortfolioEntry<Data> {
	id: string;
	data: Data;
}

export interface WritingData {
	title: string;
	description?: string;
	publishedAt?: Date;
	updatedAt?: Date;
	status: PublicationStatus;
	kind: WritingKind;
	topics: string[];
	project?: string;
	series?: string;
	seriesOrder?: number;
	canonicalUrl?: string;
	featured: boolean;
	socialDescription?: string;
	discussionLinks?: Array<{ label: string; url: string }>;
	toc?: boolean;
	revisionNote?: string;
	heroTreatment?: 'type' | 'orbit' | 'code';
}

export type WritingEntry = PortfolioEntry<WritingData>;

export const PROJECT_MATURITIES = [
	'exploration',
	'complete-study',
	'maintained',
	'production-ready',
] as const;
export type ProjectMaturity = (typeof PROJECT_MATURITIES)[number];

export const PROJECT_STATUSES = ['active', 'paused', 'archived'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectData {
	id: string;
	name: string;
	slug: string;
	summary: string;
	question: string;
	maturity: ProjectMaturity;
	status: ProjectStatus;
	repository: string;
	topics: string[];
	featured: boolean;
	built: string[];
	evidence: string[];
	openQuestions: string[];
}

export type ProjectEntry = PortfolioEntry<ProjectData>;

export interface ContributionRepositoryData {
	id: string;
	repository: string;
	role: string;
	summary: string;
	topics: string[];
	startedAt: Date;
	endedAt?: Date;
	featuredPullRequests: number[];
}

export type ContributionRepositoryEntry = PortfolioEntry<ContributionRepositoryData>;

export interface PageData {
	title: string;
	description: string;
	page: 'about' | 'now';
	status: PublicationStatus;
	asOf?: Date;
}
