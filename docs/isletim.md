# İşletim notları

## Yerel geliştirme

```sh
npm install
cp .dev.vars.example .dev.vars          # Turnstile test anahtarları hazır
npm run dev                             # yalnızca site (form API'si yok)

# Form API'siyle birlikte:
npm run build
npx wrangler d1 migrations apply aayazilim-iletisim --local
npx wrangler pages dev dist --port 8788
```

## Komutlar

| Komut | İş |
|---|---|
| `npm run build` | Preview build. TEYİT kalırsa uyarır. |
| `npm run build:production` | Production build. TEYİT kalırsa hata verir; durumu/URL'si teyitsiz projeler hiç üretilmez. |
| `npm run check:teyit` | Var olan `dist/` üzerinde TEYİT denetimi |
| `npm run check:links` | `dist/` içindeki iç bağlantıları denetler |
| `npm run check` | `astro check` (tip ve şablon denetimi) |
| `npm run lint` | ESLint |
| `npm test` | Form backend birim testleri (Vitest) |
| `npm run test:e2e` | Playwright akış testleri (`dist` + `wrangler pages dev` ister) |
| `npm run assets:sync` | `assets-kaynak/projeler/` görsellerini `src/assets/projeler/`'e kopyalar |
| `node scripts/ekran-goruntusu.mjs <url> <yollar> [genişlikler]` | 360/768/1280/1920 ekran görüntüleri |
| `node scripts/konsol-kontrol.mjs` | Tüm sayfalarda konsol hatası ve CSP ihlali arar |

Cloudflare Pages build hedefini `CF_PAGES_BRANCH` değişkeninden okur: `main` production, diğer dallar preview. Yerelde `BUILD_TARGET=production|preview` ile zorlanabilir.

## Cloudflare kurulumu (Workers)

- Workers & Pages → Worker → Settings → Build:
  - Build command: `npm run build`, Deploy command: `npx wrangler deploy`, production dalı: `main`
  - Build değişkenleri: `NODE_VERSION=22`, `PUBLIC_TURNSTILE_SITE_KEY`
  - TEYİT'ler kapanmadan yalnızca bakmak için geçici olarak `BUILD_TARGET=preview` (gerçek yayından önce kaldırın)
