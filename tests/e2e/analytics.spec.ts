import { expect, test } from '@playwright/test';

test('analytics is absent when no production provider is configured', async ({ page }) => {
	const analyticsRequests: string[] = [];
	page.on('request', (request) => {
		const url = new URL(request.url());
		if (url.hostname !== '127.0.0.1' && /plausible|analytics|umami|fathom/i.test(url.hostname)) {
			analyticsRequests.push(request.url());
		}
	});

	await page.goto('/');
	await page
		.getByRole('navigation', { name: 'Primary navigation' })
		.getByRole('link', { name: 'Projects', exact: true })
		.click();

	await expect(page.locator('[data-analytics-config]')).toHaveCount(0);
	expect(analyticsRequests).toEqual([]);
});

test('site behavior is unchanged when analytics hosts are blocked', async ({ page }) => {
	await page.route('**/*', (route) => {
		const url = new URL(route.request().url());
		if (url.hostname !== '127.0.0.1' && /plausible|analytics|umami|fathom/i.test(url.hostname)) {
			return route.abort();
		}
		return route.continue();
	});

	await page.goto('/projects/open-source/');
	await expect(page.getByRole('heading', { level: 1, name: 'Upstream work, with context' })).toBeVisible();
	await expect(page.getByRole('link', { name: /#434.*Rust-style integer literal/i })).toBeVisible();
});
