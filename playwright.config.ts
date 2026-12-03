import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4188/tic-emotion-cards/',
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4188 --strictPort --bypass-lock --base=/tic-emotion-cards/',
    url: 'http://127.0.0.1:4188/tic-emotion-cards/',
    reuseExistingServer: false,
  },
})
