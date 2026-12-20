import { getImage } from 'astro:assets';
import { HIZMET_SLUGLARI } from '../content.config';
import { projeleriAl, yerTutucuMu } from './projeler';

/** Her hizmet için, gerçek ekran görüntüsü olan ilk ilgili projenin küçük kapağı (hizmet satırı önizlemesi). */
export async function hizmetOnizlemeleri(): Promise<Partial<Record<(typeof HIZMET_SLUGLARI)[number], string>>> {
  const projeler = await projeleriAl();
  const sonuc: Partial<Record<(typeof HIZMET_SLUGLARI)[number], string>> = {};
  for (const h of HIZMET_SLUGLARI) {
    const p = projeler.find((x) => x.hizmetler.includes(h) && !yerTutucuMu(x.kapak));
    if (!p) continue;
    const g = await getImage({ src: p.kapak, width: 640, format: 'webp' });
    sonuc[h] = g.src;
  }
  return sonuc;
}
