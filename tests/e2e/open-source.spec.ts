import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityViolations } from './accessibility';

const repositoryOrder = [
	'symposium-dev/symposium',
	'rust-lang/a-mir-formality',
	'nikomatsakis/skill-tree',
	'battery-pack-rs/battery-pack',
	'symposium-dev/recommendations',
];

test('open-source record is repository-led and links directly to verified pull requests', async ({
	page,
}) => {
	const githubApiRequests: string[] = [];
	page.on('request', (request) => {
		if (request.url().startsWith('https://api.github.com/')) githubApiRequests.push(request.url());
	});

	const response = await page.goto('/projects/open-source/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'Upstream work, with context' })).toBeVisible();
	await expect(page.locator('[data-repository] .contribution-repository__name')).toHaveText(
		repositoryOrder,
	);
	await expect(page.getByText('Last verified')).toBeVisible();
	await expect(page.locator('time[data-verification-date]')).toHaveAttribute(
		'datetime',
		/^2026-07-22T/,
	);
	await expect(page.getByRole('link', { name: /#434.*Rust-style integer literal/i })).toHaveAttribute(
		'href',
		'https://github.com/rust-lang/a-mir-formality/pull/434',
	);
	await expect(page.getByText('Merged', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('Open', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('Closed', { exact: true }).first()).toBeVisible();
	expect(githubApiRequests).toEqual([]);
});

test('long histories use a native keyboard-operable disclosure', async ({ page }) => {
	await page.goto('/projects/open-source/');
	const symposium = page.locator('[data-repository="symposium-dev/symposium"]');
	const details = symposium.locator('details');
	const summary = details.getByText('See 2 more contributions');

	await expect(details).not.toHaveAttribute('open', '');
	await summary.focus();
	await expect(summary).toBeFocused();
	await summary.press('Enter');
	await expect(details).toHaveAttribute('open', '');
	await expect(symposium.getByRole('link', { name: /#143.*Windows/i })).toBeVisible();
});

test('native history expansion works without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	try {
		await page.goto('/projects/open-source/');
		const details = page
			.locator('[data-repository="symposium-dev/symposium"]')
			.locator('details');
		const summary = details.locator('summary');
		await summary.focus();
		await summary.press('Enter');
		await expect(details).toHaveAttribute('open', '');
		await expect(page.getByRole('link', { name: /#143.*Windows/i })).toBeVisible();
	} finally {
		await context.close();
	}
});

test('contribution interactions respect reduced-motion preferences', async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: 'reduce' });
	const page = await context.newPage();

	try {
		await page.goto('/projects/open-source/');
		const row = page.locator('.pull-request-row').first();
		await expect(row).toHaveCSS('transition-duration', '0s');
		await expect(row).toHaveCSS('animation-name', 'none');
	} finally {
		await context.close();
	}
});

test('home preview reuses normalized contribution data', async ({ page }) => {
	await page.goto('/');
	const preview = page.locator('#open-source');

	await expect(preview.getByRole('heading', { level: 3, name: 'symposium-dev/symposium' })).toBeVisible();
	await expect(preview.getByRole('link', { name: /#261.*Telemetry/i })).toHaveAttribute(
		'href',
		'https://github.com/symposium-dev/symposium/pull/261',
	);
	await expect(preview.getByRole('link', { name: 'See the complete upstream record' })).toHaveAttribute(
		'href',
		'/projects/open-source/',
	);
});

test('open-source record has no serious automated accessibility violations', async ({ page }) => {
	await page.goto('/projects/open-source/');
	await expectNoSeriousAccessibilityViolations(page);
});

test('entrance motion preserves accessible contrast at its initial frame', async ({ page }) => {
	await page.goto('/projects/open-source/');

	const revealAnimationCount = await page.locator('[data-reveal]').evaluateAll((elements) => {
		const animations = elements.flatMap((element) => element.getAnimations());
		for (const animation of animations) {
			animation.pause();
			animation.currentTime = 0;
		}
		return animations.length;
	});

	expect(revealAnimationCount).toBeGreaterThan(0);
	await expect(page.locator('[data-reveal]').first()).toHaveCSS('opacity', '1');
	await expectNoSeriousAccessibilityViolations(page);
});
