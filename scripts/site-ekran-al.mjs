// Canlı sitelerden proje ekran görüntüsü alır: assets-kaynak/projeler/<slug>/
// masaüstü 1440x900 @ 10/9 = 1600x1000, mobil 390x844 @2 = 780x1688
// Kullanım: node scripts/site-ekran-al.mjs <slug> <dosya-adı> <masaustu|mobil> <url> [bekleme-ms] [tıklanacak metin, | ile birden çok]
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const [slug, ad, tur, url, bekle = '3500', tikla = ''] = process.argv.slice(2);
const dizin = `assets-kaynak/projeler/${slug}`;
await mkdir(dizin, { recursive: true });
const tarayici = await chromium.launch();
const ayar =
  tur === 'mobil'
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 10 / 9 };
const sayfa = await tarayici.newPage({ ...ayar, locale: 'tr-TR' });
await sayfa.goto(url, { waitUntil: 'load', timeout: 60000 });
await sayfa.waitForTimeout(Number(bekle));
for (const metin of tikla.split('|').filter(Boolean)) {
  await sayfa.getByText(new RegExp(`^\\s*${metin}\\s*$`, 'i')).first().click({ timeout: 10000 });
  await sayfa.waitForTimeout(2500);
}
await sayfa.evaluate(() => scrollTo(0, 0));
await sayfa.waitForTimeout(500);
await sayfa.screenshot({ path: `${dizin}/${ad}.png` });
console.log(`${dizin}/${ad}.png  <-  ${url}`);
await tarayici.close();
