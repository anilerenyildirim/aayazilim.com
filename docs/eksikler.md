# Eksikler ve TEYİT listesi

Production build bu listedeki TEYİT'ler kapanmadan geçmez (`npm run build:production`). Her maddenin yanında nereye yazılacağı var.

## Eksik assetler

Her eksik asset için aynı ölçüde nötr bir yer tutucu konuldu. Yer tutucu kullanan görselin `alt` metni `TEYİT: ...` olduğu için production build bunları da yakalar.

| Eksik | Nereye |
|---|---|
| 15 projenin kapak, masaüstü ve mobil ekran görüntüleri (kapak/masaüstü 16:10, mobil yaklaşık 9:19,5) | `assets-kaynak/projeler/<slug>/` → `npm run assets:sync` → proje YAML'ı |
| Konfor Temizlik panel görselleri (**yalnızca sahte veriyle**) | `assets-kaynak/projeler/konfor-temizlik/` |
| Müşteri logoları ve logo izinleri (izinli logo 5'ten azsa ana sayfadaki logo bölümü görünmez) | `assets-kaynak/projeler/<slug>/logo.svg` + YAML'da `logo`, `logoIzni: true` |
| Kurucu fotoğrafları (isteğe bağlı; şu an yalnızca ad ve rol gösteriliyor) | `assets-kaynak/ekip/` |
| `bilgi/firma.md` | `assets-kaynak/bilgi/firma.md` → `src/content/firma/firma.yaml` |

## Firma künyesi: `src/content/firma/firma.yaml`

- Şahıs işletmesinin tam unvanı ve sahibinin adı soyadı
- Açık adres
- Vergi dairesi ve vergi numarası (**T.C. kimlik no yazılmayacak**)
- Telefon (`+90 ...`)
- WhatsApp numarası (yalnızca rakam, `90` ile başlayan)
- Sosyal medya linkleri (varsa; yoksa boş kalabilir)
- Kurucuların adı soyadı ve rolleri (TR ve EN)
- İletişim e-postası olarak `satis@aayazilim.com` kullanıldı (docs/kararlar.md K12); farklıysa değiştirin

## Hakkımızda: `src/content/metinler/tr.yaml` ve `en.yaml` → `hakkimizda.giris`

- Firmanın kısa hikâyesi (2-3 cümle, yıl veya sayı vermeden), TR ve EN

## Projeler: `src/content/projeler/<slug>.yaml`

| Proje | Eksik |
|---|---|
| Konfor Temizlik | durum, ihtiyaç |
| ORDER (Çabuk Randevu) | durum |
| Cafe Leo Teras ve Leo Lounge | durum, ihtiyaç |
| fabrikadann | durum, ihtiyaç, **"kendi markamız" mı "müşteri" mi** (`musteri` alanı) |
| ORDER POS | (tamam: geliştiriliyor) |
| onlinemenu-qr | durum |
| Nurcan Kurt Bilim ve Sanat Akademi | durum, canlı adres, ihtiyaç |
| Çapa Akademi | durum, canlı adres, ihtiyaç |
| STC Cam Balkon | durum, canlı adres, ihtiyaç |
| H&H Sezginel Gayrimenkul | durum, canlı adres, ihtiyaç |
| Jungle Unit | durum, canlı adres, ihtiyaç |
| Gölet Cafe | durum, ihtiyaç |
| Sistem Simit / Pide ve Lahmacun Fırını | durum, canlı adres, ihtiyaç |
| Kır Kahvesi | durum, canlı adres, ihtiyaç |
| Akıntı 20 | demo adresi (yayında bir demo yoksa `url` satırını silin) |

Durum değerleri: `yayinda`, `gelistiriliyor`, `demo`. Canlı adresi olmayan bir proje için `url` satırı tamamen silinebilir. İhtiyaç alanı `{ tr: "...", en: "..." }` biçiminde yazılır. Durumu ya da URL'si teyitsiz kalan proje production'da hiç görünmez, ama ihtiyaç gibi diğer TEYİT'ler o projeyle birlikte build'i durdurur.

## Yasal: `src/content/yasal/`

- KVKK aydınlatma metni ve gizlilik politikası: **hukuki kontrol**, yürürlük tarihi
- Form kayıtlarının saklama süresi (metinlerde ve `docs/isletim.md`'de aynı olmalı)
- Yurt dışına aktarımın KVKK m.9 dayanağı (Cloudflare ve Resend, ABD)

## Teknik

- `wrangler.toml` → D1 `database_id`
- Cloudflare Pages ortam değişkenleri: `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_CF_ANALYTICS_TOKEN`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HMAC_SECRET`
- Resend'de `send.aayazilim.com` alan adı doğrulaması
