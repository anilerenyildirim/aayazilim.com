# Yayın kontrol listesi (Faz 5)

Deploy ve push yalnızca proje sahibinin onayıyla yapılır.

## İçerik

- [ ] `docs/eksikler.md` içindeki tüm TEYİT'ler kapandı
- [ ] Gerçek proje görselleri eklendi; Konfor paneli görselleri sahte veriyle çekildi
- [ ] KVKK ve gizlilik metinleri hukukçu tarafından kontrol edildi, `TEYİT: hukuki kontrol` satırları kaldırıldı
- [ ] Saklama süresi metinlerde ve `docs/isletim.md`'de aynı
- [ ] `npm run build:production` hatasız bitiyor (çıktıda TEYİT yok)

## Cloudflare

- [ ] D1 veritabanı oluşturuldu, `database_id` `wrangler.toml`'da, migration `--remote` uygulandı
- [ ] Pages projesi: build `npm run build`, çıktı `dist`, production dalı `main`, D1 bağlaması `DB`
- [ ] Ortam değişkenleri girildi: `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_CF_ANALYTICS_TOKEN`; Secret olarak `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HMAC_SECRET`
- [ ] Turnstile sitesi `aayazilim.com` için oluşturuldu
- [ ] Web Analytics açıldı (otomatik enjeksiyon kapalı; beacon build'de ekleniyor)
- [ ] Özel alan adı `aayazilim.com` bağlandı, `www` → kök 301 Redirect Rule eklendi
- [ ] Resend'de `send.aayazilim.com` doğrulandı

## Yayından sonra

- [ ] Canlı sitede formdan deneme gönderimi: D1'de kayıt `gonderildi`, `destek@aayazilim.com`'a mail geldi, "Yanıtla" müşteri adresine gidiyor
- [ ] `https://www.aayazilim.com/` → `https://aayazilim.com/` 301
- [ ] `*.pages.dev` adresinde `X-Robots-Tag: noindex` var, ana alan adında yok
- [ ] Canlı sitede güvenlik başlıkları (securityheaders.com veya `curl -I`)
- [ ] Gerçek görsellerle Lighthouse mobil yeniden ölçüldü (Performans ≥ 95, LCP < 2,0 sn)
- [ ] Google Search Console'a site ve `sitemap-index.xml` eklendi
- [ ] Bir hafta sorunsuz HTTPS'ten sonra HSTS açıldı (`docs/isletim.md`)
