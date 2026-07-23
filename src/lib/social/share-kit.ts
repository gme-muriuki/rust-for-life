interface ShareKitInput {
	id: string;
	title: string;
	description: string;
	socialDescription?: string;
	kind: 'field-note' | 'project-journal' | 'design-essay';
}

const CHANNEL_SOURCES = {
	bluesky: 'bluesky',
	mastodon: 'mastodon',
	thisWeekInRust: 'this-week-in-rust',
	rustInternals: 'rust-internals',
	rustUsers: 'rust-users',
} as const;

export function shareKitFilename(id: string): string {
	return id
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

function firstSentence(value: string): string {
	const trimmed = value.trim();
	return trimmed.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() || trimmed;
}

function campaignUrl(canonicalUrl: string, source: string): string {
	const url = new URL(canonicalUrl);
	url.searchParams.set('utm_source', source);
	url.searchParams.set('utm_medium', 'referral');
	url.searchParams.set('utm_campaign', 'portfolio-writing');
	return url.href;
}

function channelChecklist(kind: ShareKitInput['kind']): string[] {
	const common = ['Publish canonical page', 'Confirm RSS entry', 'Optionally share on Bluesky', 'Optionally share on Mastodon'];
	if (kind === 'field-note') return common;
	if (kind === 'project-journal') {
		return [...common, 'Consider a relevant repository discussion when the update adds value'];
	}
	return [
		...common,
		'Consider This Week in Rust',
		'Use Rust Internals only when the material is directly relevant and ready for critique',
		'Use the Rust Users Forum only to open a useful, appropriately categorized discussion',
	];
}

export function createShareKit(input: ShareKitInput, canonicalUrl: string) {
	const thesis = firstSentence(input.socialDescription || input.description);
	const campaignLinks = Object.fromEntries(
		Object.entries(CHANNEL_SOURCES).map(([channel, source]) => [channel, campaignUrl(canonicalUrl, source)]),
	) as Record<keyof typeof CHANNEL_SOURCES, string>;

	return {
		id: input.id,
		canonicalUrl,
		thesis,
		shortSocialCopy: `${input.title} — ${thesis}`,
		discussionIntroduction: `I wrote “${input.title}” to document the reasoning behind the work. ${input.description}`,
		campaignLinks,
		channelChecklist: channelChecklist(input.kind),
		publishingMode: 'manual' as const,
	};
}

export function shareKitMarkdown(kit: ReturnType<typeof createShareKit>): string {
	return `# ${kit.id}\n\n## Canonical URL\n\n${kit.canonicalUrl}\n\n## Thesis\n\n${kit.thesis}\n\n## Short social copy\n\n${kit.shortSocialCopy}\n\n## Discussion introduction\n\n${kit.discussionIntroduction}\n\n## Campaign links\n\n${Object.entries(kit.campaignLinks)
		.map(([channel, url]) => `- ${channel}: ${url}`)
		.join('\n')}\n\n## Manual channel checklist\n\n${kit.channelChecklist.map((item) => `- [ ] ${item}`).join('\n')}\n`;
}
