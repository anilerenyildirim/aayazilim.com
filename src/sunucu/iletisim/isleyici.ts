import { formuDogrula } from './dogrulama';
import { AZAMI_GOVDE_BAYT, GUN_MS, GUNLUK_SINIR, HIZ_PENCERESI_MS, HIZ_SINIRI } from './kurallar';
import { ipHmac } from './yardimcilar';
import { bildirimGonder, turnstileDogrula } from './servisler';
import type { Depo } from './depo';

export type Ortam = {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  IP_HMAC_SECRET?: string;
};

export type Bagimliliklar = {
  depo: Depo;
  getir: typeof fetch;
  simdi: () => number;
  kimlik: () => string;
  /** Kişisel veri içermeyen kayıt. */
  log: (olay: string, ayrinti?: Record<string, string | number>) => void;
};

const HIZMET_ADLARI: Record<string, string> = {
  'web-tasarim-ve-gelistirme': 'Web Tasarım ve Geliştirme',
  'e-ticaret-cozumleri': 'E-Ticaret Çözümleri',
  'meta-reklam-yonetimi': 'Meta Reklam Yönetimi',
  'ozel-yazilim-gelistirme': 'Özel Yazılım Geliştirme',
  'isletme-yazilimlari': 'İşletme Yazılımları (SaaS)',
  'dijital-menu-ve-nfc': 'Dijital Menü ve NFC',
  'seo-ve-google-isletme-profili': 'SEO ve Google İşletme Profili',
  'interaktif-proje-tanitimi': 'İnteraktif Proje Tanıtımı',
  diger: 'Diğer / emin değil',
};

/** API yanıtları statik dosyalardaki _headers'tan geçmez; güvenlik başlıkları burada. */
export const API_BASLIKLARI = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
} as const;

function json(durum: number, govde: Record<string, unknown>, ekBaslik: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(govde), {
    status: durum,
    headers: { ...API_BASLIKLARI, ...ekBaslik },
  });
}

/** Gövdeyi en çok `azami` bayt okur; aşılırsa okumayı keser ve null döner. */
async function sinirliOku(istek: Request, azami: number): Promise<string | null> {
  if (!istek.body) return '';
  const okuyucu = istek.body.getReader();
  const parcalar: Uint8Array[] = [];
  let toplam = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    toplam += value.byteLength;
    if (toplam > azami) {
      await okuyucu.cancel().catch(() => {});
      return null;
    }
    parcalar.push(value);
  }
  const birlesik = new Uint8Array(toplam);
  let konum = 0;
  for (const p of parcalar) {
    birlesik.set(p, konum);
    konum += p.byteLength;
  }
  return new TextDecoder().decode(birlesik);
}

export async function iletisimIsle(istek: Request, ortam: Ortam, b: Bagimliliklar): Promise<Response> {
  // 1. Yalnızca POST + JSON, Origin kontrolü, gövde boyutu
  if (istek.method !== 'POST') return json(405, { hata: 'yontem' }, { Allow: 'POST' });

  const kaynak = istek.headers.get('Origin');
  if (!kaynak || kaynak !== new URL(istek.url).origin) {
    b.log('origin_reddedildi');
    return json(403, { hata: 'kaynak' });
  }

  const tur = istek.headers.get('Content-Type') ?? '';
  if (!tur.toLowerCase().startsWith('application/json')) return json(415, { hata: 'tur' });

  const uzunluk = Number(istek.headers.get('Content-Length') ?? '0');
  if (uzunluk > AZAMI_GOVDE_BAYT) return json(413, { hata: 'boyut' });
  // Content-Length gönderilmeyen (chunked) isteklerde gövde sınırı aşılınca okumayı bırak.
  const ham = await sinirliOku(istek, AZAMI_GOVDE_BAYT);
  if (ham === null) return json(413, { hata: 'boyut' });

  let girdi: unknown;
  try {
    girdi = JSON.parse(ham);
  } catch {
    return json(400, { hata: 'json' });
  }

  // 2. Zod doğrulama, uzunluklar, honeypot
  const d = formuDogrula(girdi);
  if (d.tur === 'tuzak') {
    b.log('tuzak_dolu');
    return json(200, { ok: true });
  }
  if (d.tur === 'hatali') {
    if (d.alanlar.length === 0 && d.turnstileEksik) return json(400, { hata: 'turnstile' });
    return json(400, { hata: 'dogrulama', alanlar: d.alanlar });
  }
  const v = d.veri;

  if (!ortam.TURNSTILE_SECRET_KEY || !ortam.IP_HMAC_SECRET) {
    b.log('ortam_eksik');
    return json(500, { hata: 'sunucu' });
  }

  // 3. IP bazlı hız sınırı (HMAC'lenmiş IP). Turnstile'dan önce: başarısız denemeler de sayılır.
  const ip = istek.headers.get('CF-Connecting-IP') ?? '';
  try {
    const anahtar = `ip:${await ipHmac(ip || 'bilinmiyor', ortam.IP_HMAC_SECRET)}`;
    const pencere = Math.floor(b.simdi() / HIZ_PENCERESI_MS);
    const sayi = await b.depo.hizSayaci(anahtar, pencere);
    if (sayi > HIZ_SINIRI) {
      b.log('hiz_siniri');
      return json(429, { hata: 'hiz' }, { 'Retry-After': '600' });
    }
  } catch {
    b.log('hiz_siniri_hata');
    return json(500, { hata: 'sunucu' });
  }

  // 4. Turnstile sunucuda
  const insan = await turnstileDogrula(v.turnstile, ortam.TURNSTILE_SECRET_KEY, ip, b.getir);
  if (!insan) {
    b.log('turnstile_reddedildi');
    return json(403, { hata: 'turnstile' });
  }

  // 4b. Sitenin tamamı için günlük üst sınır (yalnız doğrulanmış gönderimler sayılır).
  try {
    const gun = Math.floor(b.simdi() / GUN_MS);
    const toplam = await b.depo.hizSayaci('gun:site', gun);
    if (toplam > GUNLUK_SINIR) {
      b.log('gunluk_sinir');
      return json(429, { hata: 'hiz' }, { 'Retry-After': '3600' });
    }
  } catch {
    b.log('gunluk_sinir_hata');
    return json(500, { hata: 'sunucu' });
  }

  // 5. Önce D1'e kaydet
  const basvuru = {
    id: b.kimlik(),
    olusturma: new Date(b.simdi()).toISOString(),
    adSoyad: v.adSoyad,
    eposta: v.eposta,
    telefon: v.telefon,
    firma: v.firma,
    hizmet: v.hizmet,
    mesaj: v.mesaj,
    dil: v.dil,
  };
  try {
    await b.depo.kaydet(basvuru);
  } catch {
    b.log('kayit_hata');
    return json(500, { hata: 'sunucu' });
  }

  // 6. Resend bildirimi  7. Sonucu güncelle. Mail başarısızsa kullanıcı yine başarı görür.
  const sonuc = ortam.RESEND_API_KEY
    ? await bildirimGonder(basvuru, HIZMET_ADLARI[v.hizmet] ?? '', ortam.RESEND_API_KEY, b.getir)
    : ({ ok: false, kod: 'resend_anahtar_yok' } as const);
  if (!sonuc.ok) b.log('bildirim_hata', { kod: sonuc.kod, kayit: basvuru.id });
  try {
    await b.depo.bildirimDurumu(basvuru.id, sonuc.ok ? 'gonderildi' : 'basarisiz', sonuc.ok ? null : sonuc.kod);
  } catch {
    b.log('durum_guncelleme_hata', { kayit: basvuru.id });
  }

  return json(200, { ok: true });
}
