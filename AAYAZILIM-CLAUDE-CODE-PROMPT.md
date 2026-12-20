# A&A Yazılım kurumsal web sitesi: Claude Code görev dokümanı

Repo: `~/projects/aayazilim-web` · Alan adı: `aayazilim.com` · Barındırma: Cloudflare Pages

## 1. Görev

A&A Yazılım'ın kurumsal sitesini sıfırdan kur. Site, projelerimizi anlatarak potansiyel müşteriyi teklif istemeye götürmeli.

- **Ziyaretçi:** yazılım yaptıracak işletme sahibi veya yönetici. Teknik bilgisi az, birkaç firmayı karşılaştırıyor.
- **Ana aksiyon:** "Teklif al" → iletişim formu. İkincil aksiyon: WhatsApp.
- **Konum:** Büyük yazılım firmalarıyla aynı masaya oturan, ciddi ve güncel bir firma. Mahalle esnafı dili yok, startup jargonu da yok.

## 2. Değişmez kurallar

1. **Uydurma bilgi yok.** Müşteri sayısı, yıl, ekip büyüklüğü, yüzde, ödül, müşteri yorumu veya sertifika yazma. Güven, gerçek projelerden ve işin kalitesinden gelir.
2. **`TEYİT` disiplini.** Bu dokümanda veya assetlerde olmayan her bilgiyi `TEYİT: <ne lazım>` olarak işaretle, tahmin etme. `npm run check:teyit` scripti yaz. Production build, çıktıda `TEYİT` kalırsa hata vermeli; preview build sadece uyarmalı.
3. **Marka adı her yerde "A&A Yazılım".** Tek başına "AA" veya "AA Yazılım" yazma (benzer adlı başka bir firma var). HTML'de `&amp;`, JSON-LD'de düz `&`.
4. **Müşteri gizliliği.** Yönetim panellerinin iç yapısını, altyapısını, güvenlik detaylarını veya gerçek müşteri verisini yazma. Panel görselleri yalnızca sahte veriyle çekilmiş olanlardır.
5. **Durum etiketi dürüst olsun.** Geliştirilen veya demo olan iş, yayındaymış gibi anlatılmaz.
6. Logo, renk ve fontu değiştirme; 8. bölüm kilitli.
7. Kapsamı genişletme. Blog, canlı sohbet, üyelik, CMS ve koyu tema bu sürümde yok.
8. Gizli anahtar repoya girmez. `.dev.vars` `.gitignore`'da, örneği `.dev.vars.example`'da.

## 3. Çalışma şekli

Fazları sırayla yap. **DUR** yazan yerde dur, kısa özet ver ve onay bekle. Anlamlı her adımda commit at; push ve deploy'u yalnızca ben söyleyince yap. Plandan saparsan kodlamadan önce `docs/kararlar.md`'ye gerekçesiyle yaz.

| Faz | İş | Bitiş |
|---|---|---|
| 0 | `assets-kaynak/` klasörünü incele, eksikleri ve TEYİT listesini çıkar, kısa plan yaz | **DUR** |
| 1 | Kurulum, tasarım token'ları, header, footer, ana sayfa (TR) | Masaüstü ve mobil ekran görüntüsü, **DUR** |
| 2 | Hizmetler, projeler, proje detayları, hakkımızda | **DUR** |
| 3 | İletişim formu ve backend, yasal sayfalar, 404 | **DUR** |
| 4 | İngilizce sürüm, SEO, performans, erişilebilirlik, güvenlik denetimi | Denetim raporu, **DUR** |
| 5 | Yayın kontrol listesi ve deploy | Benim onayımla |

## 4. Teknoloji

