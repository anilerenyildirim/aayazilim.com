import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** "TEYİT: <ne lazım>" biçimindeki işaret. */
export const teyit = z.string().regex(/^TEYİT: .+/, 'TEYİT değeri "TEYİT: <ne lazım>" biçiminde olmalı');

// İki dilli değil beş dilli: her metin tüm dillerde zorunlu (eksik çeviri build'i durdurur).
const metin = z.string().min(1);
const liste = z.array(z.string().min(1));
const ceviri = z.object({ tr: metin, en: metin, de: metin, fr: metin, es: metin });
const ceviriListe = z.object({ tr: liste, en: liste, de: liste, fr: liste, es: liste });
const slug = z.string().regex(/^[a-z0-9-]+$/);

export const HIZMET_SLUGLARI = [
  'web-tasarim-ve-gelistirme',
  'e-ticaret-cozumleri',
  'meta-reklam-yonetimi',
  'ozel-yazilim-gelistirme',
  'isletme-yazilimlari',
  'dijital-menu-ve-nfc',
  'seo-ve-geo',
  'interaktif-proje-tanitimi',
] as const;

export const KATEGORILER = ['ozel-yazilim', 'web', 'e-ticaret', 'qr-menu', 'urunumuz', 'interaktif'] as const;
export const DURUMLAR = ['yayinda', 'gelistiriliyor', 'demo'] as const;

const hizmetler = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/hizmetler' }),
  schema: z.object({
    sira: z.number().int(),
    yol: z.object({ tr: z.enum(HIZMET_SLUGLARI), en: slug, de: slug, fr: slug, es: slug }),
    ad: ceviri,
    kapsamOzet: ceviri,
    seoBaslik: ceviri,
    aciklama: ceviri,
    giris: ceviri,
    kimIcin: ceviri,
    kapsam: ceviriListe,
    surec: ceviriListe,
    sss: z.array(z.object({ soru: ceviri, cevap: ceviri })).min(3).max(5),
  }),
});

const projeler = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projeler' }),
  schema: ({ image }) =>
    z.object({
      ad: z.string().min(1),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      sira: z.number().int(),
      /** Başlığın altında görünen tek satırlık açıklama. */
      kisaAciklama: ceviri,
      musteri: z.union([ceviri, teyit]),
      kategoriler: z.array(z.enum(KATEGORILER)).min(1),
      sektor: ceviri,
      durum: z.union([z.enum(DURUMLAR), teyit]),
      oneCikan: z.boolean(),
      url: z.union([z.url(), teyit]).optional(),
      ozet: ceviri,
      ihtiyac: z.union([ceviri, teyit]),
      yapilanlar: ceviriListe,
      kapak: image(),
      kapakAlt: ceviri,
      ekranlar: z.array(
        z.object({
          gorsel: image(),
          tur: z.enum(['masaustu', 'mobil']),
          alt: ceviri,
        }),
      ),
      durumNotu: ceviri.optional(),
      logoIzni: z.boolean(),
      logo: image().optional(),
      /** Ürünü kullanan işletmeler (yalnızca izinli olanlar). Logo yoksa ad yazılır. */
      kullananlar: z
        .array(z.object({
            ad: z.string().min(1),
            url: z.url().optional(),
            logo: image().optional(),
            /** Logo hangi zeminde okunuyor: koyu zemin için tasarlanmış logolar lacivert karoda gösterilir. */
            logoZemin: z.enum(['acik', 'koyu']).default('acik'),
          }))
        .optional(),
      hizmetler: z.array(z.enum(HIZMET_SLUGLARI)),
      not: z.string().optional(),
    }),
});

/**
 * Yazılım Rehberi yazıları (yalnız Türkçe). Yapay zekâ özetlerinde ve aramada alıntılanabilsin diye
 * her yazı başlıktaki soruyu ilk paragrafta (ozet) doğrudan cevaplar; uydurma rakam ve kaynaksız iddia yok.
 */
const rehber = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/rehber' }),
  schema: z.object({
    baslik: z.string().min(10).max(90),
    /** Arama sonucu açıklaması. */
    aciklama: z.string().min(50).max(160),
    /** Başlıktaki soruya 2-3 cümlelik doğrudan cevap; yazının başında görünür. */
    ozet: z.string().min(80).max(600),
    yayin: z.coerce.date(),
    guncelleme: z.coerce.date().optional(),
    hizmetler: z.array(z.enum(HIZMET_SLUGLARI)).min(1),
    sss: z.array(z.object({ soru: z.string().min(5), cevap: z.string().min(20) })).max(6).default([]),
  }),
});

const yasal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/yasal' }),
  schema: z.object({
    baslik: z.string(),
    aciklama: z.string(),
    guncelleme: z.string(),
  }),
});

