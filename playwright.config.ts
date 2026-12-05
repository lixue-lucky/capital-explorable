import { defineConfig } from '@playwright/test';

/**
 * STRICTLY ON-DEMAND E2E CONFIGURATION
 * Only run when explicitly requested by the user via `npm run test:e2e`.
 * Uses local macOS Google Chrome (`channel: 'chrome'`) to avoid redundant browser binary downloads.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5174',
    channel: 'chrome',
    headless: true,
    viewport: { width: 375, height: 603 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 5174 --strictPort',
    url: 'http://127.0.0.1:5174',
    reuseExistingServer: true,
    timeout: 15_000,
  },
});
