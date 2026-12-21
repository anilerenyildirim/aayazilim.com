/**
 * İletişim formu kuralları. Hem sunucu (Zod) hem istemci (hafif kontrol) bu sabitleri kullanır.
 * İstemci paketine Zod girmesin diye burada bağımlılık yok.
 */
export const LIMITLER = {
  adSoyad: { min: 2, max: 100 },
  eposta: { max: 254 },
  // E.164: en çok 15 hane; boşluk, +, parantez ve tire payıyla 20 karakter.
  telefon: { max: 20, minHane: 7, maxHane: 15 },
  firma: { max: 150 },
  mesaj: { min: 10, max: 5000 },
} as const;

export const HIZMET_DEGERLERI = [
  'web-tasarim-ve-gelistirme',
  'e-ticaret-cozumleri',
  'meta-reklam-yonetimi',
  'ozel-yazilim-gelistirme',
  'isletme-yazilimlari',
  'dijital-menu-ve-nfc',
  'seo-ve-google-isletme-profili',
  'interaktif-proje-tanitimi',
  'diger',
] as const;

export type HizmetDegeri = (typeof HIZMET_DEGERLERI)[number];

/** + yalnız başta; gövdede rakam, boşluk, parantez, tire. */
export const TELEFON_DESENI = /^\+?[0-9()\-\s]+$/;
// Basit ve tutucu bir e-posta deseni; asıl kontrol sunucuda Zod ile.
export const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Boş değilse geçerli bir telefon mu: izinli karakterler, 7–15 hane, en çok 20 karakter. */
export function telefonGecerli(t: string): boolean {
  if (t.length > LIMITLER.telefon.max || !TELEFON_DESENI.test(t)) return false;
  const hane = t.replace(/\D/g, '').length;
  return hane >= LIMITLER.telefon.minHane && hane <= LIMITLER.telefon.maxHane;
}

/**
 * Görünmez ve yön değiştiren karakterleri temizler (Unicode NFC'ye çevirerek).
 * Kontrol karakterleri, sıfır genişlikli karakterler ve bidi geçersiz kılmaları
 * e-postada adı/konuyu sahte gösterebilir. Satır sonları yalnız çok satırlı alanda kalır.
 */
export function metinTemizle(metin: string, cokSatir = false): string {
  const n = metin
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    // Görünmez/yön değiştiren karakterler ve sekme/satır sonu dışındaki kontrol karakterleri silinir.
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '');
  // Tek satırlık alanda satır sonu ve art arda boşluklar tek boşluğa iner.
  return (cokSatir ? n : n.replace(/\s+/g, ' ')).trim();
}

/** Ad soyad en az bir harf içermeli (yalnız rakam/simge olamaz). */
export const HARF_DESENI = /\p{L}/u;

export const ALANLAR = ['adSoyad', 'eposta', 'telefon', 'firma', 'hizmet', 'mesaj'] as const;
export type Alan = (typeof ALANLAR)[number];

/** Honeypot alanının adı. Gerçek kullanıcı görmez, botlar doldurur. */
export const TUZAK_ALANI = 'website';

export const AZAMI_GOVDE_BAYT = 16 * 1024;

/** Hız sınırı: pencere başına en fazla gönderim. */
export const HIZ_PENCERESI_MS = 10 * 60 * 1000;
export const HIZ_SINIRI = 5;
/**
 * Tüm site için günlük üst sınır. Turnstile aşılsa bile veritabanının ve
 * e-posta kotasının (Resend ücretsiz: 100/gün) toplu doldurulmasını önler.
 */
export const GUNLUK_SINIR = 80;
export const GUN_MS = 24 * 60 * 60 * 1000;
/** Turnstile'ın kabul edeceği alan adları (siteverify yanıtındaki hostname). */
export const IZINLI_ALAN_ADLARI = ['aayazilim.com', 'www.aayazilim.com'] as const;
/** Turnstile widget'ındaki data-action; sunucu yanıttaki action ile karşılaştırır. */
export const TURNSTILE_EYLEMI = 'iletisim';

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
  const ad = metinTemizle(v.adSoyad);
  if (ad.length < LIMITLER.adSoyad.min || ad.length > LIMITLER.adSoyad.max || !HARF_DESENI.test(ad))
    hatalar.push('adSoyad');
  const ep = v.eposta.trim();
  if (!EPOSTA_DESENI.test(ep) || ep.length > LIMITLER.eposta.max) hatalar.push('eposta');
  const tel = metinTemizle(v.telefon);
  if (tel && !telefonGecerli(tel)) hatalar.push('telefon');
  if (metinTemizle(v.firma).length > LIMITLER.firma.max) hatalar.push('firma');
  if (v.hizmet && !(HIZMET_DEGERLERI as readonly string[]).includes(v.hizmet)) hatalar.push('hizmet');
  const ms = metinTemizle(v.mesaj, true);
  if (ms.length < LIMITLER.mesaj.min || ms.length > LIMITLER.mesaj.max) hatalar.push('mesaj');
  return hatalar;
}
