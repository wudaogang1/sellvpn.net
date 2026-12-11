import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
const colorSchemes = ['light', 'dark'] as const

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  workers: 2,
  reporter: 'list',
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: 'pnpm run docs:preview -a 127.0.0.1 -p 4173 -c-1',
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: colorSchemes.flatMap(colorScheme => [
    {
      name: `desktop-${colorScheme}`,
      testIgnore: ['**/back-to-top.spec.ts', '**/table-edge-contrast.spec.ts'],
      use: { viewport: { width: 1440, height: 900 }, colorScheme },
    },
    {
      name: `mobile-${colorScheme}`,
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme },
    },
  ]),
})