- Astro (güncel kararlı sürüm), **statik çıktı**, TypeScript strict, Tailwind CSS 4
- İçerik: Astro Content Collections + Zod şeması. Metin bileşene gömülmez.
- Form: Cloudflare Pages Functions (`/functions/api/iletisim.ts`). Adapter'a gerek yok.
- D1 (form kayıtları), Resend (bildirim), Turnstile (bot koruması)
- Cloudflare Web Analytics, çerezsiz. Bu yüzden çerez onay bandı gerekmiyor; çerez kullanan bir şey eklenirse önce sor.
- React ve benzeri çatı ekleme. Etkileşim küçük vanilla TS ile yapılır.
- Font dosyaları repoda barındırılır, dış CDN yok.

## 5. Sayfalar

TR varsayılan (`/`), EN `/en/` altında ve çevrilmiş slug'larla.

| Yol | İçerik |
|---|---|
| `/` | Ana sayfa |
| `/hizmetler/` ve `/hizmetler/[slug]/` | Hizmet listesi ve 7 detay sayfası |
| `/projeler/` ve `/projeler/[slug]/` | Kategori filtreli liste ve proje detayları |
| `/hakkimizda/` | Firma, kurucular, çalışma yöntemi |
| `/iletisim/` | Form ve iletişim bilgileri |
| `/kvkk-aydinlatma-metni/`, `/gizlilik-politikasi/` | Yasal metinler |
| `/404` | Projelere ve iletişime yönlendiren sayfa |

### Ana sayfa akışı
1. **Açılış:** ne yaptığımızı söyleyen tek cümle, kısa açıklama, "Teklif al" ve "Projeleri gör". Görsel olarak gerçek proje ekranları.
   Başlık taslağı: "İşletmenizin her gün kullandığı yazılımı yapıyoruz."
2. **Öne çıkan projeler:** 3-4 proje, büyük ekran görüntüsüyle. Sayfanın en ağır bölümü burası.
3. **Hizmetler:** 7 hizmet, sade satır listesi. İkonlu kart ızgarası yapma.
4. **Kendi ürünlerimiz:** ORDER, ORDER POS, onlinemenu-qr; durum etiketleriyle.
5. **Nasıl çalışıyoruz:** görüşme → kapsam ve teklif → tasarım onayı → geliştirme → yayın → bakım. Gerçek bir sıra olduğu için numara kullanılabilir.
6. **Müşteri logoları:** yalnızca izinli logolar. İzinli logo 5'ten azsa bölümü gösterme.
7. **Kapanış:** tek cümle ve "Teklif al".

### Proje detayı
Kapak → künye (müşteri, sektör, kapsam, durum, canlı link) → ihtiyaç → yaptığımız iş → ekranlar → ilgili hizmetler → sonraki proje. Ölçülmüş sonuç verisi yoksa "sonuç" bölümü açma.

## 6. Hizmetler

| Slug | Ad | Kapsam |
|---|---|---|
| `web-tasarim-ve-gelistirme` | Web Tasarım ve Geliştirme | Kurumsal site, landing page, bakım |
| `e-ticaret-cozumleri` | E-Ticaret Çözümleri | Mağaza, yönetim paneli |
| `ozel-yazilim-gelistirme` | Özel Yazılım Geliştirme | Yönetim paneli, CRM, iş takibi, WhatsApp entegrasyonu |
| `isletme-yazilimlari` | İşletme Yazılımları (SaaS) | Randevu/rezervasyon, restoran POS |
| `dijital-menu-ve-nfc` | Dijital Menü ve NFC | QR menü, baskılı menü, şifre korumalı özel baskılı NFC kart |
| `seo-ve-google-isletme-profili` | SEO ve Google İşletme Profili | Teknik SEO, profil açma ve düzenleme |
| `interaktif-proje-tanitimi` | İnteraktif Proje Tanıtımı | İnşaat firmaları için daire seçici, 360° gezi |

Her detay sayfası: kimin için, neleri kapsıyor, nasıl ilerliyor, ilgili projeler, 3-5 soruluk SSS, teklif çağrısı. Fiyat yazma. SEO'da sıralama garantisi verme. Fotoğraf çekimi hizmetimiz değil, ima etme.

