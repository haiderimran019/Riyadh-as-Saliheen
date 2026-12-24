import { resolve } from 'node:path'
import { defineConfig } from '@playwright/test'

// Tests start their own copy of the app: sign-in is off, private settings are
// ignored and account data goes to a Git-ignored folder, never to .data.
process.env.RIYAD_DATA_DIR ??= resolve('backend-test-data/e2e')

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  reporter: 'line',
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:5188' },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: 'node scripts/dev-reader.mjs',
    env: { UI_PORT: '5188', API_PORT: '8788', RIYAD_REQUIRE_GOOGLE: '0', RIYAD_SKIP_ENV_FILE: '1' },
    url: 'http://127.0.0.1:5188/',
    reuseExistingServer: false,
  },
})
