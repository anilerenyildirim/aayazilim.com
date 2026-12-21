// Herhangi bir HTML belgesini (belgeler/) A4 PDF'e çevirir; sayfa düzeni CSS @page'den gelir.
// Kullanım: node scripts/belge-pdf.mjs <kaynak.html> <çıktı.pdf> [--onizleme <klasör>]
import { mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const arg = process.argv.slice(2);
const oi = arg.indexOf('--onizleme');
const onizleme = oi >= 0 ? resolve(arg[oi + 1]) : null;
const [kaynak, cikti] = arg.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1)).map((a) => resolve(a));
if (!kaynak || !cikti) throw new Error('Kullanım: node scripts/belge-pdf.mjs <kaynak.html> <çıktı.pdf> [--onizleme <klasör>]');

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ viewport: { width: 794, height: 1123 } });
await sayfa.goto(pathToFileURL(kaynak).href, { waitUntil: 'load' });
await sayfa.evaluate(() => document.fonts.ready);
const eksik = await sayfa.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
if (eksik.length) throw new Error(`Yüklenmeyen görsel: ${eksik.join(', ')}`);
await mkdir(dirname(cikti), { recursive: true });
await sayfa.emulateMedia({ media: 'print' });
await sayfa.pdf({ path: cikti, preferCSSPageSize: true, printBackground: true });
if (onizleme) {
  // PDF'in sayfalarını görmek için: aynı içeriği yazdırma görünümünde tam sayfa ekran görüntüsü.
  await mkdir(onizleme, { recursive: true });
  await sayfa.screenshot({ path: resolve(onizleme, 'tam.png'), fullPage: true });
}
await tarayici.close();
const { size } = await stat(cikti);
console.log(`belge-pdf: ${cikti} (${Math.round(size / 1024)} KB)`);