## 7. Projeler

Şema: `ad, slug, musteri, kategori, sektor, durum (yayinda | gelistiriliyor | demo), oneCikan, url?, ozet, ihtiyac, yapilanlar[], kapak, ekranlar[], logoIzni (boolean), hizmetler[]`

`logoIzni: false` ise logo sitede hiçbir yerde görünmez.

| Proje | Kategori | Durum | Bilinen bilgi |
|---|---|---|---|
| Konfor Temizlik | Özel yazılım + web | TEYİT | Temizlik firması; konfortemizlik.com ve yönetim paneli, WhatsApp entegrasyonu. **Öne çıkan.** Paneli yalnızca genel işleviyle anlat |
| ORDER (Çabuk Randevu) | Ürünümüz | TEYİT | Hizmet işletmeleri için randevu, sıra ve işletme yönetimi; cabukrandevu.com. **Öne çıkan** |
| Cafe Leo Teras ve Leo Lounge | QR menü + web | TEYİT | İki mekân, Büyükçekmece; cafe-leo.onlinemenu-qr.com. **Öne çıkan** |
| fabrikadann | E-ticaret | TEYİT | Dijital ayakkabı satış mağazası; fabrikadann.com. **Öne çıkan.** TEYİT: "kendi markamız" mı, "müşteri" mi yazılacak |
| ORDER POS | Ürünümüz | gelistiriliyor | Garson mobil, mutfak ekranı, kasa ve QR sipariş; pos.cabukrandevu.com |
| onlinemenu-qr | Ürünümüz | TEYİT | QR menü ve mekân siteleri; onlinemenu-qr.com |
| Nurcan Kurt Bilim ve Sanat Akademi | Web + e-ticaret | TEYİT | Patent ve buluş odaklı akademi |
| Çapa Akademi | Web | TEYİT | Eğitim kurumu; yöntem tanıtımı, program başvurusu |
| STC Cam Balkon | Web | TEYİT | Çok sayfalı kurumsal site |
| H&H Sezginel Gayrimenkul | Web | TEYİT | Gayrimenkul |
| Jungle Unit | Web | TEYİT | Elektronik müzik etkinlik markası |
| Gölet Cafe | QR menü + web | TEYİT | mimarobagoletcafe.com |
| Sistem Simit / Pide ve Lahmacun Fırını | QR menü | TEYİT | Fırın |
| Kır Kahvesi | QR menü + web | TEYİT | Kafe |
| Akıntı 20 | İnteraktif tanıtım | demo | Daire seçici konsept çalışması. Gerçek bir inşaat projesi gibi sunma |

Bu tabloda olmayan işi ekleme. Durumu veya URL'si teyitsiz proje production'a girmez.

## 8. Marka ve tasarım

Logo, renk ve font **onaylandı ve kilitli**. Değiştirme, yeniden çizme, alternatif önerme.

**Logo:** `assets-kaynak/marka/AA-Yazilim-Logo/` klasöründe. Önce `KULLANIM.md`'yi oku, kurallarına uy.
- İşaret: büyük A'nın içinde, üç kod satırıyla oluşan küçük bir A. Yazı: "A&A Yazılım", Red Hat Display Bold, path'e çevrilmiş.
- Site menüsünde yatay logo (`svg/aa-yazilim-yatay-lacivert.svg`), koyu bölümlerde `-beyaz` sürümü. SVG'yi `<img>` ile değil, satır içi ya da Astro bileşeni olarak koy; `aria-label="A&A Yazılım"` ver, logo ana sayfaya link olsun.
- Favicon setini (`favicon/` içindeki her şey) `public/` köküne kopyala; `<head>`'e `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` ve `site.webmanifest` bağlantılarını ekle. `favicon.svg` karanlık modda kendiliğinden beyaza döner, dokunma.
- Varsayılan OG görseli: `sosyal/og-image-1200x630.png`.
- Logo en az 120 px genişlikte kullanılır, çevresinde işaret yüksekliğinin %40'ı kadar boşluk kalır. Logoya gölge, geçiş, animasyon veya efekt ekleme.
- İşaret sayfada süs olarak tekrarlanmaz. Yalnızca favicon, 404 ve footer'da kullanılır.

