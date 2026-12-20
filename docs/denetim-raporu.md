# Faz 4 denetim raporu

Tarih: 2026-12-21. Ortam: yerel `wrangler pages dev` (Pages Functions + `_headers` + yerel D1), preview build.

**Önemli kısıt:** Proje görselleri henüz yok; ölçümler hafif yer tutucularla yapıldı. Gerçek ekran görüntüleri eklenince performans ölçümleri yenilenmeli (özellikle LCP). Görsel hattı (AVIF/WebP, `srcset`, `sizes`, boyutlar, lazy) bunun için hazır.

## Lighthouse (mobil)

| Sayfa | Performans | Erişilebilirlik | En İyi Uygulamalar | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1,1 sn | 0 | 0 ms |
| `/projeler/` | 100 | 100 | 100 | 100 | 1,2 sn | 0 | 0 ms |
| `/projeler/konfor-temizlik/` | 100 | 100 | 100 | 100 | 0,9 sn | 0 | 0 ms |
| `/hakkimizda/` | 100 | 100 | 100 | 100 | 0,8 sn | 0 | 0 ms |
| `/iletisim/` | 100 | 100 | 100 | 100 | 0,9 sn | 0 | 0 ms |
| `/en/services/` | 100 | 100 | 100 | 100 | 0,9 sn | 0 | 0 ms |

Hedefler: Performans ≥ 95, diğerleri 100, LCP < 2,0 sn, CLS < 0,05. Hepsi sağlanıyor (yer tutucu görsellerle).

## JavaScript (ilk yükleme)

| Sayfa | JS (ham / gzip) |
|---|---|
| Tüm sayfalar (mobil menü) | 397 B / 313 B |
| `/projeler/` (+ filtre) | +817 B / +523 B |
| `/iletisim/` (+ form) | +2,6 KB / +1,3 KB, ayrıca Turnstile (yalnızca bu sayfada) |

Hedef < 50 KB: sağlanıyor. React veya benzeri bir çatı yok.

## Erişilebilirlik (WCAG 2.2 AA)

- axe-core: 59 sayfa (sitemap + 404), masaüstü ve 360 px mobil, `wcag2a/2aa/21a/21aa/22aa` etiketleri: **118/118 geçti, ihlal yok** (`tests/e2e/erisilebilirlik.spec.ts`). Turnstile iframe'i Cloudflare'e ait olduğu için kapsam dışı.
- Kontrast: `--metin-2` beyazda 7,93:1, `--zemin-2` üzerinde 7,22:1, `--marka` beyazda 19,92:1.
- Klavye: "İçeriğe geç" bağlantısı, görünür odak (3 px çerçeve, koyu bölümde beyaz), mobil menü Escape ile kapanıp odağı düğmeye döndürüyor, SSS `<details>` ile. Playwright ile test edildi.
- Dokunma alanı: bağlantı ve düğmeler en az 44 px (`min-h-11`), birincil düğmeler 48 px.
- Form: her alanın etiketi var, zorunlu/isteğe bağlı yazıyla belirtiliyor, hatalar `aria-invalid` + `aria-describedby` ile alana bağlı, özet `role="alert"` ile odaklanıyor. Hata renkle değil ikon, kalın kenarlık ve metinle gösteriliyor.
- `prefers-reduced-motion`: varsayılan sürüm durağan; tek hareket (görsel üzerine gelince hafif büyüme) yalnızca `no-preference` durumunda.
- Görseller: anlamlı `alt`; yer tutucuların `alt`'ı TEYİT olarak işaretli.

## Ekran görüntüleri

360, 768, 1280 ve 1920 px'te 10 sayfa (40 görüntü) çekilip incelendi (`ekran-goruntuleri/`, git dışı). Hiçbir genişlikte yatay taşma yok. İnceleme sırasında bulunup düzeltilenler:

- 360 px'te uzun durum etiketi satırı taşırıyordu (19 px): etiket artık satır kaydırabiliyor.
- Geniş ekranlarda açılış görselindeki masaüstü ekranı yanlış sütuna düşüp küçülüyordu (Tailwind 4'te `col-span` sınıfının `col-start`'ı ezmesi): sütunlar açık değerlerle verildi.

## SEO

