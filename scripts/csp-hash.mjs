// dist/ içindeki satır içi çalıştırılabilir script'lerin sha256 özetlerini dist/_headers'taki CSP'ye ekler.
// public/_headers'ta script-src içindeki __SCRIPT_OZETLERI__ yer tutucusunun yerine yazılır.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function* html(d) {
  for (const g of await readdir(d, { withFileTypes: true })) {
    const y = join(d, g.name);
    if (g.isDirectory()) yield* html(y);
    else if (g.name.endsWith('.html')) yield y;
  }
}

const ozetler = new Set();
for await (const dosya of html('dist')) {
  const icerik = await readFile(dosya, 'utf8');
  for (const m of icerik.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const nitelik = m[1] ?? '';
    if (/\ssrc=/.test(nitelik) || /type="application\/ld\+json"/.test(nitelik)) continue;
    if (!m[2].trim()) continue;
    ozetler.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
}

const yol = 'dist/_headers';
const basliklar = await readFile(yol, 'utf8');
if (!basliklar.includes('__SCRIPT_OZETLERI__')) {
  console.error('csp-hash: dist/_headers içinde __SCRIPT_OZETLERI__ yok.');
  process.exit(1);
}
await writeFile(yol, basliklar.replace('__SCRIPT_OZETLERI__', [...ozetler].join(' ')));
console.log(`csp-hash: ${ozetler.size} satır içi script özeti CSP'ye eklendi.`);
