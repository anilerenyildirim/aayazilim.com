import { z } from 'zod';
import {
  ALANLAR,
  HARF_DESENI,
  HIZMET_DEGERLERI,
  LIMITLER,
  TUZAK_ALANI,
  metinTemizle,
  telefonGecerli,
  type Alan,
} from './kurallar';

// Ham girdi önce kabaca sınırlanır (dev metinler temizlenmeden reddedilsin), sonra
// görünmez/yön değiştiren karakterler temizlenip asıl uzunluk kuralları uygulanır.
const temiz = (hamAzami: number, cokSatir = false) =>
  z
    .string()
    .max(hamAzami * 2)
    .transform((s) => metinTemizle(s, cokSatir));

export const formSemasi = z.object({
  adSoyad: temiz(LIMITLER.adSoyad.max).pipe(
    z.string().min(LIMITLER.adSoyad.min).max(LIMITLER.adSoyad.max).regex(HARF_DESENI),
  ),
  eposta: z.string().trim().max(LIMITLER.eposta.max).pipe(z.email()),
  telefon: temiz(LIMITLER.telefon.max)
    .pipe(z.string().refine((t) => t === '' || telefonGecerli(t)))
    .default(''),
  firma: temiz(LIMITLER.firma.max).pipe(z.string().max(LIMITLER.firma.max)).default(''),
  hizmet: z.union([z.enum(HIZMET_DEGERLERI), z.literal('')]).default(''),
  mesaj: temiz(LIMITLER.mesaj.max, true).pipe(z.string().min(LIMITLER.mesaj.min).max(LIMITLER.mesaj.max)),
  dil: z.enum(['tr', 'en', 'de', 'fr', 'es']).default('tr'),
  turnstile: z.string().min(1).max(4096),
  [TUZAK_ALANI]: z.string().max(500).default(''),
});

export type GecerliForm = z.infer<typeof formSemasi>;

export type DogrulamaSonucu =
  | { tur: 'gecerli'; veri: GecerliForm }
  | { tur: 'tuzak' }
  | { tur: 'hatali'; alanlar: Alan[]; turnstileEksik: boolean };

export function formuDogrula(girdi: unknown): DogrulamaSonucu {
  const sonuc = formSemasi.safeParse(girdi);
  if (!sonuc.success) {
    const yollar = new Set(sonuc.error.issues.map((i) => String(i.path[0])));
    const alanlar = ALANLAR.filter((a) => yollar.has(a));
    return { tur: 'hatali', alanlar, turnstileEksik: yollar.has('turnstile') };
  }
  if (sonuc.data[TUZAK_ALANI] !== '') return { tur: 'tuzak' };
  return { tur: 'gecerli', veri: sonuc.data };
}
