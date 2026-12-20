import { SEMA_DIL, SITE, teyitMi, type Dil } from '../i18n';

type Firma = {
  eposta: string;
  telefonlar: string[];
  adres: string;
  unvan: string;
  sosyal: { url: string }[];
};

/** Kurum ve site şeması. TEYİT olan alanlar şemaya hiç yazılmaz. */
export function kurumSemasi(f: Firma) {
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'A&A Yazılım',
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`,
    email: f.eposta,
  };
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

export function hizmetSemasi(ad: string, aciklama: string, yol: string, dil: Dil) {
  return {
    '@type': 'Service',
    name: ad,
    description: aciklama,
    url: `${SITE}${yol}`,
    inLanguage: SEMA_DIL[dil],
    provider: { '@id': `${SITE}/#organization` },
  };
}

/** JSON'u <script> içine güvenle yerleştirmek için. */
export function jsonGuvenli(veri: unknown): string {
  return JSON.stringify(veri).replace(/</g, '\\u003c');
}
