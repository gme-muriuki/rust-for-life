import { expect, test } from '@playwright/test';

test('draft preview exposes the essay title, deck, date, and type', async ({ page }) => {
	const response = await page.goto('/writing/quwait-design-notes/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Designing the quwait case study as evidence',
	);
	await expect(
		page.getByText(
			'A draft framework for explaining a Rust investigation without outrunning its evidence.',
		),
	).toBeVisible();
	await expect(page.locator('time[datetime="2026-07-21"]')).toBeVisible();
	await expect(page.getByText('Design essay', { exact: true })).toBeVisible();
});

test('essay heading hierarchy is reflected in its table of contents', async ({ page }) => {
	await page.goto('/writing/quwait-design-notes/');

	await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
	const contents = page.getByRole('navigation', { name: 'On this page' });
	await expect(contents).toBeVisible();
	const links = contents.getByRole('link');
	await expect(links).toHaveCount(3);
	expect(await links.evaluateAll((items) => items.map((item) => item.getAttribute('href')))).toEqual([
		'#evidence-before-conclusion',
		'#revision-is-part-of-the-record',
		'#questions-still-open',
	]);
});

test('essay exposes revision status and unresolved questions', async ({ page }) => {
	await page.goto('/writing/quwait-design-notes/');

	await expect(page.getByRole('note')).toContainText('Draft for author review');
	await expect(page.getByRole('heading', { name: 'Questions still open' })).toBeVisible();
	await expect(page.getByText('Which claims need narrower language before publication?')).toBeVisible();
});

test('long Rust code scrolls locally without widening a narrow document', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/writing/quwait-design-notes/');

	await expect(page.locator('blockquote')).toContainText('A project page earns trust');
	await expect(page.locator('table')).toBeVisible();
	await expect(page.locator('[data-footnotes]')).toBeVisible();
	await expect(
		page.getByText(
			'quwait_state_transition_observation_that_remains_unverified_across_runtime_boundaries',
			{ exact: true },
		),
	).toBeVisible();

	const codeBlock = page.locator('pre').first();
	await expect(codeBlock).toBeVisible();
	expect(await codeBlock.evaluate((node) => getComputedStyle(node).overflowX)).toBe('auto');

	const dimensions = await page.evaluate(() => ({
		clientWidth: document.documentElement.clientWidth,
		scrollWidth: document.documentElement.scrollWidth,
	}));
	expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

test('code copy enhancement reports success without changing the code', async ({ context, page }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/writing/quwait-design-notes/');

	const code = page.locator('pre code').first();
	const originalCode = await code.textContent();
	const copyButton = page.locator('.code-copy').first();
	await expect(copyButton).toBeVisible();
	await expect(copyButton).toHaveAccessibleName('Copy code');
	await copyButton.click();

	await expect(copyButton).toHaveAccessibleName('Code copied');
	const clipboardCode = await page.evaluate(() => navigator.clipboard.readText());
	expect(clipboardCode.replaceAll('\r\n', '\n')).toBe(originalCode?.replaceAll('\r\n', '\n'));
	expect(await code.textContent()).toBe(originalCode);
});

test('essay content and navigation remain usable without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('/writing/quwait-design-notes/');

	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const code = page.locator('pre code').first();
	await expect(code).toContainText('pub enum Evidence');
	expect(await code.evaluate((node) => getComputedStyle(node).userSelect)).not.toBe('none');
	await expect(page.getByRole('button', { name: 'Copy code' })).toHaveCount(0);

	const firstContentsLink = page
		.getByRole('navigation', { name: 'On this page' })
		.getByRole('link')
		.first();
	await firstContentsLink.click();
	await expect(page).toHaveURL(/#evidence-before-conclusion$/);

	await context.close();
});
