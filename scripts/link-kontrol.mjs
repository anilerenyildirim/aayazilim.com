// dist içindeki tüm HTML'lerde iç bağlantıları (href, src, srcset) denetler; hedef dosya yoksa hata verir.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const KOK = 'dist';
async function* html(d) {
  for (const g of await readdir(d, { withFileTypes: true })) {
    const y = join(d, g.name);
    if (g.isDirectory()) yield* html(y);
    else if (g.name.endsWith('.html')) yield y;
  }
}
const var_ = async (p) => stat(p).then(() => true, () => false);
async function hedefVar(yol) {
  const temiz = decodeURI(yol.split(/[?#]/)[0]);
  if (temiz.endsWith('/')) return var_(join(KOK, temiz, 'index.html'));
  return (await var_(join(KOK, temiz))) || var_(join(KOK, temiz, 'index.html'));
}

const kirik = new Map();
let sayi = 0;
for await (const dosya of html(KOK)) {
  const icerik = await readFile(dosya, 'utf8');
  const adaylar = [
    ...[...icerik.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...icerik.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])),
  ];
  for (const a of adaylar) {
    if (!a.startsWith('/') || a.startsWith('//') || a.startsWith('/api/')) continue;
    sayi++;
    if (!(await hedefVar(a))) kirik.set(a, [...(kirik.get(a) ?? []), dosya]);
  }
}
if (kirik.size) {
  for (const [a, d] of kirik) console.error(`KIRIK ${a}  (${d.length} sayfada, örn. ${d[0]})`);
  process.exit(1);
}
console.log(`link-kontrol: ${sayi} iç bağlantı denetlendi, kırık yok.`);
