import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:4173/snake-roguelite/', trace: 'retain-on-failure' },
  webServer: { command: 'npm run build && npm run preview -- --host 127.0.0.1', port: 4173, reuseExistingServer: false, timeout: 120_000 },
  projects: [
    { name: 'desktop-edge', use: { ...devices['Desktop Chrome'], channel: 'msedge', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-edge', use: { ...devices['Pixel 7'], channel: 'msedge', viewport: { width: 390, height: 844 } } }
  ]
});
