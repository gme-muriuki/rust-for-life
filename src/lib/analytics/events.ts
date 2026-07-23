export const ANALYTICS_EVENT_NAMES = [
	'page_view',
	'outbound_click',
	'copy_link',
	'share',
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];
type AnalyticsProperty = string;

export interface SanitizedAnalyticsEvent {
	name: AnalyticsEventName;
	properties: Record<string, AnalyticsProperty>;
}

const SHARE_CHANNELS = new Set([
	'bluesky',
	'mastodon',
	'this-week-in-rust',
	'rust-internals',
	'rust-users',
	'copy',
]);

function sanitizePath(value: unknown): string | undefined {
	if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return undefined;
	try {
		const url = new URL(value, 'https://portfolio.local/');
		if (url.pathname.length > 240) return undefined;
		const lastSegment = url.pathname.split('/').at(-1) ?? '';
		if (url.pathname !== '/' && !url.pathname.endsWith('/') && !lastSegment.includes('.')) {
			return `${url.pathname}/`;
		}
		return url.pathname;
	} catch {
		return undefined;
	}
}

function sanitizeToken(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	const token = value.trim().toLowerCase();
	return /^[a-z0-9][a-z0-9._-]{0,79}$/.test(token) ? token : undefined;
}

function sanitizeReferrer(value: unknown): string | undefined {
	if (typeof value !== 'string' || !value) return undefined;
	try {
		const url = new URL(value);
		return url.protocol === 'https:' && url.hostname ? url.hostname : undefined;
	} catch {
		return undefined;
	}
}

function sanitizeGitHubDestination(value: unknown):
	| { destination: string; targetType: 'repository' | 'pull-request' }
	| undefined {
	if (typeof value !== 'string') return undefined;
	try {
		const url = new URL(value);
		if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'github.com') return undefined;
		const segments = url.pathname.split('/').filter(Boolean);
		if (segments.length === 2) {
			return { destination: `github.com/${segments.join('/')}`, targetType: 'repository' };
		}
		if (segments.length === 4 && segments[2] === 'pull' && /^\d+$/.test(segments[3])) {
			return { destination: `github.com/${segments.join('/')}`, targetType: 'pull-request' };
		}
		return undefined;
	} catch {
		return undefined;
	}
}

export function sanitizeAnalyticsEvent(
	name: string,
	payload: Record<string, unknown> = {},
): SanitizedAnalyticsEvent | null {
	if (!ANALYTICS_EVENT_NAMES.includes(name as AnalyticsEventName)) return null;
	const path = sanitizePath(payload.path);
	if (!path) return null;

	if (name === 'page_view') {
		const properties: Record<string, string> = { path };
		const referrer = sanitizeReferrer(payload.referrer);
		const source = sanitizeToken(payload.source);
		const medium = sanitizeToken(payload.medium);
		const campaign = sanitizeToken(payload.campaign);
		if (referrer) properties.referrer = referrer;
		if (source) properties.source = source;
		if (medium) properties.medium = medium;
		if (campaign) properties.campaign = campaign;
		return { name, properties };
	}

	if (name === 'outbound_click') {
		const destination = sanitizeGitHubDestination(payload.destination);
		return destination ? { name, properties: { path, ...destination } } : null;
	}

	if (name === 'share') {
		const channel = sanitizeToken(payload.channel);
		return channel && SHARE_CHANNELS.has(channel)
			? { name, properties: { path, channel } }
			: null;
	}

	return { name: 'copy_link', properties: { path } };
}
