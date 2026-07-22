import { describe, expect, it } from 'vitest';
import {
	createSocialCardSvg,
	getSocialCardMetadata,
	socialCardPath,
	wrapSocialTitle,
} from '../../src/lib/social/card';
import {
	createShareKit,
	shareKitFilename,
} from '../../src/lib/social/share-kit';

describe('social card generation', () => {
	it('creates deterministic page paths and a default for file-like routes', () => {
		expect(socialCardPath('/')).toBe('/og/home.png');
		expect(socialCardPath('/projects/open-source/')).toBe('/og/projects/open-source.png');
		expect(socialCardPath('/404.html')).toBe('/social/default.png');
	});

	it('escapes authored metadata before placing it in SVG', () => {
		const svg = createSocialCardSvg({
			title: 'Borrowing <T> & "Rust"',
			description: 'A > B & B < C',
			canonicalUrl: 'https://example.com/writing/borrow/',
		});

		expect(svg).toContain('Borrowing &lt;T&gt; &amp; &quot;Rust&quot;');
		expect(svg).not.toContain('Borrowing <T>');
		expect(svg).toContain('A &gt; B &amp; B &lt; C');
	});

	it('wraps long titles into at most three balanced readable lines', () => {
		const lines = wrapSocialTitle(
			'Designing a durable evidence ledger for evolving Rust systems work',
			25,
			3,
		);

		expect(lines.length).toBeLessThanOrEqual(3);
		expect(lines.every((line) => line.length <= 28)).toBe(true);
		expect(lines.at(-1)).toMatch(/systems work$/);
	});

	it('falls back to the site metadata when overrides are empty', () => {
		expect(getSocialCardMetadata({ title: '', description: '', canonicalUrl: '' })).toEqual({
			title: 'James Muriuki | Rust systems and design reasoning',
			description:
				'A portfolio for Rust systems, developer tooling, open-source contributions, and the reasoning behind the work.',
			canonicalUrl: 'https://portfolio.local/',
		});
	});
});

describe('editorial share kits', () => {
	it('uses deterministic safe filenames', () => {
		expect(shareKitFilename('writing/rust & tools')).toBe('writing-rust-tools');
	});

	it('contains every required manual-publishing field and tagged channel links', () => {
		const kit = createShareKit(
			{
				id: 'borrow-checker-notes',
				title: 'Borrow checker notes',
				description: 'A concise account of what changed. A second sentence stays available for context.',
				socialDescription: 'What changed in the model, and why it matters.',
				kind: 'design-essay',
			},
			'https://example.com/writing/borrow-checker-notes/',
		);

		expect(kit.canonicalUrl).toBe('https://example.com/writing/borrow-checker-notes/');
		expect(kit.thesis).toBe('What changed in the model, and why it matters.');
		expect(kit.shortSocialCopy).toContain('Borrow checker notes');
		expect(kit.discussionIntroduction).toContain('A concise account');
		expect(kit.campaignLinks.bluesky).toContain('utm_source=bluesky');
		expect(kit.campaignLinks.thisWeekInRust).toContain('utm_source=this-week-in-rust');
		expect(kit.channelChecklist).toContain('Consider This Week in Rust');
		expect(kit.publishingMode).toBe('manual');
	});
});
