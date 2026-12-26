import { defineConfig } from '@playwright/test';
const base = process.env.BASE_URL;
export default defineConfig({ testDir: 'tests/e2e', fullyParallel: true, workers: 4, timeout: 20000, expect: { timeout: 6000 },
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e.json' }]],
  use: { baseURL: base ?? 'http://localhost:3100' },
  projects: [{ name: '390x844 (Phone emulation)', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }, { name: '1440x900', use: { viewport: { width: 1440, height: 900 } } }],
  webServer: base ? undefined : { command: 'npx next start -p 3100', url: 'http://localhost:3100', reuseExistingServer: true } });
