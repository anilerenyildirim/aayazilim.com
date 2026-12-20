import { getCollection, type CollectionEntry } from 'astro:content';
import { teyitMi } from '../i18n';
import { productionMi } from './ortam';

export type Proje = CollectionEntry<'projeler'>['data'];

/** Durumu ve (varsa) URL'si teyitli mi? Teyitsiz proje production'a girmez. */
export function yayinaHazir(p: Proje): boolean {
  if (teyitMi(p.durum)) return false;
  if (p.url !== undefined && teyitMi(p.url)) return false;
  return true;
}

/** Sitede gösterilecek projeler, sıralı. Production'da yalnızca teyitli olanlar. */
export async function projeleriAl(): Promise<Proje[]> {
  const prod = productionMi();
  const liste = (await getCollection('projeler')).map((k) => k.data);
  return liste.filter((p) => !prod || yayinaHazir(p)).sort((a, b) => a.sira - b.sira);
}

export function urunMu(p: Proje): boolean {
  return p.kategoriler.includes('urunumuz');
}

/** Bir görsel yer tutucu mu? (Dosya adı build'de korunur.) */
export function yerTutucuMu(src: { src: string }): boolean {
  return src.src.includes('yer-tutucu');
}

/** Canlı URL gösterilebilir mi? */
export function gecerliUrl(p: Proje): string | undefined {
  return p.url && !teyitMi(p.url) ? p.url : undefined;
}

export function gorunenAdres(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
