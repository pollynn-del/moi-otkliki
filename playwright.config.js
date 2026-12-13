import { defineConfig } from '@playwright/test';

const host = '127.0.0.1';
const port = 49173;
const baseURL = `http://${host}:${port}/moi-otkliki/`;

export default defineConfig({
  testDir: './tests',
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    channel: process.env.CI ? undefined : process.env.PLAYWRIGHT_CHROME_CHANNEL || undefined,
  },
  webServer: {
    command: `npm run dev -- --host ${host} --port ${port} --strictPort`,
    url: baseURL,
  },
});
