import { describe, expect, it } from 'vitest';
import {
	ANALYTICS_EVENT_NAMES,
	sanitizeAnalyticsEvent,
} from '../../src/lib/analytics/events';

describe('privacy-preserving analytics events', () => {
	it('allows only the approved event vocabulary', () => {
		expect(ANALYTICS_EVENT_NAMES).toEqual([
		'page_view',
		'outbound_click',
		'copy_link',
		'share',
	]);
		expect(sanitizeAnalyticsEvent('signup', {})).toBeNull();
	});

	it('keeps only coarse allowlisted page-view fields', () => {
		expect(
			sanitizeAnalyticsEvent('page_view', {
				path: '/writing/example/?private=yes#section',
				referrer: 'https://news.ycombinator.com/item?id=123',
				source: 'bluesky',
				medium: 'referral',
				campaign: 'portfolio-writing',
				prompt: 'private prompt',
				code: 'fn secret() {}',
				latitude: -1.2921,
				longitude: 36.8219,
				userId: 'persistent-user',
			}),
		).toEqual({
			name: 'page_view',
			properties: {
				path: '/writing/example/',
				referrer: 'news.ycombinator.com',
				source: 'bluesky',
				medium: 'referral',
				campaign: 'portfolio-writing',
			},
		});
	});

	it('accepts only query-free GitHub repository and pull-request destinations', () => {
		expect(
			sanitizeAnalyticsEvent('outbound_click', {
				path: '/projects/open-source/',
				destination: 'https://github.com/rust-lang/a-mir-formality/pull/434?notification=secret#review',
				label: 'free text must not leave the page',
			}),
		).toEqual({
			name: 'outbound_click',
			properties: {
				path: '/projects/open-source/',
				destination: 'github.com/rust-lang/a-mir-formality/pull/434',
				targetType: 'pull-request',
			},
		});

		expect(
			sanitizeAnalyticsEvent('outbound_click', {
				path: '/',
				destination: 'https://tracker.example/user/123',
			}),
		).toBeNull();
	});

	it('restricts share channels and strips arbitrary payload fields', () => {
		expect(
			sanitizeAnalyticsEvent('share', {
				path: '/writing/example/',
				channel: 'mastodon',
				account: '@private@example.social',
			}),
		).toEqual({
			name: 'share',
			properties: { path: '/writing/example/', channel: 'mastodon' },
		});
		expect(
			sanitizeAnalyticsEvent('share', { path: '/writing/example/', channel: 'unknown' }),
		).toBeNull();
	});

	it('never accepts copied text as part of copy-link events', () => {
		expect(
			sanitizeAnalyticsEvent('copy_link', {
				path: '/writing/example/',
				text: 'private clipboard contents',
			}),
		).toEqual({ name: 'copy_link', properties: { path: '/writing/example/' } });
	});
});
