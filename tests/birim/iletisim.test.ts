import { describe, expect, it, vi } from 'vitest';
import { iletisimIsle, type Bagimliliklar } from '../../src/sunucu/iletisim/isleyici';
import type { Basvuru, BildirimDurumu, Depo } from '../../src/sunucu/iletisim/depo';
import { baslikTemizle, htmlKacis, ipHmac } from '../../src/sunucu/iletisim/yardimcilar';
import { formuDogrula } from '../../src/sunucu/iletisim/dogrulama';
import { istemciDogrula } from '../../src/sunucu/iletisim/kurallar';
import { bildirimIcerigi } from '../../src/sunucu/iletisim/servisler';

const URL_ = 'https://aayazilim.com/api/iletisim';
const ORTAM = { RESEND_API_KEY: 're_test', TURNSTILE_SECRET_KEY: 'gizli', IP_HMAC_SECRET: 'hmac' };

const gecerli = {
  adSoyad: 'Ayşe Yılmaz',
  eposta: 'ayse@ornek.com',
  telefon: '+90 555 000 00 00',
  firma: 'Örnek Ltd.',
  hizmet: 'ozel-yazilim-gelistirme',
  mesaj: 'Bir yönetim paneli yaptırmak istiyoruz.',
  dil: 'tr',
  turnstile: 'token',
  website: '',
};

class BellekDepo implements Depo {
  kayitlar = new Map<string, Basvuru & { durum: BildirimDurumu; hata: string | null }>();
  sayac = new Map<string, number>();
  kaydetHata = false;
  async hizSayaci(anahtar: string, pencere: number) {
    const k = `${anahtar}:${pencere}`;
    const yeni = (this.sayac.get(k) ?? 0) + 1;
    this.sayac.set(k, yeni);
    return yeni;
  }
  async kaydet(b: Basvuru) {
    if (this.kaydetHata) throw new Error('d1');
    this.kayitlar.set(b.id, { ...b, durum: 'bekliyor', hata: null });
  }
  async bildirimDurumu(id: string, durum: BildirimDurumu, hata: string | null) {
    const k = this.kayitlar.get(id);
    if (k) Object.assign(k, { durum, hata });
  }
}

function kur(
  secenek: { turnstile?: boolean; resendDurum?: number; hostname?: string; action?: string } = {},
) {
  const depo = new BellekDepo();
  const loglar: { olay: string; ayrinti?: Record<string, string | number> }[] = [];
  const cagrilar: { url: string; govde: unknown }[] = [];
  const getir = vi.fn(async (girdi: RequestInfo | URL, init?: RequestInit) => {
    const url = String(girdi);
    cagrilar.push({ url, govde: init?.body });
    if (url.includes('turnstile')) {
      return new Response(
        JSON.stringify({
          success: secenek.turnstile ?? true,
          hostname: secenek.hostname ?? 'aayazilim.com',
          action: secenek.action ?? 'iletisim',
        }),
        { status: 200 },
      );
    }
    return new Response('{}', { status: secenek.resendDurum ?? 200 });
  }) as unknown as typeof fetch;
  let n = 0;
  const b: Bagimliliklar = {
    depo,
    getir,
    simdi: () => 1_700_000_000_000,
    kimlik: () => `kayit-${++n}`,
    log: (olay, ayrinti) => loglar.push({ olay, ayrinti }),
  };
  return { depo, loglar, cagrilar, b };
}

function istek(govde: unknown, ek: { origin?: string | null; tur?: string; yontem?: string } = {}) {
  const basliklar: Record<string, string> = { 'Content-Type': ek.tur ?? 'application/json', 'CF-Connecting-IP': '203.0.113.7' };
  if (ek.origin !== null) basliklar.Origin = ek.origin ?? 'https://aayazilim.com';
  return new Request(URL_, {
    method: ek.yontem ?? 'POST',
    headers: basliklar,
    body: ek.yontem === 'GET' ? undefined : typeof govde === 'string' ? govde : JSON.stringify(govde),
  });
}