- Her sayfada özgün `title`, `description`, `canonical`, OG etiketleri (varsayılan OG görseli logo paketinden), TR/EN/x-default `hreflang`.
- JSON-LD: tüm sayfalarda `Organization` + `WebSite`; iç sayfalarda `BreadcrumbList`; hizmet sayfalarında `Service`. Puan veya yorum şeması yok. TEYİT olan firma alanları şemaya yazılmıyor.
- `sitemap-index.xml` (58 URL; 404'ler hariç), `robots.txt`.
- `*.pages.dev` ve önizleme adresleri `X-Robots-Tag: noindex` alıyor (`_headers`).
- `www` → kök 301: Cloudflare Redirect Rule ile yapılacak (`docs/isletim.md`); Pages `_redirects` alan adı bazında yönlendiremiyor.

## Güvenlik

- `_headers`: CSP (`script-src` içinde `unsafe-inline` yok; yalnızca `self`, Turnstile ve Web Analytics adresleri), `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. Yerel sunucuda başlıklar doğrulandı; CSP etkinken 58 sayfada konsol hatası ya da CSP ihlali yok ve Turnstile'lı form gönderimi çalışıyor.
- Build çıktısında satır içi çalıştırılabilir script yok (yalnızca `application/ld+json` veri blokları).
- HSTS ilk yayında kapalı; açılma adımı `docs/isletim.md`'de.
- Dış bağlantılarda `rel="noopener"`; `package-lock.json` commit'li.
- Form API'si: yalnızca POST + JSON, `Origin` kontrolü, 16 KB gövde sınırı, Zod doğrulama ve uzunluk sınırları, honeypot, Turnstile sunucuda doğrulanıyor, HMAC'lenmiş IP ile hız sınırı (10 dakikada 5), önce D1 kaydı sonra Resend bildirimi, e-postada HTML kaçışı, başlıklarda satır sonu temizliği, kişisel veri içermeyen loglar. 19 birim testi.
- Gizli anahtarlar repoda yok; `.dev.vars` ve `.env*` `.gitignore`'da, örnekleri `.dev.vars.example` ve `.env.example`'da.

### npm audit

**0 bulgu.** Önceden 4 orta seviye bulgu vardı: `css-what <= 8.0.0` zinciri (astro → svgo → css-select → css-what), yalnızca build sırasında çalışıyordu. Astro'nun bağımlılığı sürüm 7'ye sabit olduğu için `package.json`'a `"overrides": { "css-what": "^8.1.0" }` eklendi. Build çıktısı override öncesiyle birebir aynı. Astro, svgo'yu düzeltilmiş sürüme geçirince bu override kaldırılabilir.

## Kalite kapıları

| Denetim | Sonuç |
|---|---|
| `astro check` | 0 hata, 0 uyarı |
| `npm run lint` | temiz |
| Functions tip denetimi (`tsc -p functions`) | temiz |
| `npm test` (Vitest) | 19/19 |
| Playwright akış testleri | 21 geçti, 1 bilerek atlandı (mobil menü testi yalnızca mobilde) |
| Playwright + axe | 118/118 |
| `npm run check:links` | kırık iç bağlantı yok |
| `npm run build` (preview) | geçiyor, TEYİT uyarısı veriyor |
| `npm run build:production` | **bilerek başarısız**: açık TEYİT'ler var (`docs/eksikler.md`) |

## Güncelleme: 2026-12-21 gecesi (beş dil, yeni açılış, proje slaytları)

| Denetim | Sonuç |
|---|---|
| Sayfa sayısı | 115 (5 dil × 23); production 110 (teyitsiz STC Cam Balkon gizli) |
| Lighthouse mobil, ana sayfa (3 çalıştırma) | Performans 98–100, Erişilebilirlik / En İyi Uygulamalar / SEO 100, LCP 1,1–1,2 sn, CLS 0 |
| Playwright akış + axe (WCAG 2.2 AA, açık ve koyu tema, 5 dil) | 287 geçti, 1 bilerek atlandı |
| Yatay taşma taraması | 110 sayfa × 360 ve 390 px: sorun yok (Almanca uzun kelimeler için dile göre heceleme) |
| Kırık iç bağlantı | 11.223 bağlantı, kırık yok |
| `astro check`, lint, Worker tip denetimi, birim testleri | temiz, 19/19 |
| Production build'de görünür TEYİT | yok |
| npm audit | 0 bulgu |

Notlar:
- Nokta ızgarası yalnızca fareli cihazlarda canvas ile çalışır; dokunmatikte CSS deseni kullanılır (mobil ana iş parçacığı yükü yok).
- Çeviriler Türkçe asıldan yapıldı; 612 çevrilmiş alanın YAML'a doğru yazıldığı ve TR/EN metinlerin değişmediği script ile doğrulandı.
