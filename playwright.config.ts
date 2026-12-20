import { defineConfig, devices } from '@playwright/test';

// Testler build çıktısını Worker ile birlikte çalıştırır (form API'si dahil).
// Önce: npm run build && npx wrangler d1 migrations apply aayazilim-iletisim --local -c wrangler.yerel.toml
export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/hazirlik.ts',
  fullyParallel: true,
  retries: 1,
  use: { baseURL: 'http://127.0.0.1:8788', trace: 'retain-on-failure' },
  projects: [
    { name: 'masaustu', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobil', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } } },
  ],
  webServer: {
    command: 'npx wrangler dev -c wrangler.yerel.toml --port 8788',
    url: 'http://127.0.0.1:8788',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
