import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityViolations } from './accessibility';

test('personal projects are presented as five source-linked investigations', async ({ page }) => {
	const response = await page.goto('/projects/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'Projects as investigations' })).toBeVisible();
	await expect(page.locator('[data-project] h2')).toHaveText([
		'quwait',
		'arcnet',
		'Blackspire',
		'crusty',
		'syncfoundry',
	]);
	for (const [name, repository] of [
		['quwait', 'https://github.com/gme-muriuki/quwait'],
		['syncfoundry', 'https://github.com/gme-muriuki/syncfoundry'],
		['crusty', 'https://github.com/gme-muriuki/crusty'],
		['arcnet', 'https://github.com/gme-muriuki/arcnet'],
		['Blackspire', 'https://github.com/gme-muriuki/Blackspire'],
	]) {
		const investigation = page.locator(`[data-project="${name.toLowerCase()}"]`);
		await expect(investigation.getByRole('heading', { level: 2, name })).toBeVisible();
		await expect(investigation.getByRole('link', { name: `View ${name} source` })).toHaveAttribute(
			'href',
			repository,
		);
	}
});

test('flagship project exposes evidence, boundaries, and related draft writing', async ({ page }) => {
	await page.goto('/projects/');
	const quwait = page.locator('[data-project="quwait"]');

	await expect(quwait.getByText('Exploration', { exact: true })).toBeVisible();
	await expect(quwait.getByText('Active', { exact: true })).toBeVisible();
	for (const heading of ['Question', 'Built', 'Evidence', 'Open questions', 'Related writing']) {
		await expect(quwait.getByRole('heading', { level: 3, name: heading, exact: true })).toBeVisible();
	}
	await expect(
		quwait.getByRole('link', { name: 'Designing the quwait case study as evidence' }),
	).toHaveAttribute('href', '/writing/quwait-design-notes/');
	await expect(page.getByText('No production guarantees.', { exact: true })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Open source' })).toHaveCount(0);
	await expect(page.getByText('Open source record in preparation')).toBeVisible();
});

test('home selected project comes from the featured project query', async ({ page }) => {
	await page.goto('/');
	const selectedProject = page.locator('#projects');

	await expect(selectedProject.getByRole('heading', { level: 3, name: 'quwait' })).toBeVisible();
	await expect(selectedProject.getByRole('link', { name: 'See quwait in all projects' })).toHaveAttribute(
		'href',
		'/projects/#quwait',
	);
	await expect(selectedProject.getByRole('link', { name: 'View quwait source' })).toHaveAttribute(
		'href',
		'https://github.com/gme-muriuki/quwait',
	);
});

test('project index remains complete without JavaScript and reserves detail routes', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	try {
		await page.goto('/projects/');
		await expect(page.locator('[data-project]')).toHaveCount(5);
		await expect(page.getByRole('heading', { name: 'Blackspire' })).toBeVisible();

		const response = await page.goto('/projects/quwait/');
		expect(response?.status()).toBe(404);
	} finally {
		await context.close();
	}
});

test('project index has no serious automated accessibility violations', async ({ page }) => {
	await page.goto('/projects/');
	await expectNoSeriousAccessibilityViolations(page);
});