- Settings → Variables and Secrets (Secret): `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HMAC_SECRET`
- `wrangler.toml`'daki `name`, paneldeki Worker adıyla aynı olmalı.
- Yerelde: `npm run build && npm run db:yerel && npm run dev:worker` (http://127.0.0.1:8788)

## D1

```sh
npx wrangler d1 create aayazilim-iletisim            # wrangler.toml'daki [[d1_databases]] yorumunu kaldırıp database_id'yi yazın
npx wrangler d1 migrations apply aayazilim-iletisim --remote
```

Yeni şema değişikliği her zaman `migrations/` altında yeni numaralı bir dosyayla yapılır; eski migration dosyaları değiştirilmez.

### Saklama süresi

Form kayıtlarının saklama süresi: **TEYİT: saklama süresi (gün)**. Süresi dolan kayıtları silmek için (örnekteki 365 yerine onaylanan gün sayısını yazın):

```sh
npx wrangler d1 execute aayazilim-iletisim --remote --command "DELETE FROM basvurular WHERE olusturma < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-365 days')"
```

Hız sınırı tablosu her form gönderiminde kendini temizler. Elle temizlemek için:

```sh
npx wrangler d1 execute aayazilim-iletisim --remote --command "DELETE FROM hiz_siniri"
```

Bu komutların ayda bir çalıştırılması önerilir. Saklama süresi KVKK metnindeki süreyle aynı olmalı.

### Bildirimi başarısız olan kayıtlar

```sh
npx wrangler d1 execute aayazilim-iletisim --remote --command "SELECT id, olusturma, bildirim_hatasi FROM basvurular WHERE bildirim_durumu != 'gonderildi' ORDER BY olusturma DESC"
```

Mail gitmese de kayıt D1'de durur; bu sorguyla kaçan talepler bulunur. Function logları yalnızca olay adı, hata kodu ve kayıt no içerir, kişisel veri içermez.

## Resend

- `send.aayazilim.com` alt alanını Resend'de doğrulayın (SPF, DKIM DNS kayıtları).
- Gönderen: `bildirim@send.aayazilim.com`, alıcı: `destek@aayazilim.com`, `reply_to`: formu dolduranın adresi.

## Turnstile

- Cloudflare > Turnstile'da `aayazilim.com` için bir site oluşturun, site ve gizli anahtarı ortam değişkenlerine girin.
- Google Analytics (ölçüm kimliği `G-70W39HYR4R`, `src/lib/ortam.ts`) yalnızca ziyaretçi çerez şeridinde "Kabul et" derse ve yalnız aayazilim.com'da yüklenir (`src/scripts/cerez.ts`); reklam ve kişiselleştirme sinyalleri kapalı, "Sadece zorunlu olanlar"a geçilince `_ga` çerezleri silinir. Cloudflare panelinde Web Analytics'in otomatik enjeksiyonunu kapalı tutun.
- Preview build'de anahtar yoksa Cloudflare'in her zaman geçen test anahtarı kullanılır. Production build'de anahtar yoksa sayfaya TEYİT yazılır ve build durur.

## Alan adı

- `www.aayazilim.com` → `https://aayazilim.com` **301**: Pages `_redirects` dosyası alan adı bazında yönlendirme yapamaz. Cloudflare panelinde Rules > Redirect Rules ile ekleyin: eşleşme `http.host eq "www.aayazilim.com"`, hedef `concat("https://aayazilim.com", http.request.uri.path)`, durum 301, sorgu dizesini koru. `www` için proxied bir DNS kaydı (ör. `AAAA 100::`) gerekir.
- `*.pages.dev` ve önizleme adresleri `_headers` ile `X-Robots-Tag: noindex` alır.

## HSTS

HSTS ilk yayında **kapalı**. Site bir hafta boyunca HTTPS'te sorunsuz çalıştıktan sonra `public/_headers` içindeki `/*` bloğuna şu satır eklenir:

```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Bir süre sorunsuz çalışırsa `preload` eklenip hstspreload.org'a başvurulabilir (geri alınması zordur).

## Diller ve çeviri

Site beş dilde: TR (varsayılan, `/`), EN (`/en/`), DE (`/de/`), FR (`/fr/`), ES (`/es/`). Sayfa yolları `src/i18n/index.ts` içindeki `ROTALAR`'da, hizmet slug'ları her hizmetin YAML'ındaki `yol` alanında.

- Arayüz ve sayfa metinleri: `src/content/metinler/<dil>.yaml` (her dosya aynı anahtarlara sahip olmalı; şema denetler).
- Hizmet, proje ve firma metinleri: her alanda `{ tr, en, de, fr, es }`; biri eksikse build durur.
- Yasal metinler: `src/content/yasal/<dil>/{kvkk,gizlilik,cerez}.md`. Bağlayıcı olan Türkçe metindir.
- Yeni bir metin eklendiğinde çevirisi için: `node scripts/ceviri.mjs cikar` (kaynak dosyası), çeviriler `ceviri-gecici/<dil>.json` olarak yazılınca `node scripts/ceviri.mjs birlestir <dil>`, kontrol için `node scripts/ceviri.mjs eksik <dil>`.

## Görsel ekleme

1. Görselleri `assets-kaynak/projeler/<slug>/` altına koyun: `masaustu-1.png`, `masaustu-2.png`… ve `mobil-1.png`, `mobil-2.png`… Masaüstü görseller 16:10'a, mobiller 390:844'e otomatik getirilir; içerik kesilmez.
2. `npm run assets:sync`
3. `src/content/projeler/<slug>.yaml` içinde `kapak` ve `ekranlar` listesini güncelleyin; her ekranın `alt` metni beş dilde yazılır. Ana sayfadaki proje kartları bu ekranları 4 saniyede bir sırayla gösterir.
4. Yönetim paneli görselleri yalnızca sahte veriyle çekilmiş olmalı.
