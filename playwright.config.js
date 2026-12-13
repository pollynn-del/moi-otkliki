import { defineConfig } from '@playwright/test';

const host = '127.0.0.1';
const port = 49173;
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || undefined,
  },
  webServer: {
    command: `npm run dev -- --host ${host} --port ${port} --strictPort`,
    url: baseURL,
  },
});
