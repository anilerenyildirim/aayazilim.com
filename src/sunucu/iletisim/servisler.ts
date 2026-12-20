import { htmlKacis, baslikTemizle } from './yardimcilar';
import type { Basvuru } from './depo';

type Fetch = typeof fetch;

/** Turnstile token'ını sunucuda doğrular. */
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
    });
    if (!yanit.ok) return false;
    const veri = (await yanit.json()) as { success?: boolean };
    return veri.success === true;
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
    });
    if (!yanit.ok) return { ok: false, kod: `resend_${yanit.status}` };
    return { ok: true };
  } catch {
    return { ok: false, kod: 'resend_ag' };
  }
}
