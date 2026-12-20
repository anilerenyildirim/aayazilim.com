import { z } from 'zod';
import { ALANLAR, HIZMET_DEGERLERI, LIMITLER, TELEFON_DESENI, TUZAK_ALANI, type Alan } from './kurallar';

const metin = (min: number, max: number) => z.string().trim().min(min).max(max);

export const formSemasi = z.object({
  adSoyad: metin(LIMITLER.adSoyad.min, LIMITLER.adSoyad.max),
  eposta: z.string().trim().max(LIMITLER.eposta.max).pipe(z.email()),
  telefon: z
    .string()
    .trim()
    .max(LIMITLER.telefon.max)
    .refine((t) => t === '' || TELEFON_DESENI.test(t))
    .default(''),
  firma: z.string().trim().max(LIMITLER.firma.max).default(''),
  hizmet: z.union([z.enum(HIZMET_DEGERLERI), z.literal('')]).default(''),
  mesaj: metin(LIMITLER.mesaj.min, LIMITLER.mesaj.max),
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
