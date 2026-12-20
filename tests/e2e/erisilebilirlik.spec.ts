import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Sitemap'teki tüm sayfalar + 404, WCAG 2.2 AA kuralları.
const yollar = [
  ...[...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/aayazilim\.com([^<]*)<\/loc>/g)].map((m) => m[1]),
  '/yok/',
];

// Şerit açıkken de denetlensin: tercih kaydedilmez. Açılış ekranı atlanır (süs, aria-hidden).
// Animasyonların bitmiş hâli denetlensin: kaydırınca belirme gibi ara kareler (yarı saydam) kontrast ölçümünü yanıltır.
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => sessionStorage.setItem('aa-acilis', '1'));
});

for (const yol of yollar) {
  test(`axe ${yol}`, async ({ page }) => {
    await page.goto(yol);
    const sonuc = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .exclude('.cf-turnstile')
      .analyze();
    expect(sonuc.violations.map((v) => `${v.id}: ${v.nodes.length} öğe`)).toEqual([]);
  });
}

// Koyu temada da kontrast ve diğer kurallar
for (const yol of ['/', '/projeler/', '/projeler/onlinemenu-qr/', '/hizmetler/ozel-yazilim-gelistirme/', '/iletisim/', '/cerez-politikasi/']) {
  test(`axe koyu ${yol}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('aa-tema', 'koyu'));
    await page.goto(yol);
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'koyu');
    const sonuc = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .exclude('.cf-turnstile')
      .analyze();
    expect(sonuc.violations.map((v) => `${v.id}: ${v.nodes.length} öğe`)).toEqual([]);
  });
}
