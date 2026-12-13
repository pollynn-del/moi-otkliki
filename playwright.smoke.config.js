import { defineConfig } from '@playwright/test';

const baseURL = process.env.SMOKE_TEST_URL;
if (!baseURL || !URL.canParse(baseURL) || new URL(baseURL).protocol !== 'https:') {
  throw new Error('Set SMOKE_TEST_URL to the HTTPS address of the published app.');
}

export default defineConfig({
  testDir: './smoke',
  outputDir: 'test-results/smoke',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/smoke', open: 'never' }]],
  use: {
    baseURL,
    channel: process.env.CI ? undefined : process.env.PLAYWRIGHT_CHROME_CHANNEL || undefined,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
});
