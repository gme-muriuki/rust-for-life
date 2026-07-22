import {
	sanitizeAnalyticsEvent,
	type AnalyticsEventName,
} from '../lib/analytics/events';

interface AnalyticsConfiguration {
	provider: 'plausible';
	scriptUrl: string;
	siteId?: string;
}

type PlausibleFunction = (
	eventName: string,
	options?: { props?: Record<string, string>; interactive?: boolean },
) => void;

declare global {
	interface Window {
		plausible?: PlausibleFunction & { q?: IArguments[] };
		portfolioAnalytics?: {
			track: (name: AnalyticsEventName, payload?: Record<string, unknown>) => void;
		};
		doNotTrack?: string;
	}
}

const PROVIDER_EVENT_NAMES: Record<AnalyticsEventName, string> = {
	page_view: 'pageview',
	outbound_click: 'Outbound Click',
	copy_link: 'Copy Link',
	share: 'Share',
};

function doNotTrackEnabled(): boolean {
	return navigator.doNotTrack === '1' || window.doNotTrack === '1';
}

function readConfiguration(): AnalyticsConfiguration | null {
	const element = document.querySelector<HTMLScriptElement>('[data-analytics-config]');
	if (!element?.textContent) return null;
	try {
		const value = JSON.parse(element.textContent) as Partial<AnalyticsConfiguration>;
		const scriptUrl = new URL(value.scriptUrl ?? '');
		if (value.provider !== 'plausible' || scriptUrl.protocol !== 'https:') return null;
		return {
			provider: value.provider,
			scriptUrl: scriptUrl.href,
			siteId: typeof value.siteId === 'string' && value.siteId.trim() ? value.siteId.trim() : undefined,
		};
	} catch {
		return null;
	}
}

function installPlausibleQueue() {
	window.plausible =
		window.plausible ??
		function plausible(..._args: Parameters<PlausibleFunction>) {
			(window.plausible!.q = window.plausible!.q ?? []).push(arguments);
		};
}

export function initializeAnalytics(configuration = readConfiguration()) {
	if (!configuration || doNotTrackEnabled()) return;
	installPlausibleQueue();

	const track = (name: AnalyticsEventName, payload: Record<string, unknown> = {}) => {
		const event = sanitizeAnalyticsEvent(name, payload);
		if (!event) return;
		window.plausible?.(PROVIDER_EVENT_NAMES[event.name], {
			props: event.properties,
			interactive: event.name !== 'page_view',
		});
	};
	window.portfolioAnalytics = { track };

	document.addEventListener('click', (browserEvent) => {
		const target = browserEvent.target instanceof Element ? browserEvent.target : null;
		const anchor = target?.closest<HTMLAnchorElement>('a[href]');
		if (anchor) {
			track('outbound_click', { path: window.location.pathname, destination: anchor.href });
		}

		const explicitEvent = target?.closest<HTMLElement>('[data-analytics-event]');
		if (explicitEvent?.dataset.analyticsEvent === 'copy_link') {
			track('copy_link', { path: window.location.pathname });
		}
		if (explicitEvent?.dataset.analyticsEvent === 'share') {
			track('share', {
				path: window.location.pathname,
				channel: explicitEvent.dataset.analyticsChannel,
			});
		}
	});

	const script = document.createElement('script');
	script.async = true;
	script.src = configuration.scriptUrl;
	if (configuration.siteId) script.dataset.domain = configuration.siteId;
	document.head.append(script);
}
