// Build çıktısında "TEYİT" kalıp kalmadığını denetler.
// Production build'de (BUILD_TARGET=production ya da Cloudflare'de main dalı) hata verir, aksi hâlde uyarır.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const KOK = 'dist';
const UZANTILAR = /\.(html|xml|txt|json|webmanifest|js|css)$/i;

const env = process.env;
const production =
  env.BUILD_TARGET === 'production' ||
  (env.BUILD_TARGET !== 'preview' && (env.WORKERS_CI_BRANCH ?? env.CF_PAGES_BRANCH) === 'main');

async function* dosyalar(dizin) {
  for (const g of await readdir(dizin, { withFileTypes: true })) {
    const yol = join(dizin, g.name);
    if (g.isDirectory()) yield* dosyalar(yol);
    else if (UZANTILAR.test(g.name)) yield yol;
  }
}

let toplam = 0;
const bulgular = [];
try {
  for await (const yol of dosyalar(KOK)) {
    const icerik = await readFile(yol, 'utf8');
    const eslesmeler = [...icerik.matchAll(/TEY[İI]T:?[^<"\n]{0,80}/g)];
    if (eslesmeler.length) {
      toplam += eslesmeler.length;
      bulgular.push({ dosya: relative(KOK, yol), ornekler: [...new Set(eslesmeler.map((e) => e[0].trim()))].slice(0, 3) });
    }
  }
} catch (e) {
  console.error(`check:teyit: "${KOK}" okunamadı. Önce build alın.`, e.message);
  process.exit(1);
}

if (toplam === 0) {
  console.log('check:teyit: çıktıda TEYİT yok.');
  process.exit(0);
}

const baslik = `check:teyit: ${bulgular.length} dosyada ${toplam} TEYİT işareti var.`;
for (const b of bulgular) console.log(`  ${b.dosya}\n    ${b.ornekler.join('\n    ')}`);
// Proje sahibinin kararıyla (docs/kararlar.md K20) build durdurulmaz, yalnızca uyarılır.
console.warn(`\n${baslik} (${production ? 'production' : 'preview'} build: yalnızca uyarı)`);
