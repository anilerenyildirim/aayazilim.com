import { SEMA_DIL, SITE, teyitMi, type Dil } from '../i18n';

type Firma = {
  eposta: string;
  telefonlar: string[];
  adres: string;
  unvan: string;
  sosyal: { url: string }[];
  kurucular: { ad: string; rol: Record<Dil, string> }[];
};

/** Şemadaki her bilgi sayfada da görünür (Google: yapılandırılmış veri görünür içerikle örtüşmeli). */
export type KurumEk = {
  dil: Dil;
  /** Altbilgideki tanıtım cümlesi. */
  aciklama: string;
  /** Hizmetler sayfası başlığı ve hizmetlerin adı + adresi (hizmetler sayfasında listelenir). */
  katalogAdi: string;
  hizmetler: { ad: string; yol: string }[];
};

/** Kurum ve site şeması. TEYİT olan alanlar şemaya hiç yazılmaz. */
export function kurumSemasi(f: Firma, ek?: KurumEk) {
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'A&A Yazılım',
    // Alan adı "aayazilim"; aramada "AA Yazılım" yazılışı da aynı kuruma çıksın.
    alternateName: 'AA Yazılım',
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`,
    email: f.eposta,
  };
  if (ek) {
    org.description = ek.aciklama;
    org.founder = f.kurucular.map((k) => ({ '@type': 'Person', name: k.ad, jobTitle: k.rol[ek.dil] }));
    org.knowsAbout = ek.hizmetler.map((h) => h.ad);
    org.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: ek.katalogAdi,
      itemListElement: ek.hizmetler.map((h) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: h.ad, url: `${SITE}${h.yol}` },
      })),
    };
  }
  org.telephone = f.telefonlar[0];
  org.contactPoint = f.telefonlar.map((t) => ({ '@type': 'ContactPoint', telephone: t, email: f.eposta, contactType: 'customer service', availableLanguage: ['Turkish', 'English'] }));
  if (!teyitMi(f.unvan)) org.legalName = f.unvan;
  if (!teyitMi(f.adres)) org.address = { '@type': 'PostalAddress', addressLocality: 'Büyükçekmece', addressRegion: 'İstanbul', addressCountry: 'TR' };
  if (f.sosyal.length) org.sameAs = f.sosyal.map((s) => s.url);

  const site = {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: 'A&A Yazılım',
    inLanguage: ['tr-TR', 'en', 'de', 'fr', 'es'],
    publisher: { '@id': `${SITE}/#organization` },
  };
  return [org, site];
}

export type Kirinti = { ad: string; yol: string };

export function kirintiSemasi(kirintilar: Kirinti[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: kirintilar.map((k, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: k.ad,
      item: `${SITE}${k.yol}`,
    })),
  };
}

type HizmetVerisi = {
  ad: string;
  aciklama: string;
  kapsam: string[];
  sss: { soru: string; cevap: string }[];
};

/** Hizmet + sayfadaki kapsam listesi + sayfadaki sık sorulan sorular. */
export function hizmetSemasi(h: HizmetVerisi, yol: string, dil: Dil) {
  const url = `${SITE}${yol}`;
  return [
    {
      '@type': 'Service',
      '@id': `${url}#hizmet`,
      name: h.ad,
      serviceType: h.ad,
      description: h.aciklama,
      url,
      inLanguage: SEMA_DIL[dil],
      provider: { '@id': `${SITE}/#organization` },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: h.ad,
        itemListElement: h.kapsam.map((k) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: k } })),
      },
    },
    sssSemasi(url, dil, h.sss),
  ];
}

/** Sayfada görünen sık sorulan sorular. */
export function sssSemasi(url: string, dil: Dil, sss: { soru: string; cevap: string }[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#sss`,
    url,
    inLanguage: SEMA_DIL[dil],
    mainEntity: sss.map((s) => ({
      '@type': 'Question',
      name: s.soru,
      acceptedAnswer: { '@type': 'Answer', text: s.cevap },
    })),
  };
}

type MakaleVerisi = {
  baslik: string;
  aciklama: string;
  yayin: string;
  guncelleme?: string;
  hizmetler: string[];
};

/** Rehber yazısı: yazar ve yayıncı A&A Yazılım. */
export function makaleSemasi(m: MakaleVerisi, yol: string, dil: Dil) {
  const url = `${SITE}${yol}`;
  return {
    '@type': 'Article',
    '@id': `${url}#makale`,
    headline: m.baslik,
    description: m.aciklama,
    url,
    mainEntityOfPage: url,
    inLanguage: SEMA_DIL[dil],
    datePublished: m.yayin,
    dateModified: m.guncelleme ?? m.yayin,
    author: { '@id': `${SITE}/#organization` },
    publisher: { '@id': `${SITE}/#organization` },
    image: `${SITE}/og-image.png`,
    about: m.hizmetler.map((h) => ({ '@type': 'Thing', name: h })),
  };
}

type ProjeVerisi = {
  ad: string;
  ozet: string;
  sektor: string;
  /** Projenin canlı adresi; yoksa yazılmaz. */
  canliUrl?: string;
  hizmetler: string[];
};

/** Proje sayfası: yaptığımız iş (CreativeWork), yapan A&A Yazılım. */
export function projeSemasi(p: ProjeVerisi, yol: string, dil: Dil) {
  const url = `${SITE}${yol}`;
  return {
    '@type': 'CreativeWork',
    '@id': `${url}#proje`,
    name: p.ad,
    description: p.ozet,
    url,
    inLanguage: SEMA_DIL[dil],
    genre: p.sektor,
    keywords: p.hizmetler.join(', '),
    creator: { '@id': `${SITE}/#organization` },
    ...(p.canliUrl ? { sameAs: p.canliUrl } : {}),
  };
}

/** Hakkımızda sayfası: kurumu anlatan sayfa. */
export function hakkimizdaSemasi(ad: string, yol: string, dil: Dil) {
  return {
    '@type': 'AboutPage',
    '@id': `${SITE}${yol}#sayfa`,
    name: ad,
    url: `${SITE}${yol}`,
    inLanguage: SEMA_DIL[dil],
    about: { '@id': `${SITE}/#organization` },
  };
}

/** JSON'u <script> içine güvenle yerleştirmek için. */
export function jsonGuvenli(veri: unknown): string {
  return JSON.stringify(veri).replace(/</g, '\\u003c');
}
