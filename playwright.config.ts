import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';
const packageManager = process.env.CI ? 'pnpm' : 'corepack pnpm';

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['line']] : 'list',
	use: {
		baseURL,
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				channel: process.env.CI ? undefined : 'msedge',
			},
		},
	],
	webServer: {
		command: `${packageManager} run build && ${packageManager} run preview:test`,
		env: {
			CONTENT_PREVIEW_DRAFTS: 'true',
		},
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