| Token | Değer | Kullanım |
|---|---|---|
| `--marka` | `#020035` | Logo, başlıklar, birincil buton, koyu bölümler |
| `--zemin` | `#FFFFFF` | Ana zemin |
| `--zemin-2` | `#F3F4F8` | Bölüm ayrımı |
| `--murekkep` | `#020035` | Metin |
| `--metin-2` | `#4B5068` | İkincil metin (beyazda 4.5:1 üzerini doğrula) |
| `--cizgi` | `#DADDE6` | Ayraçlar |

Palette başka renk yok. Koyu bölümlerde zemin `#020035`, metin ve logo beyaz. Siyah zeminde lacivert kullanılmaz. Hata durumu renk yerine ikon ve metinle belirtilir; gerekirse tek bir erişilebilir kırmızı ekle ve gerekçesini `docs/kararlar.md`'ye yaz.

**Font:** Red Hat Display. Başlıklarda 700, ara başlıklarda 500, metinde 400. Dosyalar `assets-kaynak/marka/AA-Yazilim-Logo/fontlar/` içinde (woff2, latin + latin-ext, OFL lisansı). `@font-face` ile kendi sunucundan yükle, `font-display: swap`, ilk ekrandakileri preload et; Google Fonts'a istek atma.
- **Fontta ₺ işareti yok.** Fiyat ve para birimi metinlerinde "TL" yaz. ₺ zorunluysa yalnızca o karakter için yedek font tanımla, tarayıcının rastgele fonta düşmesine izin verme.
- Türkçe karakterleri (`ğ ş ı İ ö ü ç`) 400 ve 700 ağırlıkta görsel olarak test et.

- **Yerleşim:** sola hizalı, geniş ızgara, büyük ekran görüntüleri. Proje görselleri sayfanın rengini getirir, arayüz geri planda kalır.
- **Hareket:** az ve amaçlı. Proje görsellerinde hafif geçiş yeterli. Her bölüme kaydırınca beliren efekt koyma. `prefers-reduced-motion` için baştan tasarlanmış, eksiksiz bir durağan sürüm yap.
- **Kaçın:** mor-mavi gradyan, cam efekti, parlayan küreler, kod yağmuru, stok ofis fotoğrafı, yapay zekâ üretimi insan görseli, her yerde aynı yuvarlak köşeli kart, başlık üstü küçük büyük harfli etiketler, emoji ikon.
- **Mobil:** 360 px'ten başla, yatay kaydırma olmasın, dokunma alanı en az 44 px.

**Metin dili:** "siz" hitabı, kısa ve somut cümleler. "Yenilikçi çözümler", "dijital dönüşüm yolculuğu", "360 derece hizmet" gibi boş kalıplar yok. Buton ne yapıyorsa onu yazar.

## 9. İletişim formu

Alanlar: ad soyad*, e-posta*, telefon, firma, ilgilendiği hizmet (seçim), mesaj*. Altında aydınlatma metni linki. Pazarlama izni isteme.

Sunucu sırası:
1. Yalnızca `POST` + JSON; `Origin` kontrolü; gövde boyutu sınırı
2. Zod doğrulama, uzunluk sınırları, honeypot
3. Turnstile token'ını **sunucuda** doğrula
4. IP bazlı hız sınırı. Ham IP saklama, gizli anahtarla HMAC'le
5. Önce D1'e kaydet (`bildirim_durumu: bekliyor`)
6. Resend ile `satis@aayazilim.com`'a bildirim gönder. Gönderen `bildirim@send.aayazilim.com`, `reply_to` müşterinin adresi. Kullanıcı girdisini HTML escape et, başlık alanlarından satır sonlarını temizle
7. Sonucu D1'de güncelle. Mail başarısızsa kayıt durur, kullanıcı başarı mesajı görür, hata loglanır. Loglarda kişisel veri olmaz

