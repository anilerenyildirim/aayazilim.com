import { teyitMi } from '../i18n';

/** tel: bağlantısı. */
export function telBaglantisi(telefon: string): string {
  return `tel:${telefon.replace(/[^\d+]/g, '')}`;
}

/** wa.me bağlantısı; numara TEYİT ise yok. */
export function whatsappBaglantisi(numara: string): string | undefined {
  if (teyitMi(numara)) return undefined;
  const rakam = numara.replace(/\D/g, '');
  return rakam ? `https://wa.me/${rakam}` : undefined;
}
