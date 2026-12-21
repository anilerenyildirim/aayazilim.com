import { htmlKacis, baslikTemizle } from './yardimcilar';
import type { Basvuru } from './depo';
import { IZINLI_ALAN_ADLARI, TURNSTILE_EYLEMI } from './kurallar';

type Fetch = typeof fetch;

/** Dış servis çağrıları asılı kalmasın. */
const TURNSTILE_ZAMAN_ASIMI_MS = 5000;
const RESEND_ZAMAN_ASIMI_MS = 10000;

/**
 * Turnstile token'ını sunucuda doğrular. Gerçek anahtarda (0x…) yanıttaki alan adı
 * ve eylem de kontrol edilir: başka bir sitede ya da başka bir widget'ta alınmış
 * token kabul edilmez. Cloudflare'in test anahtarları (1x/2x/3x…) bu alanları
 * gerçek değerle döndürmediği için yerel testlerde bu iki kontrol atlanır.
 */
export async function turnstileDogrula(
  token: string,
  gizli: string,
  ip: string,
  getir: Fetch,
): Promise<boolean> {
  const govde = new FormData();
  govde.append('secret', gizli);
  govde.append('response', token);
  if (ip) govde.append('remoteip', ip);
  try {
    const yanit = await getir('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: govde,
      signal: AbortSignal.timeout(TURNSTILE_ZAMAN_ASIMI_MS),
    });
    if (!yanit.ok) return false;
    const veri = (await yanit.json()) as { success?: boolean; hostname?: string; action?: string };
    if (veri.success !== true) return false;
    if (!gizli.startsWith('0x')) return true;
    return (
      (IZINLI_ALAN_ADLARI as readonly string[]).includes(veri.hostname ?? '') &&
      veri.action === TURNSTILE_EYLEMI
    );
  } catch {
    return false;
  }
}

export const BILDIRIM_ALICI = 'destek@aayazilim.com';
export const BILDIRIM_GONDEREN = 'A&A Yazılım Web Sitesi <bildirim@send.aayazilim.com>';

export function bildirimIcerigi(b: Basvuru, hizmetAdi: string) {
  const satirlar: [string, string][] = [
    ['Ad soyad', b.adSoyad],
    ['E-posta', b.eposta],
    ['Telefon', b.telefon || '-'],
    ['Firma', b.firma || '-'],
    ['Hizmet', hizmetAdi || '-'],
    ['Dil', b.dil],
    ['Kayıt no', b.id],
  ];
  const konu = baslikTemizle(`Yeni teklif talebi: ${b.adSoyad}${b.firma ? ` (${b.firma})` : ''}`);
  const metin = `${satirlar.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nMesaj:\n${b.mesaj}\n`;
  const html =
    `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif">` +
    satirlar
      .map(([k, v]) => `<tr><th align="left" style="color:#4B5068">${htmlKacis(k)}</th><td>${htmlKacis(v)}</td></tr>`)
      .join('') +
    `</table><p style="font-family:sans-serif;white-space:pre-wrap">${htmlKacis(b.mesaj)}</p>`;
  return { konu, metin, html };
}

/** Resend ile bildirim. Başarısızsa hata kodu döner (kişisel veri içermez). */
export async function bildirimGonder(
  b: Basvuru,
  hizmetAdi: string,
  apiAnahtari: string,
  getir: Fetch,
): Promise<{ ok: true } | { ok: false; kod: string }> {
  const { konu, metin, html } = bildirimIcerigi(b, hizmetAdi);
  try {
    const yanit = await getir('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiAnahtari}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: BILDIRIM_GONDEREN,
        to: [BILDIRIM_ALICI],
        reply_to: baslikTemizle(b.eposta),
        subject: konu,
        text: metin,
        html,
      }),
      signal: AbortSignal.timeout(RESEND_ZAMAN_ASIMI_MS),
    });
    if (!yanit.ok) return { ok: false, kod: `resend_${yanit.status}` };
    return { ok: true };
  } catch {
    return { ok: false, kod: 'resend_ag' };
  }
}
