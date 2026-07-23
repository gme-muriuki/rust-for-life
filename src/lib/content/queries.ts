type PublishableEntry = {
	id: string;
	data: {
		status: string;
		publishedAt?: Date;
		featured?: boolean;
		kind?: string;
		topics?: string[];
		project?: string;
		series?: string;
		seriesOrder?: number;
	};
};

interface WritingFilters {
	kind?: string;
	topic?: string;
	project?: string;
	series?: string;
}

function sortWriting<Entry extends PublishableEntry>(entries: readonly Entry[]): Entry[] {
	return entries.toSorted((left, right) => {
		const dateDifference =
			(right.data.publishedAt?.valueOf() ?? 0) - (left.data.publishedAt?.valueOf() ?? 0);

		return dateDifference || left.id.localeCompare(right.id);
	});
}

export function getPublishedWriting<Entry extends PublishableEntry>(entries: readonly Entry[]): Entry[] {
	return sortWriting(entries.filter(({ data }) => data.status === 'published'));
}

export function getVisibleWriting<Entry extends PublishableEntry>(
	entries: readonly Entry[],
	options: { includeDrafts?: boolean } = {},
): Entry[] {
	return options.includeDrafts ? sortWriting(entries) : getPublishedWriting(entries);
}

export function filterWriting<Entry extends PublishableEntry>(
	entries: readonly Entry[],
	filters: WritingFilters,
): Entry[] {
	const normalizedFilters = Object.fromEntries(
		Object.entries(filters).map(([key, value]) => [key, value?.trim().toLowerCase()]),
	) as Record<keyof WritingFilters, string | undefined>;

	return entries.filter(({ data }) => {
		if (normalizedFilters.kind && data.kind?.toLowerCase() !== normalizedFilters.kind) return false;
		if (
			normalizedFilters.topic &&
			!data.topics?.some((topic) => topic.toLowerCase() === normalizedFilters.topic)
		) {
			return false;
		}
		if (normalizedFilters.project && data.project?.toLowerCase() !== normalizedFilters.project) {
			return false;
		}
		if (normalizedFilters.series && data.series?.toLowerCase() !== normalizedFilters.series) {
			return false;
		}

		return true;
	});
}

export function getFeaturedWriting<Entry extends PublishableEntry>(
	entries: readonly Entry[],
): Entry | undefined {
	return getPublishedWriting(entries).find(({ data }) => data.featured === true);
}

export function getTopicCounts<Entry extends PublishableEntry>(
	entries: readonly Entry[],
): Array<{ topic: string; count: number }> {
	const counts = new Map<string, number>();

	for (const { data } of getPublishedWriting(entries)) {
		for (const topic of data.topics ?? []) {
			const normalizedTopic = topic.trim().toLowerCase();
			if (!normalizedTopic) continue;
			counts.set(normalizedTopic, (counts.get(normalizedTopic) ?? 0) + 1);
		}
	}

	return [...counts]
		.map(([topic, count]) => ({ topic, count }))
		.sort((left, right) => right.count - left.count || left.topic.localeCompare(right.topic));
}

export function getSeriesWriting<Entry extends PublishableEntry>(
	entries: readonly Entry[],
	series: string,
	options: { includeDrafts?: boolean } = {},
): Entry[] {
	return getVisibleWriting(entries, options)
		.filter(({ data }) => data.series === series)
		.sort(
			(left, right) =>
				(left.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) -
					(right.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) ||
				left.id.localeCompare(right.id),
		);
}
