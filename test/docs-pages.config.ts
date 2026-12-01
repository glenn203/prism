import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  testDir: './',
  testMatch: 'docs-pages.test.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:6007', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node scripts/serve-docs.mjs',
    cwd: repo,
    url: 'http://127.0.0.1:6007/index.json',
    reuseExistingServer: !process.env.CI,
    // Storybook is built first when storybook-static is missing; 60s is tight
    // on a slow machine.
    timeout: 300_000,
  },
});
