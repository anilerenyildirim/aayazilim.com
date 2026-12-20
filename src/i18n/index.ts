import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export const DILLER = ['tr', 'en', 'de', 'fr', 'es'] as const;
export type Dil = (typeof DILLER)[number];

/** Dil menüsünde her dil kendi adıyla görünür. */
export const DIL_ADLARI: Record<Dil, string> = { tr: 'Türkçe', en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español' };
export const HTML_DIL: Record<Dil, string> = { tr: 'tr', en: 'en', de: 'de', fr: 'fr', es: 'es' };
export const OG_YEREL: Record<Dil, string> = { tr: 'tr_TR', en: 'en_US', de: 'de_DE', fr: 'fr_FR', es: 'es_ES' };
export const SEMA_DIL: Record<Dil, string> = { tr: 'tr-TR', en: 'en', de: 'de', fr: 'fr', es: 'es' };

export const SITE = 'https://aayazilim.com';

/** Sabit sayfaların iki dildeki yolları. */
export const ROTALAR = {
  anasayfa: { tr: '/', en: '/en/', de: '/de/', fr: '/fr/', es: '/es/' },
  hizmetler: { tr: '/hizmetler/', en: '/en/services/', de: '/de/leistungen/', fr: '/fr/services/', es: '/es/servicios/' },
  projeler: { tr: '/projeler/', en: '/en/projects/', de: '/de/projekte/', fr: '/fr/projets/', es: '/es/proyectos/' },
  hakkimizda: { tr: '/hakkimizda/', en: '/en/about/', de: '/de/ueber-uns/', fr: '/fr/a-propos/', es: '/es/sobre-nosotros/' },
  iletisim: { tr: '/iletisim/', en: '/en/contact/', de: '/de/kontakt/', fr: '/fr/contact/', es: '/es/contacto/' },
  kvkk: {
    tr: '/kvkk-aydinlatma-metni/',
    en: '/en/privacy-notice/',
    de: '/de/datenschutzhinweis/',
    fr: '/fr/avis-de-confidentialite/',
    es: '/es/aviso-de-privacidad/',
  },
  gizlilik: {
    tr: '/gizlilik-politikasi/',
    en: '/en/privacy-policy/',
    de: '/de/datenschutzerklaerung/',
    fr: '/fr/politique-de-confidentialite/',
    es: '/es/politica-de-privacidad/',
  },
  cerez: {
    tr: '/cerez-politikasi/',
    en: '/en/cookie-policy/',
    de: '/de/cookie-richtlinie/',
    fr: '/fr/politique-de-cookies/',
    es: '/es/politica-de-cookies/',
  },
} as const satisfies Record<string, Record<Dil, string>>;

export type SayfaAnahtari = keyof typeof ROTALAR;

export type Alternatifler = Record<Dil, string>;

export function rota(sayfa: SayfaAnahtari): Alternatifler {
  return ROTALAR[sayfa];
}

export function hizmetYolu(h: CollectionEntry<'hizmetler'>['data'], dil: Dil): string {
  return `${ROTALAR.hizmetler[dil]}${h.yol[dil]}/`;
}

export function hizmetAlternatifleri(h: CollectionEntry<'hizmetler'>['data']): Alternatifler {
  return Object.fromEntries(DILLER.map((d) => [d, hizmetYolu(h, d)])) as Alternatifler;
}

export function projeYolu(slug: string, dil: Dil): string {
  return `${ROTALAR.projeler[dil]}${slug}/`;
}

export function projeAlternatifleri(slug: string): Alternatifler {
  return Object.fromEntries(DILLER.map((d) => [d, projeYolu(slug, d)])) as Alternatifler;
}

export type Metinler = CollectionEntry<'metinler'>['data'];

export async function metinler(dil: Dil): Promise<Metinler> {
  const kayit = await getEntry('metinler', dil);
  if (!kayit) throw new Error(`metinler/${dil}.yaml bulunamadı`);
  return kayit.data;
}

export async function firma() {
  const kayit = await getEntry('firma', 'firma');
  if (!kayit) throw new Error('firma/firma.yaml bulunamadı');
  return kayit.data;
}

/** İki dilli alanın istenen dildeki değeri. TEYİT metni olduğu gibi döner. */
export function ce<T>(alan: Record<Dil, T> | string, dil: Dil): T | string {
  return typeof alan === 'string' ? alan : alan[dil];
}

/** "{anahtar}" yer tutucularını doldurur. */
export function doldur(metin: string, degerler: Record<string, string | number>): string {
  return metin.replace(/\{(\w+)\}/g, (_, k: string) => String(degerler[k] ?? `{${k}}`));
}

export async function hizmetleriAl() {
  const liste = await getCollection('hizmetler');
  return liste.map((k) => k.data).sort((a, b) => a.sira - b.sira);
}

export function teyitMi(deger: unknown): boolean {
  return typeof deger === 'string' && deger.startsWith('TEYİT:');
}
