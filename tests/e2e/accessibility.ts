import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export async function expectNoSeriousAccessibilityViolations(page: Page) {
	const results = await new AxeBuilder({ page }).analyze();
	const seriousViolations = results.violations.filter(
		({ impact }) => impact === 'serious' || impact === 'critical',
	);

	expect(
		seriousViolations,
		seriousViolations
			.map(({ id, help, nodes }) => `${id}: ${help} (${nodes.length} affected nodes)`)
			.join('\n'),
	).toEqual([]);
}
