// assets-kaynak/projeler/<slug>/ altındaki görselleri src/assets/projeler/<slug>/ altına kopyalar.
// Sonra proje YAML'ındaki kapak/ekranlar yollarını elle güncelleyin (yer-tutucu yerine).
import { cp, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const KAYNAK = 'assets-kaynak/projeler';
const HEDEF = 'src/assets/projeler';
const GORSEL = /\.(png|jpe?g|webp|avif|svg)$/i;

const varMi = (p) => stat(p).then(() => true, () => false);
if (!(await varMi(KAYNAK))) {
  console.log(`${KAYNAK} yok, kopyalanacak görsel yok.`);
  process.exit(0);
}
for (const slug of await readdir(KAYNAK)) {
  const dizin = join(KAYNAK, slug);
  if (!(await stat(dizin)).isDirectory()) continue;
  const dosyalar = (await readdir(dizin)).filter((d) => GORSEL.test(d));
  for (const d of dosyalar) await cp(join(dizin, d), join(HEDEF, slug, d));
  console.log(`${slug}: ${dosyalar.length} görsel -> ${HEDEF}/${slug}/  (src/content/projeler/${slug}.yaml yollarını güncelleyin)`);
}
