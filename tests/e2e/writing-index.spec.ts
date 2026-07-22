import { expect, test } from '@playwright/test';

test('writing library gives essays, journals, and field notes distinct sections', async ({ page }) => {
	await page.goto('/writing/');

	await expect(page.getByRole('heading', { level: 1, name: 'Writing in layers' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 2, name: 'Design essays' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 2, name: 'Project journals' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 2, name: 'Field notes' })).toBeVisible();

	await expect(page.getByRole('link', { name: 'Designing the quwait case study as evidence' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Building an evidence ledger for quwait' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Separating observation from inference' })).toBeVisible();
});

test('type filters use durable URLs and restore through browser history', async ({ page }) => {
	await page.goto('/writing/');
	const filters = page.getByRole('navigation', { name: 'Filter writing' });
	await filters.getByRole('link', { name: 'Field notes' }).click();

	await expect(page).toHaveURL('/writing/?kind=field-note');
	await expect(page.locator('[data-writing-item]:visible')).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Separating observation from inference' })).toBeVisible();

	await page.goBack();
	await expect(page).toHaveURL('/writing/');
	await expect(page.locator('[data-writing-item]:visible')).toHaveCount(3);
});

test('topic and series archives are deterministic and ordered', async ({ page }) => {
	let response = await page.goto('/tags/rust/');
	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'Writing about Rust' })).toBeVisible();
	await expect(page.locator('[data-writing-item]')).toHaveCount(3);

	response = await page.goto('/series/quwait-investigation/');
	expect(response?.ok()).toBe(true);
	await expect(
		page.getByRole('heading', { level: 1, name: 'Quwait investigation' }),
	).toBeVisible();
	const titles = page.locator('[data-writing-item] h2 a');
	await expect(titles).toHaveText([
		'Building an evidence ledger for quwait',
		'Designing the quwait case study as evidence',
	]);

	response = await page.goto('/tags/not-a-real-topic/');
	expect(response?.status()).toBe(404);
});

test('every draft preview item remains directly reachable without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('/writing/?kind=field-note');

	await expect(page.locator('[data-writing-item]')).toHaveCount(3);
	const noteLink = page.getByRole('link', { name: 'Separating observation from inference' });
	await noteLink.click();
	await expect(page.getByRole('heading', { level: 1, name: 'Separating observation from inference' })).toBeVisible();

	await context.close();
});

test('series pages and reading pages expose real adjacent links', async ({ page }) => {
	await page.goto('/writing/quwait-journal-01/');
	const seriesNavigation = page.getByRole('navigation', { name: 'More in this series' });
	await expect(
		seriesNavigation.getByRole('link', { name: 'Next Designing the quwait case study as evidence' }),
	).toHaveAttribute('rel', 'next');
});
