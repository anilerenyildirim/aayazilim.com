/** Kullanıcı girdisini HTML içine güvenle koymak için. */
export function htmlKacis(metin: string): string {
  return metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** E-posta başlık alanları için: satır sonlarını ve kontrol karakterlerini temizler. */
export function baslikTemizle(metin: string): string {
  return metin
    .replace(/[\r\n\u2028\u2029]+/g, ' ')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 200);
}

/** IP'yi gizli anahtarla HMAC-SHA256'lar; ham IP hiçbir yerde saklanmaz. */
export async function ipHmac(ip: string, gizli: string): Promise<string> {
  const anahtar = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(gizli),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const imza = await crypto.subtle.sign('HMAC', anahtar, new TextEncoder().encode(ip));
  return [...new Uint8Array(imza)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
