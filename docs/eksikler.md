# Eksikler ve TEYİT listesi

Production build bu listedeki TEYİT'ler kapanmadan geçmez (`npm run build:production`). Her maddenin yanında nereye yazılacağı var.

## Eksik assetler

| Eksik | Nereye |
|---|---|
| ORBIT-360 ekran görüntüleri (proje sahibi gönderecek) | `assets-kaynak/projeler/orbit-360/` → `npm run assets:sync` → `orbit-360.yaml` |
| Konfor Temizlik panel görselleri (isteğe bağlı, **yalnızca sahte veriyle**); şu an yalnızca herkese açık site gösteriliyor | `assets-kaynak/projeler/konfor-temizlik/` |
| STC Cam Balkon görselleri (proje kalacaksa) | `assets-kaynak/projeler/stc-cam-balkon/` |

Diğer projelerin görselleri canlı sitelerden alındı (`docs/kararlar.md` K15).

## Projeler: `src/content/projeler/<slug>.yaml`

Siteden kaldırılanlar (2026-12-21, proje sahibinin talimatı): Nurcan Kurt Bilim ve Sanat Akademi, Çapa Akademi, Jungle Unit, Gölet Cafe, Kır Kahvesi, H&H Sezginel Gayrimenkul, Sistem Simit / Pide ve Lahmacun Fırını. Cafe Leo Teras ve Leo Lounge ayrı proje olarak değil, onlinemenu-qr'ı kullanan işletmeler olarak gösteriliyor. Akıntı 20'nin adı ORBIT-360 oldu.

| Proje | Durum | Eksik |
|---|---|---|
| fabrikadann | yayında (mobil uygulama geliştiriliyor) | yok |
| Konfor Temizlik | yayında | yok |
| ORDER (Çabuk Randevu) | yayında | yok |
| onlinemenu-qr | yayında | yok |
| ORDER POS | geliştiriliyor | yok |
| ORBIT-360 | demo | görseller, demo adresi (yayında bir demo yoksa `url` satırı silinir) |
| STC Cam Balkon | TEYİT | durum, canlı adres, ihtiyaç; ya da siteden kaldırılması |

Leo mekânları onlinemenu-qr sayfasında logolarıyla gösteriliyor. Ana sayfadaki müşteri logoları bölümü, dokümandaki kural gereği izinli logo sayısı 5'e ulaşınca görünür.

## Yasal: `src/content/yasal/`

- KVKK aydınlatma metni ve gizlilik politikası: **hukuki kontrol**, yürürlük tarihi
- Çerez politikası: hukuki kontrol, yürürlük tarihi
- Form kayıtlarının saklama süresi (metinlerde ve `docs/isletim.md`'de aynı olmalı)
- Yurt dışına aktarımın KVKK m.9 dayanağı (Cloudflare ve Resend, ABD)

## Teknik

- `wrangler.toml` → D1 `database_id`
- Cloudflare Pages ortam değişkenleri: `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_CF_ANALYTICS_TOKEN`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HMAC_SECRET`
- Resend'de `send.aayazilim.com` alan adı doğrulaması
