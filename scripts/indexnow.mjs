// IndexNow: canlı site haritasındaki adresleri Bing, Yandex, Seznam vb. arama motorlarına bildirir.
// Hesap gerekmez; anahtar dosyası sitede durur (public/<anahtar>.txt), anahtar gizli değildir.
// Kullanım (yayından sonra): node scripts/indexnow.mjs            → tüm adresler
//                            node scripts/indexnow.mjs rehber/geo-nedir/ ...  → yalnız verilenler
const SITE = 'https://aayazilim.com';
const ANAHTAR = 'a455c2b22e0c022c340f510006a9cf94';

async function siteHaritasiAdresleri() {
  const dizin = await (await fetch(`${SITE}/sitemap-index.xml`)).text();
  const haritalar = [...dizin.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const adresler = [];
  for (const h of haritalar) {
    const xml = await (await fetch(h)).text();
    adresler.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  }
  return adresler;
}

// Git Bash, "/" ile başlayan argümanları Windows yoluna çevirir ("/rehber/x/" → "C:/Program Files/Git/rehber/x/").
// Bu yüzden adresler başında "/" olmadan da verilebilir: rehber/geo-nedir/
const verilen = process.argv.slice(2).map((y) => {
  if (/^[A-Za-z]:[\\/]/.test(y)) {
    console.error(`indexnow: "${y}" bir Windows yoluna çevrilmiş. Adresi başında "/" olmadan (rehber/x/) ya da tam URL olarak verin.`);
    process.exit(1);
  }
  return y.startsWith('http') ? y : `${SITE}/${y.replace(/^\/+/, '')}`;
});
const yabanci = verilen.filter((u) => !u.startsWith(`${SITE}/`));
if (yabanci.length) {
  console.error(`indexnow: bu adresler aayazilim.com'a ait değil: ${yabanci.join(', ')}`);
  process.exit(1);
}
const adresler = verilen.length ? verilen : await siteHaritasiAdresleri();

// Anahtar dosyası yayında mı? Değilse arama motoru bildirimi reddeder.
const anahtarYaniti = await fetch(`${SITE}/${ANAHTAR}.txt`);
if (!anahtarYaniti.ok || (await anahtarYaniti.text()).trim() !== ANAHTAR) {
  console.error('indexnow: anahtar dosyası canlıda yok; önce siteyi yayınlayın.');
  process.exit(1);
}

const yanit = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'aayazilim.com', key: ANAHTAR, keyLocation: `${SITE}/${ANAHTAR}.txt`, urlList: adresler }),
});
console.log(`indexnow: ${adresler.length} adres gönderildi, yanıt ${yanit.status} ${yanit.statusText}`);
if (yanit.status >= 400) process.exit(1);
