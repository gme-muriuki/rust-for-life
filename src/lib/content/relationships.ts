type ProjectSlugEntry = {
	id: string;
	data: { slug: string };
};

type WritingProjectEntry = {
	id: string;
	data: { project?: string };
};

interface ContentModelInput {
	writing: readonly WritingProjectEntry[];
	projects: readonly ProjectSlugEntry[];
}

export class ContentValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ContentValidationError';
	}
}

export function resolveProject<Project extends ProjectSlugEntry>(
	entry: WritingProjectEntry,
	projects: readonly Project[],
): Project | undefined {
	if (!entry.data.project) return undefined;
	return projects.find(({ data }) => data.slug === entry.data.project);
}

export function validateContentModel({ writing, projects }: ContentModelInput): void {
	const projectIdsBySlug = new Map<string, string>();

	for (const project of projects) {
		const existingId = projectIdsBySlug.get(project.data.slug);
		if (existingId) {
			throw new ContentValidationError(
				`projects[${project.id}].slug duplicates "${project.data.slug}" from projects[${existingId}].slug.`,
			);
		}

		projectIdsBySlug.set(project.data.slug, project.id);
	}

	for (const entry of writing) {
		if (entry.data.project && !projectIdsBySlug.has(entry.data.project)) {
			throw new ContentValidationError(
				`writing[${entry.id}].project references missing project "${entry.data.project}".`,
			);
		}
	}
}
