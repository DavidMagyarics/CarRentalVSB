import { defineConfig, devices } from '@playwright/test';
import { API_URL, APP_URL, BACKEND_PORT, FRONTEND_PORT } from './tests/env';

// Acceptance tests drive the real AI-generated app (ai-version/) like a user would: a real
// backend with a fresh database and a real frontend, on their own ports (8099/5199) so they
// never collide with an app you have running (8010/5180, 8000/5173).
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['json', { outputFile: '.tmp/results.json' }], ['html', { open: 'never' }]],
  use: {
    baseURL: APP_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // Deletes the old test database and starts uvicorn, logging into .tmp/backend.log.
      command: 'node scripts/start-backend.mjs',
      url: `${API_URL}/cars/`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: { BACKEND_PORT: String(BACKEND_PORT), CORS_ORIGINS: APP_URL },
    },
    {
      command: `npx vite --port ${FRONTEND_PORT} --strictPort`,
      cwd: '../frontend',
      url: APP_URL,
      reuseExistingServer: false,
      timeout: 60_000,
      env: { VITE_API_URL: API_URL },
    },
  ],
});
