type PublishableEntry = {
	id: string;
	data: {
		status: string;
		publishedAt?: Date;
		featured?: boolean;
		topics?: string[];
		series?: string;
		seriesOrder?: number;
	};
};

export function getPublishedWriting<Entry extends PublishableEntry>(entries: readonly Entry[]): Entry[] {
	return entries
		.filter(({ data }) => data.status === 'published')
		.toSorted((left, right) => {
			const dateDifference =
				(right.data.publishedAt?.valueOf() ?? 0) - (left.data.publishedAt?.valueOf() ?? 0);

			return dateDifference || left.id.localeCompare(right.id);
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
): Entry[] {
	return getPublishedWriting(entries)
		.filter(({ data }) => data.series === series)
		.sort(
			(left, right) =>
				(left.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) -
					(right.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) ||
				left.id.localeCompare(right.id),
		);
}