const firma = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/firma' }),
  schema: z.object({
    marka: z.literal('A&A Yazılım'),
    unvan: z.string(),
    sahibi: z.string(),
    adres: z.string(),
    eposta: z.email(),
    telefonlar: z.array(z.string()).min(1),
    whatsapp: z.string(),
    sosyal: z.array(z.object({ ad: z.string(), url: z.url() })),
    kurucular: z.array(z.object({ ad: z.string(), rol: ceviri })),
  }),
});

// Arayüz ve sayfa metinleri. Şema, iki dilde de aynı anahtar yapısını zorlar.
const s = z.string().min(1);
const seo = { seoBaslik: s, seoAciklama: s.max(170) };
const baslikAciklama = z.object({ baslik: s, aciklama: s });

const metinler = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/metinler' }),
  schema: z.strictObject({
    genel: z.strictObject({
      siteAdi: z.literal('A&A Yazılım'),
      dilKodu: s,
      dilMenu: s,
      icerigeGec: s,
      anaSayfa: s,
      menuAc: s,
      menuEtiket: s,
      menu: z.strictObject({ hizmetler: s, projeler: s, hakkimizda: s, iletisim: s }),
      teklifAl: s,
      koyuTema: s,
      whatsapp: s,
      yeniSekme: s,
      yerTutucu: s,
      durum: z.record(z.enum(DURUMLAR), s),
      kategoriler: z.record(z.enum(KATEGORILER), s),
      cerez: z.strictObject({ etiket: s, metin: s, politika: s, kvkk: s, zorunlu: s, kabul: s, degistir: s }),
      footer: z.strictObject({
        aciklama: s, sayfalar: s, iletisim: s, kunye: s, unvan: s, adres: s,
        eposta: s, telefon: s, kvkk: s, gizlilik: s, cerez: s, telif: s,
      }),
    }),
    anasayfa: z.strictObject({
      ...seo,
      acilis: z.strictObject({
        baslik: s,
        donenOnce: s,
        donenler: z.array(s).min(2),
        donenSonra: s,
        aciklama: s,
        ikincil: s,
      }),
      bant: z.array(s).min(4),
      oneCikan: z.strictObject({ baslik: s, aciklama: s, incele: s, tumu: s }),
      hizmetler: baslikAciklama,
      urunler: z.strictObject({ baslik: s, aciklama: s, incele: s, kullananlar: s }),
      surec: z.strictObject({ baslik: s, adimlar: z.array(baslikAciklama).length(6) }),
      logolar: z.strictObject({ baslik: s }),
      kapanis: z.strictObject({ baslik: s }),
    }),
    hizmetlerSayfasi: z.strictObject({
      ...seo,
      baslik: s,
      aciklama: s,
      detay: z.strictObject({
        kimIcin: s, kapsam: s, surec: s, projeler: s, sss: s, digerHizmetler: s, cagriBaslik: s, cagriAciklama: s,
      }),
    }),
    projelerSayfasi: z.strictObject({
      ...seo,
      baslik: s,
      aciklama: s,
      filtre: z.strictObject({ etiket: s, tumu: s, sonuc: s }),
      detay: z.strictObject({
        kunye: s, musteri: s, sektor: s, kapsam: s, durum: s, canliAdres: s, ihtiyac: s, yapilanlar: s,
        ekranlar: s, ilgiliHizmetler: s, sonraki: s, tumProjeler: s, gelistiriliyorNotu: s, demoNotu: s, kullananlar: s,
        galeri: z.strictObject({ etiket: s, buyut: s, kapat: s, onceki: s, sonraki: s, sayac: s }),
      }),
    }),
    hakkimizda: z.strictObject({
      ...seo,
      baslik: s,
      giris: z.array(s).min(1),
      kurucularBaslik: s,
      yontemBaslik: s,
      yontem: z.array(baslikAciklama).min(1),
      cagriBaslik: s,
    }),
    iletisim: z.strictObject({
      ...seo,
      baslik: s,
      aciklama: s,
      bilgiBaslik: s,
      form: z.strictObject({
        adSoyad: s, eposta: s, telefon: s, firma: s, hizmet: s, hizmetSecin: s, hizmetDiger: s, mesaj: s,
        mesajIpucu: s, zorunlu: s, istegeBagli: s, gonder: s, gonderiliyor: s, aydinlatma: s, aydinlatmaLink: s,
        basariliBaslik: s, basariliAciklama: s, hataOzet: s, sunucuHata: s, hizSiniri: s, dogrulamaHata: s, jsYok: s,
        hatalar: z.strictObject({ adSoyad: s, eposta: s, telefon: s, firma: s, hizmet: s, mesaj: s }),
      }),
    }),
    s404: z.strictObject({ ...seo, baslik: s, aciklama: s, projeler: s, iletisim: s }),
  }),
});

export const collections = { hizmetler, projeler, rehber, yasal, firma, metinler };
