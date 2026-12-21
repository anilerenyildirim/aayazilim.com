// Şirket profili broşürünü (belgeler/sirket-profili/profil.html) A4 PDF'e çevirir.
// Kullanım: npm run belge:profil [-- <çıktı.pdf>] [--onizleme <klasör>]
//   --onizleme: her sayfanın PNG görüntüsünü de verir (gözle kontrol için).
import { mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright';

const KOK = resolve(import.meta.dirname, '..');
const KLASOR = resolve(KOK, 'belgeler/sirket-profili');
const PROJELER = ['fabrikadann', 'order-cabuk-randevu', 'onlinemenu-qr', 'konfor-temizlik', 'order-pos', 'orbit-360'];

const arg = process.argv.slice(2);
const onizlemeSira = arg.indexOf('--onizleme');
const onizleme = onizlemeSira >= 0 ? resolve(arg[onizlemeSira + 1]) : null;
const cikti = resolve(arg.find((a, i) => !a.startsWith('--') && !(onizlemeSira >= 0 && i === onizlemeSira + 1)) ?? resolve(KLASOR, 'A&A Yazılım şirket profili.pdf'));

// 1. Proje ekranları: 16:10 masaüstü görüntüleri, PDF küçük kalsın diye JPEG.
await mkdir(resolve(KLASOR, 'gorseller'), { recursive: true });
for (const p of PROJELER) {
  await sharp(resolve(KOK, `src/assets/projeler/${p}/masaustu-1.png`))
    .resize({ width: 1100 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(resolve(KLASOR, `gorseller/${p}.jpg`));
}

// 2. HTML → PDF
const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ viewport: { width: 794, height: 1123 } });
await sayfa.goto(pathToFileURL(resolve(KLASOR, 'profil.html')).href, { waitUntil: 'load' });
await sayfa.evaluate(() => document.fonts.ready);
const eksik = await sayfa.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
const fontlar = await sayfa.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length);
if (eksik.length) throw new Error(`Yüklenmeyen görsel: ${eksik.join(', ')}`);
if (!fontlar) throw new Error('Red Hat Display yüklenmedi');

if (onizleme) {
  await mkdir(onizleme, { recursive: true });
  const sayfalar = await sayfa.locator('.sayfa').all();
  for (const [i, s] of sayfalar.entries()) await s.screenshot({ path: resolve(onizleme, `sayfa-${i + 1}.png`) });
}

await mkdir(dirname(cikti), { recursive: true });
await sayfa.emulateMedia({ media: 'print' });
await sayfa.pdf({ path: cikti, preferCSSPageSize: true, printBackground: true });
await tarayici.close();
const { size } = await stat(cikti);
console.log(`sirket-profili: ${cikti} (${Math.round(size / 1024)} KB, yüklü font yüzü: ${fontlar})`);
