// assets-kaynak/projeler/<slug>/ altındaki görselleri src/assets/projeler/<slug>/ altına kopyalar.
// Ekran görüntülerini sitedeki çerçeve oranına getirir:
//   masaustu-*.png, kapak.png  -> 16:10 (genişse: kenarlar düz renkse o renkle, değilse görselin bulanık hâliyle uzatılır; kesilmez)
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

/** Kenar satırı tek renk mi? (kanal standart sapması düşükse uzatma görünmez) */
async function kenarDuzMu(dosya, kenar) {
  const { width, height } = await sharp(dosya).metadata();
  const { data, info } = await sharp(dosya)
    .extract({ left: 0, top: kenar === 'alt' ? height - 2 : 0, width, height: 2 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let enBuyuk = 0;
  for (let k = 0; k < 3; k++) {
    let t = 0;
    let t2 = 0;
    let n = 0;
    for (let i = k; i < data.length; i += info.channels) {
      t += data[i];
      t2 += data[i] * data[i];
      n++;
    }
    enBuyuk = Math.max(enBuyuk, Math.sqrt(Math.max(t2 / n - (t / n) ** 2, 0)));
  }
  return enBuyuk < 10;
}

/** Görselin üst ya da alt kenar satırlarının ortalama rengi (ham piksellerden). */
async function kenarRengi(dosya, kenar = 'alt') {
  const { width, height } = await sharp(dosya).metadata();
  const { data, info } = await sharp(dosya)
    .extract({ left: 0, top: kenar === 'alt' ? height - 2 : 0, width, height: 2 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const toplam = [0, 0, 0];
  for (let i = 0; i < data.length; i += info.channels) for (let k = 0; k < 3; k++) toplam[k] += data[i + k];
  const n = data.length / info.channels;
  const [r, g, b] = toplam.map((t) => Math.round(t / n));
  return { r, g, b, alpha: 1 };
}

/** Masaüstü: genişse içerik kesilmesin diye üst/alt kenar rengiyle uzatılır; uzunsa üstten başlayarak kırpılır. */
async function masaustuHazirla(giris, cikis) {
  const { width, height } = await sharp(giris).metadata();
  const oran = width / height;
  if (Math.abs(oran - MASAUSTU_ORAN) < 0.01) return cp(giris, cikis);
  if (oran > MASAUSTU_ORAN && !((await kenarDuzMu(giris, 'ust')) && (await kenarDuzMu(giris, 'alt')))) {
    // Kenarlar fotoğraf/karışık: düz renk şerit gibi görünür. Görselin bulanık, büyütülmüş hâli zemin olur;
    // asıl görsel ortada, hiçbir yeri kesilmeden durur.
    const H = Math.round(width / MASAUSTU_ORAN);
    const zemin = await sharp(giris).resize(width, H, { fit: 'cover' }).blur(40).modulate({ brightness: 0.92 }).png().toBuffer();
    await sharp(zemin)
      .composite([{ input: await sharp(giris).png().toBuffer(), top: Math.round((H - height) / 2), left: 0 }])
      .png()
      .toFile(cikis);
  } else if (oran > MASAUSTU_ORAN) {
    const ek = Math.round(width / MASAUSTU_ORAN) - height;
    const ust = Math.floor(ek / 2);
    const ilk = await sharp(giris).extend({ top: ust, background: await kenarRengi(giris, 'ust') }).png().toBuffer();
    await sharp(ilk).extend({ bottom: ek - ust, background: await kenarRengi(giris, 'alt') }).png().toFile(cikis);
  } else {
    await sharp(giris).extract({ left: 0, top: 0, width, height: Math.round(width / MASAUSTU_ORAN) }).png().toFile(cikis);
  }
}

async function mobilHazirla(giris, cikis) {
  const { width, height } = await sharp(giris).metadata();
  const hedefYukseklik = Math.round(width / MOBIL_ORAN);
  if (Math.abs(height - hedefYukseklik) <= 2) return cp(giris, cikis);
  if (height > hedefYukseklik) {
    await sharp(giris).extract({ left: 0, top: 0, width, height: hedefYukseklik }).png().toFile(cikis);
  } else {
    const renk = await kenarRengi(giris, 'alt');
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
  const dosyalar = (await readdir(dizin)).filter((d) => GORSEL.test(d) && !d.includes('-kaynak.'));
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
