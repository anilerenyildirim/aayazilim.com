/**
 * İletişim formu kuralları. Hem sunucu (Zod) hem istemci (hafif kontrol) bu sabitleri kullanır.
 * İstemci paketine Zod girmesin diye burada bağımlılık yok.
 */
export const LIMITLER = {
  adSoyad: { min: 2, max: 100 },
  eposta: { max: 254 },
  telefon: { max: 30 },
  firma: { max: 150 },
  mesaj: { min: 10, max: 5000 },
} as const;

export const HIZMET_DEGERLERI = [
  'web-tasarim-ve-gelistirme',
  'e-ticaret-cozumleri',
  'ozel-yazilim-gelistirme',
  'isletme-yazilimlari',
  'dijital-menu-ve-nfc',
  'seo-ve-google-isletme-profili',
  'interaktif-proje-tanitimi',
  'diger',
] as const;

export type HizmetDegeri = (typeof HIZMET_DEGERLERI)[number];

export const TELEFON_DESENI = /^[0-9+()\-\s]{7,30}$/;
// Basit ve tutucu bir e-posta deseni; asıl kontrol sunucuda Zod ile.
export const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ALANLAR = ['adSoyad', 'eposta', 'telefon', 'firma', 'hizmet', 'mesaj'] as const;
export type Alan = (typeof ALANLAR)[number];

/** Honeypot alanının adı. Gerçek kullanıcı görmez, botlar doldurur. */
export const TUZAK_ALANI = 'website';

export const AZAMI_GOVDE_BAYT = 16 * 1024;

/** Hız sınırı: pencere başına en fazla gönderim. */
export const HIZ_PENCERESI_MS = 10 * 60 * 1000;
export const HIZ_SINIRI = 5;

export type FormVerisi = {
  adSoyad: string;
  eposta: string;
  telefon: string;
  firma: string;
  hizmet: string;
  mesaj: string;
};

/** İstemci tarafı ön kontrol. Hatalı alanların listesini döner. */
export function istemciDogrula(v: FormVerisi): Alan[] {
  const hatalar: Alan[] = [];
  const ad = v.adSoyad.trim();
  if (ad.length < LIMITLER.adSoyad.min || ad.length > LIMITLER.adSoyad.max) hatalar.push('adSoyad');
  const ep = v.eposta.trim();
  if (!EPOSTA_DESENI.test(ep) || ep.length > LIMITLER.eposta.max) hatalar.push('eposta');
  const tel = v.telefon.trim();
  if (tel && !TELEFON_DESENI.test(tel)) hatalar.push('telefon');
  if (v.firma.trim().length > LIMITLER.firma.max) hatalar.push('firma');
  if (v.hizmet && !(HIZMET_DEGERLERI as readonly string[]).includes(v.hizmet)) hatalar.push('hizmet');
  const ms = v.mesaj.trim();
  if (ms.length < LIMITLER.mesaj.min || ms.length > LIMITLER.mesaj.max) hatalar.push('mesaj');
  return hatalar;
}
