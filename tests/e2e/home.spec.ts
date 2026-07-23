import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityViolations } from './accessibility';

test('serialized home HTML exposes the static portfolio shell', async ({ request }) => {
	const response = await request.get('/');

	expect(response.ok()).toBe(true);

	const html = await response.text();

	expect(html).toContain('<main');
	expect(html).toContain('Skip to content');
	expect(html).toContain('aria-label="Primary navigation"');
});

test('desktop home exposes its identity and primary landmarks', async ({ page }) => {
	await page.goto('/');

	await expect(page).toHaveTitle(/James Muriuki/);
	await expect(page.locator('main')).toHaveCount(1);
	await expect(page.getByRole('heading', { level: 1, name: 'James Muriuki' })).toBeVisible();
	await expect(page.locator('.portrait-frame--home img')).toBeVisible();
	await expect(page.locator('.portrait-frame--home img')).toHaveAttribute('alt', '');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main-content');

	const navigation = page.getByRole('navigation', { name: 'Primary navigation' });
	await expect(navigation).toBeVisible();
	await expect(navigation.getByRole('link')).toHaveCount(4);
});

test('home writing section is populated from the shared draft-preview collection', async ({ page }) => {
	await page.goto('/');

	const writing = page.locator('#writing');
	await expect(writing.locator('[data-writing-item]')).toHaveCount(3);
	await expect(
		writing.getByRole('link', { name: 'Designing the quwait case study as evidence' }),
	).toBeVisible();
	await expect(writing.getByRole('link', { name: 'Building an evidence ledger for quwait' })).toBeVisible();
	await expect(writing.getByRole('link', { name: 'Separating observation from inference' })).toBeVisible();
});

test('mobile home keeps navigation and content within a 360px viewport', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/');

	await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 1, name: 'James Muriuki' })).toBeVisible();

	const dimensions = await page.evaluate(() => ({
		clientWidth: document.documentElement.clientWidth,
		scrollWidth: document.documentElement.scrollWidth,
	}));

	expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

test('home has no serious automated accessibility violations', async ({ page }) => {
	await page.goto('/');
	await expectNoSeriousAccessibilityViolations(page);
});

test('navigation and the complete home sequence work with JavaScript disabled', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	try {
		await page.goto('/');

		await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'A durable place for work in progress.' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Reasoning before polish.' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Projects presented as investigations.' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Contribution history, with context.' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Follow the work as the record grows.' })).toBeVisible();
	} finally {
		await context.close();
	}
});
