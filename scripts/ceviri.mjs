// İçerik çevirisi yardımcı aracı.
//   node scripts/ceviri.mjs cikar               -> ceviri-gecici/kaynak.json (çevrilecek TR/EN metinler)
//   node scripts/ceviri.mjs birlestir <dil>     -> ceviri-gecici/<dil>.json'daki çevirileri YAML'lara ekler
//   node scripts/ceviri.mjs eksik <dil>         -> o dilde eksik metinleri listeler
// Kapsam: src/content/hizmetler, projeler, firma. Bir eşlemede hem "tr" hem "en" varsa çevrilecek alandır.
// Arayüz metinleri (metinler/<dil>.yaml) ve yasal metinler (yasal/<dil>/*.md) ayrı dosyalardır.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parseDocument, isMap, isSeq } from 'yaml';

const KLASORLER = ['src/content/hizmetler', 'src/content/projeler', 'src/content/firma'];
const GECICI = 'ceviri-gecici';

async function dosyalar() {
  const liste = [];
  for (const k of KLASORLER) for (const d of await readdir(k)) if (d.endsWith('.yaml')) liste.push(join(k, d).replaceAll('\\', '/'));
  return liste;
}

/** tr+en içeren eşlemeleri bul: [{ yol: [...], tr, en, node }] */
function gez(node, yol, sonuc) {
  if (isMap(node)) {
    const anahtarlar = node.items.map((p) => String(p.key?.value ?? p.key));
    if (anahtarlar.includes('tr') && anahtarlar.includes('en')) {
      sonuc.push({ yol, tr: node.get('tr', true)?.toJSON?.() ?? node.get('tr'), en: node.get('en', true)?.toJSON?.() ?? node.get('en'), node });
      return;
    }
    for (const p of node.items) gez(p.value, [...yol, String(p.key?.value ?? p.key)], sonuc);
  } else if (isSeq(node)) {
    node.items.forEach((o, i) => gez(o, [...yol, i], sonuc));
  }
}

async function cikar() {
  const kaynak = {};
  for (const d of await dosyalar()) {
    const doc = parseDocument(await readFile(d, 'utf8'));
    const sonuc = [];
    gez(doc.contents, [], sonuc);
    for (const s of sonuc) {
      const id = `${d.replace('src/content/', '')}#${s.yol.join('.')}`;
      kaynak[id] = { tr: s.tr, en: s.en, tur: s.yol.at(-1) === 'yol' ? 'url-slug' : Array.isArray(s.en) ? 'liste' : 'metin' };
    }
  }
  await mkdir(GECICI, { recursive: true });
  await writeFile(join(GECICI, 'kaynak.json'), JSON.stringify(kaynak, null, 2));
  console.log(`cikar: ${Object.keys(kaynak).length} alan -> ${GECICI}/kaynak.json`);
}

async function birlestir(dil) {
  const ceviri = JSON.parse(await readFile(join(GECICI, `${dil}.json`), 'utf8'));
  let eklenen = 0;
  const kullanilan = new Set();
  for (const d of await dosyalar()) {
    const doc = parseDocument(await readFile(d, 'utf8'));
    const sonuc = [];
    gez(doc.contents, [], sonuc);
    let degisti = false;
    for (const s of sonuc) {
      const id = `${d.replace('src/content/', '')}#${s.yol.join('.')}`;
      if (!(id in ceviri)) continue;
      kullanilan.add(id);
      const deger = ceviri[id];
      if (Array.isArray(s.en) !== Array.isArray(deger)) throw new Error(`${id}: tür uyuşmuyor`);
      if (Array.isArray(deger) && deger.length !== s.en.length) throw new Error(`${id}: liste uzunluğu ${deger.length}, beklenen ${s.en.length}`);
      s.node.set(dil, doc.createNode(deger));
      // Satır içi { tr, en } eşlemeleri satır içi kalsın
      degisti = true;
      eklenen++;
    }
    if (degisti) await writeFile(d, doc.toString({ lineWidth: 0 }));
  }
  const fazla = Object.keys(ceviri).filter((k) => !kullanilan.has(k));
  if (fazla.length) console.warn(`birlestir: kaynakta olmayan ${fazla.length} anahtar atlandı:`, fazla.slice(0, 5));
  console.log(`birlestir ${dil}: ${eklenen} alan eklendi`);
}

async function eksik(dil) {
  let say = 0;
  for (const d of await dosyalar()) {
    const doc = parseDocument(await readFile(d, 'utf8'));
    const sonuc = [];
    gez(doc.contents, [], sonuc);
    for (const s of sonuc) {
      if (!s.node.has(dil)) {
        say++;
        console.log(`${d}#${s.yol.join('.')}`);
      }
    }
  }
  console.log(`eksik ${dil}: ${say}`);
  if (say) process.exitCode = 1;
}

const [komut, dil] = process.argv.slice(2);
if (komut === 'cikar') await cikar();
else if (komut === 'birlestir' && dil) await birlestir(dil);
else if (komut === 'eksik' && dil) await eksik(dil);
else {
  console.error('kullanım: node scripts/ceviri.mjs cikar | birlestir <dil> | eksik <dil>');
  process.exit(1);
}
