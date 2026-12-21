// IndexNow: canlı site haritasındaki adresleri Bing, Yandex, Seznam vb. arama motorlarına bildirir.
// Hesap gerekmez; anahtar dosyası sitede durur (public/<anahtar>.txt), anahtar gizli değildir.
// Kullanım (yayından sonra): node scripts/indexnow.mjs            → tüm adresler
//                            node scripts/indexnow.mjs /hizmetler/seo-ve-geo/ ...  → yalnız verilenler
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

const verilen = process.argv.slice(2).map((y) => (y.startsWith('http') ? y : `${SITE}${y}`));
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
