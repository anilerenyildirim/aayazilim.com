// Kullanım: node scripts/ekran-goruntusu.mjs <taban-url> <yol1,yol2> [genislikler]
// Çıktı: ekran-goruntuleri/<yol>-<genislik>.png (tam sayfa)
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const [taban = 'http://localhost:4321', yollar = '/', gen = '360,768,1280,1920'] = process.argv.slice(2);
await mkdir('ekran-goruntuleri', { recursive: true });
const tarayici = await chromium.launch();
for (const g of gen.split(',').map(Number)) {
  const sayfa = await tarayici.newPage({ viewport: { width: g, height: 900 } });
  for (const yol of yollar.split(',')) {
    await sayfa.goto(taban + yol, { waitUntil: 'load' });
    await sayfa.waitForTimeout(yol.includes('iletisim') || yol.includes('contact') ? 2500 : 300);
    const tasma = await sayfa.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const ad = (yol.replace(/\//g, '_').replace(/^_|_$/g, '') || 'anasayfa') + `-${g}.png`;
    await sayfa.screenshot({ path: `ekran-goruntuleri/${ad}`, fullPage: true });
    console.log(`${ad}${tasma > 0 ? `  YATAY TAŞMA: ${tasma}px` : ''}`);
  }
  await sayfa.close();
}
await tarayici.close();
