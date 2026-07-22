import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityViolations } from './accessibility';

test('About is a magazine profile with a responsive accessible portrait', async ({ page }) => {
	const response = await page.goto('/about/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'About James Muriuki' })).toBeVisible();
	const portrait = page.getByRole('img', { name: 'James Muriuki standing in a sunlit atrium' });
	await expect(portrait).toBeVisible();
	await expect(portrait).toHaveAttribute('srcset', /272w.+544w.+816w/);
	await expect(page.locator('.portrait-frame')).toHaveAttribute('data-portrait-mode', 'image');
	await expect(page.getByRole('note', { name: 'Author review boundary' })).toContainText(
		'Detailed biography remains unpublished',
	);
	await expect(page.getByRole('heading', { name: 'Skills', exact: true })).toHaveCount(0);

	const dimensions = await page.locator('.portrait-frame').evaluate((element) => {
		const box = element.getBoundingClientRect();
		return { width: box.width, height: box.height };
	});
	expect(dimensions.width).toBeGreaterThan(0);
	expect(dimensions.height / dimensions.width).toBeCloseTo(1.25, 1);
});

test('Now exposes a machine-readable date and the complete snapshot structure', async ({ page }) => {
	const response = await page.goto('/now/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'Now' })).toBeVisible();
	await expect(page.locator('time[datetime="2026-07-21"]')).toHaveText('July 21, 2026');
	for (const heading of [
		'Current focus',
		'Active question',
		'Reading',
		'Changed since last update',
		'Related',
	]) {
		await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
	}
	await expect(page.getByRole('link', { name: 'Browse the writing library' })).toHaveAttribute(
		'href',
		'/writing/',
	);
});

test('editorial pages preserve their content without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	try {
		await page.goto('/about/');
		await expect(page.getByRole('heading', { name: 'Working principles' })).toBeVisible();

		await page.goto('/now/');
		await expect(page.getByRole('heading', { name: 'Changed since last update' })).toBeVisible();
		await expect(page.getByRole('link', { name: 'Browse the writing library' })).toBeVisible();
	} finally {
		await context.close();
	}
});

for (const { label, route } of [
	{ label: 'About', route: '/about/' },
	{ label: 'Now', route: '/now/' },
]) {
	test(`${label} has no serious automated accessibility violations`, async ({ page }) => {
		await page.goto(route);
		await expectNoSeriousAccessibilityViolations(page);
	});
}
