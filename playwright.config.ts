import { defineConfig, devices } from '@playwright/test';

const port = 4321;
const base = process.env['BASE'] ?? '/harborwatch-ddd-workshop';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}${base}/`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
    ...(process.env['ALL_BROWSERS']
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 720 } } },
          { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 720 } } },
        ]
      : []),
  ],
  webServer: {
    // --ignore-lock keeps the server in the foreground (Astro backgrounds it when it detects an agent).
    command: `pnpm preview --port ${port} --ignore-lock`,
    url: `http://localhost:${port}${base}/`,
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
  },
});