describe('iletisimIsle', () => {
  it('geçerli başvuruyu kaydeder, bildirir ve durumu günceller', async () => {
    const { depo, cagrilar, b } = kur();
    const y = await iletisimIsle(istek(gecerli), ORTAM, b);
    expect(y.status).toBe(200);
    expect(await y.json()).toEqual({ ok: true });
    const kayit = depo.kayitlar.get('kayit-1');
    expect(kayit?.durum).toBe('gonderildi');
    expect(kayit?.adSoyad).toBe('Ayşe Yılmaz');
    const resend = cagrilar.find((c) => c.url.includes('resend'));
    const gonderilen = JSON.parse(String(resend?.govde));
    expect(gonderilen.to).toEqual(['destek@aayazilim.com']);
    expect(gonderilen.from).toContain('bildirim@send.aayazilim.com');
    expect(gonderilen.reply_to).toBe('ayse@ornek.com');
  });

  it('POST dışındaki yöntemleri reddeder', async () => {
    const { b } = kur();
    const y = await iletisimIsle(istek(null, { yontem: 'GET' }), ORTAM, b);
    expect(y.status).toBe(405);
  });

  it('Origin yoksa veya farklıysa reddeder', async () => {
    const { b } = kur();
    expect((await iletisimIsle(istek(gecerli, { origin: null }), ORTAM, b)).status).toBe(403);
    expect((await iletisimIsle(istek(gecerli, { origin: 'https://kotu.example' }), ORTAM, b)).status).toBe(403);
  });

  it('JSON olmayan gövdeyi reddeder', async () => {
    const { b } = kur();
    expect((await iletisimIsle(istek('a=b', { tur: 'application/x-www-form-urlencoded' }), ORTAM, b)).status).toBe(415);
    expect((await iletisimIsle(istek('{bozuk', {}), ORTAM, b)).status).toBe(400);
  });

  it('büyük gövdeyi reddeder', async () => {
    const { b } = kur();
    const y = await iletisimIsle(istek({ ...gecerli, mesaj: 'x'.repeat(20_000) }), ORTAM, b);
    expect(y.status).toBe(413);
  });

  it('hatalı alanları adlarıyla döner', async () => {
    const { depo, b } = kur();
    const y = await iletisimIsle(istek({ ...gecerli, eposta: 'gecersiz', mesaj: 'kısa' }), ORTAM, b);
    expect(y.status).toBe(400);
    expect(await y.json()).toEqual({ hata: 'dogrulama', alanlar: ['eposta', 'mesaj'] });
    expect(depo.kayitlar.size).toBe(0);
  });

  it('honeypot doluysa kaydetmeden başarı döner', async () => {
    const { depo, cagrilar, b } = kur();
    const y = await iletisimIsle(istek({ ...gecerli, website: 'http://spam' }), ORTAM, b);
    expect(y.status).toBe(200);
    expect(depo.kayitlar.size).toBe(0);
    expect(cagrilar).toHaveLength(0);
  });

  it('Turnstile başarısızsa reddeder', async () => {
    const { depo, b } = kur({ turnstile: false });
    const y = await iletisimIsle(istek(gecerli), ORTAM, b);
    expect(y.status).toBe(403);
    expect(await y.json()).toEqual({ hata: 'turnstile' });
    expect(depo.kayitlar.size).toBe(0);
  });

  it('hız sınırını aşınca 429 döner ve ham IP saklamaz', async () => {
    const { depo, b } = kur();
    for (let i = 0; i < 5; i++) expect((await iletisimIsle(istek(gecerli), ORTAM, b)).status).toBe(200);
    expect((await iletisimIsle(istek(gecerli), ORTAM, b)).status).toBe(429);
    const anahtarlar = [...depo.sayac.keys()].join();
    expect(anahtarlar).not.toContain('203.0.113.7');
  });

  it('mail başarısızsa kayıt kalır, kullanıcı başarı görür, hata loglanır', async () => {
    const { depo, loglar, b } = kur({ resendDurum: 500 });
    const y = await iletisimIsle(istek(gecerli), ORTAM, b);
    expect(y.status).toBe(200);
    const kayit = depo.kayitlar.get('kayit-1');
    expect(kayit?.durum).toBe('basarisiz');
    expect(kayit?.hata).toBe('resend_500');
    expect(loglar.some((l) => l.olay === 'bildirim_hata')).toBe(true);
  });

  it('D1 kaydı başarısızsa 500 döner ve mail göndermez', async () => {
    const { depo, cagrilar, b } = kur();
    depo.kaydetHata = true;
    const y = await iletisimIsle(istek(gecerli), ORTAM, b);
    expect(y.status).toBe(500);
    expect(cagrilar.some((c) => c.url.includes('resend'))).toBe(false);
  });

  it('gerçek anahtarda başka alan adından ya da başka eylemden gelen token reddedilir', async () => {
    const GERCEK = { ...ORTAM, TURNSTILE_SECRET_KEY: '0xGERCEK' };
    expect((await iletisimIsle(istek(gecerli), GERCEK, kur().b)).status).toBe(200);
    expect((await iletisimIsle(istek(gecerli), GERCEK, kur({ hostname: 'kotu.example' }).b)).status).toBe(403);
    expect((await iletisimIsle(istek(gecerli), GERCEK, kur({ action: 'giris' }).b)).status).toBe(403);
    expect((await iletisimIsle(istek(gecerli), GERCEK, kur({ hostname: 'www.aayazilim.com' }).b)).status).toBe(200);
  });

  it('Turnstile başarısız denemeleri de hız sınırına sayılır', async () => {
    const { b } = kur({ turnstile: false });
    for (let i = 0; i < 5; i++) expect((await iletisimIsle(istek(gecerli), ORTAM, b)).status).toBe(403);
    expect((await iletisimIsle(istek(gecerli), ORTAM, b)).status).toBe(429);
  });

  it('günlük site sınırı aşılınca kaydetmeden 429 döner', async () => {
    const { depo, cagrilar, b } = kur();
    const gun = Math.floor(1_700_000_000_000 / (24 * 60 * 60 * 1000));
    depo.sayac.set(`gun:site:${gun}`, 80);
    const y = await iletisimIsle(istek(gecerli), ORTAM, b);
    expect(y.status).toBe(429);
    expect(depo.kayitlar.size).toBe(0);
    expect(cagrilar.some((c) => c.url.includes('resend'))).toBe(false);
  });

  it('Content-Length olmadan gönderilen büyük gövdeyi okumayı keser', async () => {
    const { b } = kur();
    const parca = new TextEncoder().encode('x'.repeat(4096));
    let n = 0;
    const akis = new ReadableStream<Uint8Array>({
      pull(c) {
        if (n++ < 100) c.enqueue(parca);
        else c.close();
      },
    });
    const y = await iletisimIsle(
      new Request(URL_, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://aayazilim.com' },
        body: akis,
        // @ts-expect-error Node fetch akış gövdesi için gerekli
        duplex: 'half',
      }),
      ORTAM,
      b,
    );
    expect(y.status).toBe(413);
    expect(n).toBeLessThan(10);
  });

  it('API yanıtları güvenlik başlıklarını taşır', async () => {
    const y = await iletisimIsle(istek(gecerli, { yontem: 'GET' }), ORTAM, kur().b);
    expect(y.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(y.headers.get('Cache-Control')).toBe('no-store');
    expect(y.headers.get('Strict-Transport-Security')).toContain('max-age=');
  });

  it('loglarda kişisel veri yok', async () => {
    const { loglar, b } = kur({ resendDurum: 500 });
    await iletisimIsle(istek(gecerli), ORTAM, b);
    const metin = JSON.stringify(loglar);
    for (const deger of ['Ayşe', 'ayse@ornek.com', '555', '203.0.113.7', 'yönetim paneli']) {
      expect(metin).not.toContain(deger);
    }
  });
});