D1 şeması versiyonlu migration ile. Saklama süresi `TEYİT`; süresi dolanları silme komutunu `docs/isletim.md`'ye yaz.

Form yükleniyor, başarılı, alan hatası ve sunucu hatası durumlarını göstersin. Hata olursa yazılanlar silinmesin. JavaScript kapalıysa e-posta ve telefon görünür kalsın.

Ortam değişkenleri: `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HMAC_SECRET`, `PUBLIC_TURNSTILE_SITE_KEY`

## 10. Yasal

- Footer künyesi: işletme unvanı (şahıs işletmesi, sahibinin adıyla; TEYİT), adres (TEYİT), vergi dairesi ve vergi no (TEYİT), e-posta, telefon (TEYİT). **T.C. kimlik numarasını hiçbir yere yazma.**
- KVKK ve gizlilik metinlerini gerçek veri akışına göre taslakla: form alanları, Cloudflare, Resend, yurt dışına aktarım, saklama süresi. Başına `TEYİT: hukuki kontrol` koy.

## 11. SEO

- Her sayfada özgün title, description, canonical, OG görseli, TR/EN `hreflang`
- JSON-LD: `Organization` + `WebSite`, hizmetlerde `Service`, iç sayfalarda `BreadcrumbList`. Puan veya yorum şeması ekleme
- `sitemap.xml`, `robots.txt`. `*.pages.dev` ve preview adresleri `noindex`
- `www` → kök alan adına 301

## 12. Güvenlik

- `_headers`: CSP (`unsafe-inline` script yok, gerekirse hash; Turnstile ve Web Analytics için yalnızca gereken adresler), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`
- HSTS ilk yayında kapalı. Site bir hafta HTTPS'te sorunsuz çalışınca açılır, `docs/isletim.md`'ye not düş
- Dış linklerde `rel="noopener"`, lockfile commit'li, `npm audit` sonucu raporda

## 13. Kabul ölçütleri

- Lighthouse mobil: Performans ≥ 95, Erişilebilirlik, En İyi Uygulamalar ve SEO 100. Ulaşılamayan varsa nedenini yaz
- LCP < 2,0 sn, CLS < 0,05, ilk yüklemede JS < 50 KB (Turnstile hariç, o yalnızca iletişim sayfasında yüklenir)
- WCAG 2.2 AA: klavyeyle tam gezinme, görünür odak, anlamlı `alt`, yeterli kontrast
- Görseller AVIF/WebP, boyutları belirtilmiş, ekran altındakiler lazy
- `astro check`, lint ve build hatasız; form için birim testleri, ana akışlar için Playwright testleri geçiyor
- 360, 768, 1280 ve 1920 px ekran görüntülerine **bakarak** kontrol edildi
- Kırık link yok, production build'de `TEYİT` yok

## 14. Asset klasörü

```
assets-kaynak/
  marka/AA-Yazilim-Logo/  logo paketi (svg, png, pdf, eps, favicon, sosyal, fontlar, KULLANIM.md)
  projeler/<slug>/  kapak.png, masaustu-1.png, mobil-1.png, logo.svg, bilgi.md
  ekip/             kurucu fotoğrafları
  bilgi/firma.md    unvan, adres, telefon, vergi bilgisi, sosyal linkler
```

Eksik asset işi durdurmaz: aynı ölçüde nötr bir yer tutucu koy ve eksik listesine ekle. İnternetten görsel veya logo indirme.

**Şimdi Faz 0 ile başla ve dur.**
