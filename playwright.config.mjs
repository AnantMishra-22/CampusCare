import { defineConfig } from '@playwright/test'

const port = Number(process.env.CAMPUSCARE_TEST_PORT ?? 4175)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    channel: process.env.CAMPUSCARE_BROWSER_CHANNEL,
    trace: 'retain-on-failure',
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 40_000,
  },
})
