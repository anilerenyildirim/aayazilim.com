// assets-kaynak/projeler/<slug>/ altındaki görselleri src/assets/projeler/<slug>/ altına kopyalar.
// Ekran görüntülerini sitedeki çerçeve oranına getirir:
//   masaustu-*.png, kapak.png  -> 16:10 (ortadan kırpılır; boş kenarlar gider)
//   mobil-*.png                -> 390:844 (kısa ise sayfanın alt rengiyle aşağı uzatılır, uzun ise alttan kırpılır)
// Logolar (logo*.svg/png) ve diğer dosyalar olduğu gibi kopyalanır.
// Sonra proje YAML'ındaki kapak/ekranlar yollarını gerekirse güncelleyin.
import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const KAYNAK = 'assets-kaynak/projeler';
const HEDEF = 'src/assets/projeler';
const GORSEL = /\.(png|jpe?g|webp|avif|svg)$/i;
const MASAUSTU_ORAN = 16 / 10;
const MOBIL_ORAN = 390 / 844;

const varMi = (p) => stat(p).then(() => true, () => false);

/** Görselin en alt satırının ortalama rengi (ham piksellerden). */
async function altRengi(dosya) {
  const { width, height } = await sharp(dosya).metadata();
  const { data, info } = await sharp(dosya)
    .extract({ left: 0, top: height - 2, width, height: 2 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const toplam = [0, 0, 0];
  for (let i = 0; i < data.length; i += info.channels) for (let k = 0; k < 3; k++) toplam[k] += data[i + k];
  const n = data.length / info.channels;
  const [r, g, b] = toplam.map((t) => Math.round(t / n));
  return { r, g, b, alpha: 1 };
}

async function masaustuHazirla(giris, cikis) {
  const { width, height } = await sharp(giris).metadata();
  const oran = width / height;
  if (Math.abs(oran - MASAUSTU_ORAN) < 0.01) return cp(giris, cikis);
  const [w, h] = oran > MASAUSTU_ORAN ? [Math.round(height * MASAUSTU_ORAN), height] : [width, Math.round(width / MASAUSTU_ORAN)];
  // Genişse ortadan, uzunsa üstten kırp (sayfanın başı görünsün).
  const left = Math.round((width - w) / 2);
  await sharp(giris).extract({ left, top: 0, width: w, height: h }).png().toFile(cikis);
}

async function mobilHazirla(giris, cikis) {
  const { width, height } = await sharp(giris).metadata();
  const hedefYukseklik = Math.round(width / MOBIL_ORAN);
  if (Math.abs(height - hedefYukseklik) <= 2) return cp(giris, cikis);
  if (height > hedefYukseklik) {
    await sharp(giris).extract({ left: 0, top: 0, width, height: hedefYukseklik }).png().toFile(cikis);
  } else {
    const renk = await altRengi(giris);
    await sharp(giris).extend({ bottom: hedefYukseklik - height, background: renk }).png().toFile(cikis);
  }
}

if (!(await varMi(KAYNAK))) {
  console.log(`${KAYNAK} yok, kopyalanacak görsel yok.`);
  process.exit(0);
}
for (const slug of await readdir(KAYNAK)) {
  const dizin = join(KAYNAK, slug);
  if (!(await stat(dizin)).isDirectory()) continue;
  const dosyalar = (await readdir(dizin)).filter((d) => GORSEL.test(d));
  if (!dosyalar.length) continue;
  await mkdir(join(HEDEF, slug), { recursive: true });
  for (const d of dosyalar) {
    const giris = join(dizin, d);
    const cikis = join(HEDEF, slug, d);
    if (/^(masaustu|kapak)/i.test(d) && !d.endsWith('.svg')) await masaustuHazirla(giris, cikis);
    else if (/^mobil/i.test(d) && !d.endsWith('.svg')) await mobilHazirla(giris, cikis);
    else await cp(giris, cikis);
  }
  console.log(`${slug}: ${dosyalar.length} görsel -> ${HEDEF}/${slug}/`);
}
