import { getCollection, type CollectionEntry } from 'astro:content';
import { ROTALAR, type Alternatifler } from '../i18n';

/** Yazılım Rehberi yalnız Türkçe; arayüz metinleri burada (metinler koleksiyonu beş dil ister). */
export const REHBER_YOLU = '/rehber/';

export const REHBER = {
  menu: 'Rehber',
  baslik: 'Yazılım Rehberi',
  seoBaslik: 'Yazılım Rehberi: Web, E-Ticaret, SEO ve GEO',
  seoAciklama:
    'Web sitesi, e-ticaret, pazaryeri entegrasyonu, özel yazılım, SEO ve GEO üzerine işletmeler için sade ve uygulanabilir rehber yazıları.',
  giris:
    'İşletmelerin yazılımla ilgili en sık sorduğu soruları sade bir dille cevaplıyoruz. Her yazı, başlıktaki soruya ilk paragrafta doğrudan cevap verir; ayrıntılar devamında.',
  yayin: 'Yayın',
  guncelleme: 'Güncelleme',
  yazar: 'A&A Yazılım',
  kisaCevap: 'Kısa cevap',
  sss: 'Sık sorulan sorular',
  ilgiliHizmetler: 'Bu konuda destek',
  digerYazilar: 'Rehberden diğer yazılar',
  ilgiliYazilar: 'Rehberden ilgili yazılar',
  cagriBaslik: 'Bu konuda yardım ister misiniz?',
  cagriAciklama: 'İhtiyacınızı yazın, kapsamı birlikte çıkarıp teklif verelim.',
} as const;

export type RehberYazisi = CollectionEntry<'rehber'>;

/** En yeni yazı önce. */
export async function rehberleriAl(): Promise<RehberYazisi[]> {
  return (await getCollection('rehber')).sort((a, b) => b.data.yayin.getTime() - a.data.yayin.getTime());
}

export function rehberYolu(id: string): string {
  return `${REHBER_YOLU}${id}/`;
}

/**
 * Rehber Türkçe olduğu için diğer diller o dilin ana sayfasına gider (dil menüsü çalışsın);
 * hreflang yalnız Türkçeyi gösterir (Temel: yalnizTr).
 */
export function rehberAlternatifleri(trYolu: string): Alternatifler {
  return { ...ROTALAR.anasayfa, tr: trYolu } as Alternatifler;
}

export function tarihTr(d: Date): string {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export function isoTarih(d: Date): string {
  return d.toISOString().slice(0, 10);
}
