// Sitemap'teki tüm sayfaları gezip konsol hatalarını ve CSP ihlallerini listeler.
// Kullanım: node scripts/konsol-kontrol.mjs [taban-url]   (önce: npx wrangler pages dev dist --port 8788)
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const taban = process.argv[2] ?? 'http://127.0.0.1:8788';
const yollar = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/aayazilim\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
const b = await chromium.launch();
const p = await b.newPage();
const hatalar = [];
p.on('console', (m) => { if (m.type() === 'error') hatalar.push(`${p.url()} :: ${m.text()}`); });
p.on('pageerror', (e) => hatalar.push(`${p.url()} :: ${e.message}`));
for (const y of yollar) {
  await p.goto(taban + y, { waitUntil: 'load' });
  if (y.includes('iletisim') || y.includes('contact')) await p.waitForTimeout(3000);
}
const r = await p.request.get(taban + '/');
console.log('CSP:', r.headers()['content-security-policy'] ? 'var' : 'YOK');
console.log(`${yollar.length} sayfa gezildi; konsol hatası: ${hatalar.length}`);
hatalar.slice(0, 15).forEach((h) => console.log('  ' + h));
await b.close();
process.exit(hatalar.length ? 1 : 0);
