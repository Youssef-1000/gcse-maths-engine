import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  timeout: 120000,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173/gcse-maths-engine/',
    launchOptions: { executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined },
  },
  webServer: {
    command:
      'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock --base /gcse-maths-engine/',
    url: 'http://127.0.0.1:4173/gcse-maths-engine/',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true } },
  ],
})
