import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export const DILLER = ['tr', 'en'] as const;
export type Dil = (typeof DILLER)[number];

export const SITE = 'https://aayazilim.com';

/** Sabit sayfaların iki dildeki yolları. */
export const ROTALAR = {
  anasayfa: { tr: '/', en: '/en/' },
  hizmetler: { tr: '/hizmetler/', en: '/en/services/' },
  projeler: { tr: '/projeler/', en: '/en/projects/' },
  hakkimizda: { tr: '/hakkimizda/', en: '/en/about/' },
  iletisim: { tr: '/iletisim/', en: '/en/contact/' },
  kvkk: { tr: '/kvkk-aydinlatma-metni/', en: '/en/privacy-notice/' },
  gizlilik: { tr: '/gizlilik-politikasi/', en: '/en/privacy-policy/' },
  cerez: { tr: '/cerez-politikasi/', en: '/en/cookie-policy/' },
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
  return { tr: hizmetYolu(h, 'tr'), en: hizmetYolu(h, 'en') };
}

export function projeYolu(slug: string, dil: Dil): string {
  return `${ROTALAR.projeler[dil]}${slug}/`;
}

export function projeAlternatifleri(slug: string): Alternatifler {
  return { tr: projeYolu(slug, 'tr'), en: projeYolu(slug, 'en') };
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
export function ce<T>(alan: { tr: T; en: T } | string, dil: Dil): T | string {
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
