type ProjectEntry = { data: { featured: boolean; name: string } };

export function getOrderedProjects<Entry extends ProjectEntry>(projects: readonly Entry[]): Entry[] {
	return projects.toSorted(
		(left, right) =>
			Number(right.data.featured) - Number(left.data.featured) ||
			left.data.name.localeCompare(right.data.name),
	);
}

export function getFeaturedProject<Entry extends ProjectEntry>(
	projects: readonly Entry[],
): Entry | undefined {
	return projects.find(({ data }) => data.featured);
}
