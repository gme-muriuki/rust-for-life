export function toTaxonomySlug(value: string): string {
	return value
		.normalize('NFKD')
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function formatTaxonomyLabel(value: string): string {
	const words = value.replaceAll('-', ' ').trim().toLowerCase();
	return words ? `${words[0].toUpperCase()}${words.slice(1)}` : '';
}

export function uniqueTaxonomyValues(values: readonly string[]): Array<{ label: string; slug: string }> {
	const bySlug = new Map<string, string>();

	for (const value of values) {
		const slug = toTaxonomySlug(value);
		if (slug && !bySlug.has(slug)) bySlug.set(slug, value.trim());
	}

	return [...bySlug]
		.map(([slug, label]) => ({ slug, label }))
		.sort((left, right) => left.label.localeCompare(right.label));
}