describe('yardımcılar', () => {
  it('HTML kaçışı yapar', () => {
    expect(htmlKacis(`<script>"&'</script>`)).toBe('&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
  });

  it('başlıklardan satır sonlarını temizler', () => {
    expect(baslikTemizle('Ali\r\nBcc: kotu@ornek.com')).toBe('Ali Bcc: kotu@ornek.com');
    expect(baslikTemizle('a\u2028b')).toBe('a b');
  });

  it('bildirim içeriğinde kullanıcı girdisi kaçışlı, konu tek satır', () => {
    const { konu, html } = bildirimIcerigi(
      {
        id: '1', olusturma: '', adSoyad: 'X\r\nY', eposta: 'a@b.co', telefon: '', firma: '<b>F</b>',
        hizmet: '', mesaj: '<img src=x onerror=alert(1)>', dil: 'tr',
      },
      '',
    );
    expect(konu).not.toMatch(/[\r\n]/);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b>F</b>');
  });

  it('IP HMAC deterministik ve ham IP içermez', async () => {
    const a = await ipHmac('203.0.113.7', 'gizli');
    expect(a).toBe(await ipHmac('203.0.113.7', 'gizli'));
    expect(a).not.toBe(await ipHmac('203.0.113.7', 'baska'));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('doğrulama', () => {
  it('isteğe bağlı alanlar boş olabilir', () => {
    const d = formuDogrula({ ...gecerli, telefon: '', firma: '', hizmet: '' });
    expect(d.tur).toBe('gecerli');
  });

  it('bilinmeyen hizmeti reddeder', () => {
    const d = formuDogrula({ ...gecerli, hizmet: 'fotograf-cekimi' });
    expect(d).toMatchObject({ tur: 'hatali', alanlar: ['hizmet'] });
  });

  it('telefon: gerçekçi uzunluk ve biçim', () => {
    for (const t of ['+90 555 000 00 00', '0 (543) 817 22 35', '05438172235', '+44 20 7946 0958']) {
      expect(formuDogrula({ ...gecerli, telefon: t }).tur, t).toBe('gecerli');
    }
    for (const t of ['5438172222222222222222222', '123456', '+90+555 000 00 00', '555-abc-0000', '1'.repeat(16)]) {
      expect(formuDogrula({ ...gecerli, telefon: t }), t).toMatchObject({ tur: 'hatali', alanlar: ['telefon'] });
      expect(istemciDogrula({ ...gecerli, telefon: t }), t).toEqual(['telefon']);
    }
  });

  it('görünmez ve yön değiştiren karakterleri temizler', () => {
    const d = formuDogrula({
      ...gecerli,
      adSoyad: 'Ali\u202eredla\u200b Veli',
      firma: 'Fir\u0000ma\r\nLtd',
      mesaj: 'Merhaba,\r\nbir \u2066panel\u2069 istiyoruz.\u0007',
    });
    expect(d.tur).toBe('gecerli');
    if (d.tur !== 'gecerli') return;
    expect(d.veri.adSoyad).toBe('Aliredla Veli');
    expect(d.veri.firma).toBe('Firma Ltd');
    expect(d.veri.mesaj).toBe('Merhaba,\nbir panel istiyoruz.');
  });

  it('harf içermeyen adı reddeder', () => {
    expect(formuDogrula({ ...gecerli, adSoyad: '12345' })).toMatchObject({ alanlar: ['adSoyad'] });
    expect(istemciDogrula({ ...gecerli, adSoyad: '!!!' })).toEqual(['adSoyad']);
  });

  it('istemci kontrolü sunucuyla aynı alanları yakalar', () => {
    const v = { ...gecerli, eposta: 'x', telefon: 'abc', mesaj: '' };
    expect(istemciDogrula(v)).toEqual(['eposta', 'telefon', 'mesaj']);
    expect(formuDogrula(v)).toMatchObject({ alanlar: ['eposta', 'telefon', 'mesaj'] });
  });
});
