# Kararlar

Plandan sapılan ve plan dışında verilen kararlar, gerekçesiyle.

## 2026-12-20

### K1. Repo konumu
Görev dokümanı `~/projects/aayazilim-web` diyor. Proje sahibinin talimatıyla repo `~/projects/aayazilim.com` klasöründe kuruldu. Logo paketi kökten `assets-kaynak/marka/AA-Yazilim-Logo/` altına taşındı.

### K2. Çalışma akışı
Proje sahibi, fazlar arasındaki DUR noktalarını kaldırdı. Tüm fazlar sırayla yapılıyor, yalnızca acil durumda durulur. Push ve deploy yine yalnızca proje sahibinin onayıyla yapılır.

### K3. Font kaynağı
Fontlar logo paketindeki `fontlar/` klasöründen (`assets-kaynak/marka/AA-Yazilim-Logo/fontlar/`) `public/fonts/` altına kopyalandı. OFL lisansı `public/fonts/OFL.txt`. Siteden dış font isteği yok.

### K4. Sürümler
Astro 7, Tailwind 4. TypeScript 6 kullanıldı, çünkü `@astrojs/check` henüz TypeScript 7'yi desteklemiyor.

### K5. İki dilli içerik tek dosyada
Hizmet ve proje içerikleri her kayıt için tek YAML dosyasında, metin alanları `{ tr, en }` nesnesi olarak tutuluyor. Böylece bir projenin iki dili birbirinden kopamaz ve çevrilmiş slug'lar aynı yerde durur. Dokümandaki proje şemasındaki alanlar korunuyor; metin alanları iki dilli. Ek olarak `sira` (listeleme sırası) ve `kategoriler` (filtre için dizi; bir proje birden çok kategoriye girebiliyor, örn. "QR menü + web") eklendi.

### K6. TEYİT değerleri şemada
`durum` ve `url` alanları, gerçek değer yerine `TEYİT: ...` ile başlayan metin de kabul ediyor. `BUILD_TARGET=production` (veya Cloudflare'de `CF_PAGES_BRANCH=main`) build'inde durumu ya da URL'si TEYİT olan projeler sayfa olarak üretilmez ve listelerde görünmez. Preview build'de görünür ve üzerlerinde TEYİT yazar.

### K7. Yer tutucu görseller
Proje görselleri olmadığı için `src/assets/yer-tutucu/` altında nötr, aynı oranlı yer tutucular kullanılıyor (masaüstü 1600×1000, mobil 780×1688). Bir proje yer tutucu kullanıyorsa görselin `alt` metni `TEYİT: ...` olur; böylece production build'de yakalanır. Gerçek görseller `assets-kaynak/projeler/<slug>/` altına konunca `npm run assets:sync` ile `src/assets/projeler/<slug>/` altına kopyalanır ve proje YAML'ındaki yol güncellenir.

### K8. CSS satır içi olabilir, script olamaz
CSP'de `script-src` için `unsafe-inline` yok. Astro'nun küçük scriptleri satır içine almasını engellemek için `vite.build.assetsInlineLimit: 0`. Stil tarafında Astro'nun küçük CSS'i satır içine alması (LCP için) ve Turnstile'ın satır içi stilleri nedeniyle `style-src 'self' 'unsafe-inline'` kullanılıyor. Doküman yalnızca script için `unsafe-inline` yasaklıyor.

### K9. Form JavaScript ister
Sunucu yalnızca JSON kabul ettiği için form JavaScript ile gönderilir. JavaScript kapalıysa form yerine e-posta ve telefon bilgisi gösterilir (iletişim bilgileri sayfada her durumda görünür).

### K10. Hız sınırı D1'de
IP bazlı hız sınırı için ayrı bir servis yerine aynı D1 veritabanında `hiz_siniri` tablosu kullanılıyor (HMAC'lenmiş IP, 10 dakikalık pencere, pencere başına 5 gönderim). Eski pencereler her istekte temizlenir.

### K11. Hata rengi
Palete kırmızı eklenmedi. Form hataları ikon, kalın kenarlık ve metinle belirtiliyor.

### K12. İletişim e-postası ve form bildirimleri
Sitede gösterilen iletişim adresi ve form bildirimlerinin gittiği adres `destek@aayazilim.com` (proje sahibinin talimatı, 2026-12-21: "destek kullanılacak, satış değil"). Görev dokümanı bildirim alıcısı olarak `satis@aayazilim.com` diyordu.

### K13. EN slug'ları
`/en/services/`, `/en/projects/`, `/en/about/`, `/en/contact/`, `/en/privacy-notice/` (KVKK aydınlatma metni), `/en/privacy-policy/`. Proje slug'ları özel ad olduğu için iki dilde aynı.

## 2026-12-21

### K14. Çerez şeridi
Görev dokümanı, site çerezsiz olduğu için şerit gerekmediğini söylüyordu. Proje sahibi şerit istedi. Altta kısa bir şerit var: "Sadece zorunlu olanlar" ve "Kabul et" (ayrı bir "Reddet" düğmesi yok, istenen buydu). Seçimin bir karşılığı olsun diye Cloudflare Web Analytics artık build'de `<head>`'e eklenmiyor; yalnızca "Kabul et" seçilince yükleniyor. Seçim `localStorage`'da 12 ay tutuluyor, footer'daki "Çerez tercihleri" ile değiştirilebiliyor. Çerez politikası sayfası eklendi (`/cerez-politikasi/`, `/en/cookie-policy/`).

Not: Şerit KVKK açık rızası yerine geçmez. KVKK kapsamındaki işlemler aydınlatma metnindeki hukuki sebeplere dayanıyor; şerit yalnızca bilgilendiriyor ve isteğe bağlı istatistiği açıp kapatıyor.

### K15. Proje görselleri canlı sitelerden
Proje sahibinin talimatıyla ekran görüntüleri yerel projelerde bulunamadığı için canlı sitelerden alındı (`scripts/site-ekran-al.mjs`; masaüstü 1600×1000, mobil 780×1688). Sitelerin kendi çerez bantları kapatılarak çekildi. Konfor Temizlik için yalnızca herkese açık site kullanıldı, yönetim paneli çekilmedi. Leo logoları yerel `Demos/cafe-leo` ve `Demos/leo-lounge` projelerinden alındı; Leo Lounge logosu koyu zemin için tasarlandığından lacivert karoda gösteriliyor.

### K16. Proje başlığı altında kısa açıklama
Projelere `kisaAciklama` alanı eklendi; başlığın altında tek satır olarak gösteriliyor (ör. ORBIT-360: "İnşaat projeleri için interaktif web sunumu").

### K17. Firma künyesi
Unvan: Anıl Eren YILDIRIM. Ofis olmadığı için adres yalnızca "Büyükçekmece / İstanbul". Vergi bilgisi istenmediği için şemadan ve footer'dan kaldırıldı. İki telefon numarası var.

### K18. Hareket katmanı
Görev dokümanı hareketi "az ve amaçlı" tutuyor ve her bölüme kaydırınca beliren efekti yasaklıyordu. Proje sahibi (2026-12-21) kurumsallığı bozmadan yazılım yetkinliğini gösteren animasyonlar istedi ve aşağıdaki planı onayladı:

1. **Sayfalar arası geçiş:** CSS cross-document View Transitions (`@view-transition`), JavaScript yok. Proje görseli kart ile detay sayfası arasında `view-transition-name: proje-<slug>` ile dönüşür. Firefox'ta kısmi destek; desteklemeyen tarayıcıda normal sayfa geçişi olur.
2. **Açılış vitrini:** Öne çıkan ve gerçek ekran görüntüsü olan projelerin masaüstü + mobil ekranları sırayla gösterilir (`src/components/Vitrin.astro`). Süre, etkin düğmedeki ilerleme çizgisinin CSS animasyonuyla ölçülür. Durdur/başlat düğmesi var (WCAG 2.2.2); fare üstündeyken, içeride odak varken ve sekme görünmezken durur. JavaScript yoksa ilk proje görünür.
3. **Kaydırınca hareket yalnızca iki yerde:** proje görselleri yerine oturur (`.otur`), süreç adımlarının çizgisi dolar (`.surec-adim`). CSS scroll-driven animations (`animation-timeline: view()`), JavaScript yok; desteklemeyen tarayıcıda durağan.
4. **Küçük etkileşimler:** düğmelerde renk geçişi, hizmet satırlarında adın hafifçe kayması.
5. "Hareketi azalt" açıksa hepsi kapalıdır; vitrin kendiliğinden dönmez.

Bilerek yapılmayanlar: başlık (h1) animasyonu (LCP'yi geciktirir), paralaks, parçacık ve kod yağmuru efektleri, logo animasyonu (logo kilitli), her bölümde kaydırınca belirme.

### K19. Cloudflare Workers (Pages yerine)
Proje Cloudflare'de Workers olarak açıldı (Workers Builds, deploy komutu `npx wrangler deploy`). Cloudflare yeni projeler için Workers + statik dosyaları öneriyor. Site `dist/`'ten statik sunuluyor; yalnızca `/api/iletisim` `worker/index.ts`'ten geçiyor (`run_worker_first = ["/api/*"]`). `_headers` Workers'ta da geçerli; 404 için `not_found_handling = "404-page"`. `*.workers.dev` adresleri `noindex`. Build, `main` dalını `WORKERS_CI_BRANCH` (Workers) veya `CF_PAGES_BRANCH` (Pages) ile production sayar. Yerel geliştirme ve testler `wrangler.yerel.toml` ile (yerel D1). D1 bağlaması veritabanı oluşturulana kadar `wrangler.toml`'da yorum satırında; bu sürede form "gönderilemedi" der.

### K20. TEYİT build'i durdurmaz
Proje sahibinin kararıyla (2026-12-21) `check:teyit` production build'de de yalnızca uyarı verir. Canlıda TEYİT yazısı görünmesin diye: WhatsApp numarası yoksa bağlantı gösterilmez, Hakkımızda'daki TEYİT paragrafı ve yasal metinlerin TEYİT tarih satırı gösterilmez, durumu/adresi teyitsiz projeler (STC Cam Balkon, ORBIT-360) production'da listelenmez. Yasal metinlerdeki "hukuki kontrol" notları kaldırıldı; saklama süresi genel ifadeyle yazıldı. Hukuki kontrol yine de önerilir (docs/eksikler.md).

### K21. Güncel hareket katmanı: açılış ekranı, GSAP, Lenis, yatay galeri
Proje sahibi (2026-12-21) sitenin durgun olduğunu, güncel animasyon, kaydırma ve galeri istediğini ve hazır kaynakların kullanılmasını söyledi. Görev dokümanının hareket ve logo animasyonu kısıtları bu kararla kalktı.

- **Açılış ekranı** (`src/components/AcilisEkrani.astro`): `assets-kaynak/marka/animasyon/` altındaki marka videosunun birebir SVG + CSS karşılığı (kod parçaları toplanır, üç kod satırı oluşur, A'nın hattı çizilir, içi dolar, yazı açılır, perde kalkar). Video yerine kod: birkaç KB, her ekranda keskin. Oturumda bir kez; tıklama/tuş/kaydırma ile geçilir; "hareketi azalt"ta ve JavaScript yokken gösterilmez. Karar `<head>`'deki küçük satır içi script'te; CSP'ye sha256 özeti build'de otomatik eklenir (`scripts/csp-hash.mjs`), `unsafe-inline` yok.
- **Yumuşak kaydırma:** Lenis (MIT).
- **Ana sayfa proje galerisi** (`ProjeGalerisi.astro`): masaüstünde bölüm sabitlenir, dikey kaydırma kartları yatay kaydırır (CSS scroll-driven, JavaScript'siz); mobilde parmakla kaydırılan şerit.
- **Ekran galerisi** (`EkranGalerisi.astro`): proje ekranları `<dialog>` ile tam ekran; ok tuşları, kaydırma, Escape.
- **GSAP** (Standard "no charge" lisansı, SplitText ve ScrollTrigger dahil ücretsiz): başlıklar satır satır açılır (react-bits "Split Text" mantığı), kayan bant kaydırma hızına göre hızlanıp yön değiştirir ("Scroll Velocity"), ana düğmeler imlece çekilir ("Magnet"). Sayfa yüklendikten sonra boştayken tembel yüklenir; ilk yükleme JavaScript'i ~10 KB (gzip).
- **Hizmet satırları** (`AkisSeridi.astro`): react-bits "Flowing Menu" davranışı; imlecin girdiği kenardan, ilgili projenin ekranıyla akan lacivert şerit.
- **Akıllı header** ve üstte sayfa ilerleme çizgisi.
- react-bits yalnızca React bileşenleri sunduğu (React sitede yok) için kodu kopyalanmadı; aynı davranışlar GSAP/CSS ile yazıldı.
- CSS küçültücü `animation` ile `animation-timeline`'ı tek kısa yazıma birleştirip bozduğu için zaman çizelgeleri ayrı `html ...` kurallarında (global.css NOT).

### K22. Koyu tema
Proje sahibinin isteğiyle (görev dokümanı koyu temayı bu sürümün dışında tutuyordu). Koyu tema marka lacivertinden türetildi: zemin `#020035`, ikinci zemin `#0A0945`, koyu bölüm `#11105A`, ikincil metin `#B4B6D6` (zeminde 10,06:1), çizgi `#2E2D74`. `--marka` vurgu rengidir: açıkta lacivert, koyuda beyaz; düğmelerin üzerindeki metin `--vurgu-metin`. Açılış ekranı ve görsel kutusu her temada sabit lacivert (`--lacivert`). Varsayılan sistem tercihi; seçim `localStorage` (`aa-tema`) ile saklanır ve sayfa çizilmeden uygulanır (parlama yok). Logonun lacivert sürümü `currentColor` ile metin rengini alır (açıkta lacivert, koyuda beyaz; logo renkleri dışına çıkılmaz). Tema geçişi destekleyen tarayıcıda düğmeden yayılan daireyle.

### K23. Beş dil: TR, EN, DE, FR, ES
Proje sahibi "daha fazla yaygın dil" istedi. Almanca, Fransızca ve İspanyolca eklendi. Arapça ve Rusça eklenmedi: kilitli marka fontu Red Hat Display Arapça ve Kiril harflerini içermiyor (başlıklar sistem fontuna düşerdi) ve Arapça sağdan sola düzen ister. Çeviriler Türkçe asıldan yapıldı (İngilizce yardımcı), marka ve ürün adları çevrilmedi. Yollar dile göre çevrildi (`src/i18n` `ROTALAR`; hizmet slug'ları içerikte). DE/FR/ES sayfaları tek rota dosyasından (`src/pages/[...yol].astro`) üretilir. Her metin beş dilde zorunlu (şema); eksik çeviri build'i durdurur. Çeviri aracı: `scripts/ceviri.mjs` (`cikar`, `birlestir <dil>`, `eksik <dil>`). Yasal metinlerde bağlayıcı olanın Türkçe metin olduğu notu korunur.

### K24. Açılış bölümü ve proje slaytları
Projeler ana sayfada iki kez (açılış vitrini + galeri, ayrıca "Kendi ürünlerimiz") gösteriliyordu. Tekrar kaldırıldı: projeler yalnızca galeride. Açılış bölümü tipografi ağırlıklı: başlığın orta satırı sırayla değişir (yazılımı / web sitesini / e-ticaret mağazasını / yönetim panelini / randevu sistemini); tüm seçenekler aynı kutuda durduğu için sayfa kaymaz. Arkada imlece tepki veren nokta ızgarası (react-bits "Dot Grid" mantığı, canvas, yalnızca hareket varken çizer). Galeri kartlarında her projenin ekranları 4 saniyede bir değişir (yalnızca ekrandaki kartlar; "hareketi azalt"ta durur); kendi ürünlerimiz kartta etiketle belirtilir.

### K25. Ekran görüntüsü oranları
Masaüstü ekran görüntüleri 16:10 çerçeveye kırpılmadan, üst/alt kenar rengiyle uzatılarak getirilir (içerik kesilmez); mobiller 390:844'e alttan uzatılır ya da kırpılır (`scripts/assets-sync.mjs`).

### K26. Güvenlik sertleştirmesi (21.12.2026)
- Form: telefon 7–15 hane (E.164), en çok 20 karakter, + yalnız başta; istemci izinsiz karakteri yazdırmaz. Tüm metin alanlarında görünmez ve yön değiştiren Unicode karakterler (bidi override, sıfır genişlik, kontrol) temizlenir; ad en az bir harf içerir.
- Turnstile: gerçek anahtarda yanıttaki `hostname` (`aayazilim.com`, `www.aayazilim.com`) ve `action` (`iletisim`) kontrol edilir; siteverify 5 sn, Resend 10 sn zaman aşımı.
- Hız sınırı Turnstile'dan önce (başarısız denemeler de sayılır); ayrıca site geneli günlük 80 başvuru sınırı (D1 ve Resend kotası toplu doldurulamaz). Sayaç anahtarları önekli (`ip:`, `gun:`).
- Gövde, Content-Length olmasa da 16 KB'ta okunmayı keser.
- API yanıtlarında nosniff, no-store, `default-src 'none'` CSP, CORP, HSTS. Statik sayfalarda HSTS (`max-age=31536000; includeSubDomains`).
- `/.well-known/security.txt` (RFC 9116), son geçerlilik 21.12.2027: yıllık yenilenmeli.
- Cloudflare alan adı ayarları: Always Use HTTPS açık, en düşük TLS 1.2.

### K27. Meta reklam yönetimi hizmeti (21.12.2026)
Sekizinci hizmet olarak eklendi (`meta-reklam-yonetimi`, sıra 3, e-ticaretin arkasında). fabrikadann'ın Meta (Facebook ve Instagram) reklamlarını A&A Yazılım yönetiyor; proje sayfasına bu iş ve hizmet bağlantısı işlendi. Metinde sonuç rakamı ya da garanti yok; SSS'de garanti verilmediği açıkça yazıyor. Ana sayfa bandı, altbilgi tanıtımı, hakkımızda girişi ve hizmetler sayfası açıklaması beş dilde güncellendi.

### K28. SEO hizmeti "SEO ve GEO" olarak genişletildi (21.12.2026)
"SEO ve Google İşletme Profili" hizmeti, yapay zekâ aramaları için GEO'yu (generative engine optimization) kapsayacak şekilde "SEO ve GEO" oldu; Google İşletme Profili kapsamda kaldı. Ayrı bir GEO hizmeti açılmadı, çünkü SEO iki yerde görünürdü. Adresler değişti (`seo-ve-geo`, `seo-and-geo`, `seo-und-geo`, `seo-et-geo`, `seo-y-geo`); eski beş adres `public/_redirects` ile 301 yönlenir. Metin Google'ın yapay zekâ özellikleri rehberine dayanır (özel bir işaretleme ya da dosya gerekmez; yapılandırılmış veri sayfadaki görünür bilgiyle örtüşmeli). Ne sıralama ne de yapay zekâ önerisi garanti edilir. Kendi sitemiz yapay zekâ tarayıcılarına açık (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot 200 alıyor).

### K29. SEO/GEO teknik temeli (21.12.2026)
- Google Search Console: `aayazilim.com` alan adı mülkü, Cloudflare DNS'te TXT kaydıyla doğrulandı (kaydı silmeyin); site haritası (`/sitemap-index.xml`) gönderildi.
- Yapılandırılmış veri yalnız sayfada görünen bilgilerden: kurumda tanıtım cümlesi, kurucular, hizmet kataloğu, "AA Yazılım" alternatif adı; hizmet sayfalarında kapsam ve sık sorulan sorular (FAQPage); proje sayfalarında CreativeWork; hakkımızda AboutPage.
- `/llms.txt` içerikten build'de üretilir (Google gerektirmez; bazı yapay zekâ araçları okur).
- IndexNow: anahtar `public/a455c2b22e0c022c340f510006a9cf94.txt` (gizli değil). Yayından sonra `npm run seo:indexnow` (ya da yalnız değişen adreslerle `node scripts/indexnow.mjs yol/`) Bing, Yandex vb.'ye bildirir.
- Site haritasına `lastmod` eklenmedi: her build'de tüm sayfalara aynı tarih yazmak yanlış olur, Google bu durumda tarihi yok sayar.
- Bekleyen (kullanıcı kararı): Google Analytics (yeni hesap = hizmet şartları), Bing Webmaster Tools (hesap), Google İşletme Profili (hesap + doğrulama), Cloudflare Crawler Hints (ek şartlar).

### K30. Yazılım Rehberi (21.12.2026)
- `/rehber/`: işletmelerin yazılımla ilgili sorularını cevaplayan yazılar; yalnız Türkçe (hedef kitle ve yapay zekâ özetleri Türkçe aramalarda). Türkçe menüde ve altbilgide "Rehber"; diğer dillerde görünmez. Rehber sayfalarında hreflang yalnız `tr` (Temel: `yalnizTr`); dil menüsü diğer dillerde o dilin ana sayfasına gider.
- Yazı kuralı: başlıktaki soru, sayfanın başındaki "Kısa cevap" kutusunda (frontmatter `ozet`) doğrudan cevaplanır; bölümler soru başlıklarıyla ilerler; uydurma rakam yok; yasal konular yalnız kesin yükümlülüklerle ve "danışmanlık değildir" notuyla.
- Yapılandırılmış veri: Article (yazar ve yayıncı A&A Yazılım) + sayfada görünen SSS için FAQPage. Hizmet sayfalarında (TR) "Rehberden ilgili yazılar"; `llms.txt`'de Rehber bölümü.
- Tablolar dar ekranda yatay kayan, klavyeyle odaklanabilen bir alana sarılır (RehberYazi.astro betiği; Astro 7'nin Markdown işleyicisi rehype eklentisi için ek paket istediğinden betikle).
- Yeni yazı: `src/content/rehber/<adres>.md`; yayından sonra `node scripts/indexnow.mjs rehber/<adres>/` (başında / olmadan; Git Bash / ile başlayanı Windows yoluna çevirir) ve Search Console'da "dizine eklenmesini iste".

### K31. Google Analytics, Bing ve Google İşletme Profili (21.12.2026)
- Google Analytics: "A&A Yazılım" hesabı, "aayazilim.com" mülkü, ölçüm kimliği `G-70W39HYR4R` (Türkiye saati, TRY). İsteğe bağlı veri paylaşımları kapalı; Veri İşleme Şartları kabul edildi; veri saklama varsayılan 2 ay.
- Sitede yalnız çerez şeridinde "Kabul et" ile ve yalnız aayazilim.com / www'da yüklenir (yerel testler istatistiğe karışmaz). Consent Mode: analytics granted, reklam sinyalleri denied; Google Signals ve reklam kişiselleştirme kapalı. "Sadece zorunlu olanlar"a geçince `_ga` çerezleri silinir. CSP'ye yalnız Google'ın GA4 için belgelediği alanlar eklendi. Kullanılmayan Cloudflare Web Analytics kodu ve metinleri kaldırıldı.
- Çerez, gizlilik ve KVKK metinleri 5 dilde güncellendi: Google Analytics çerezleri (`_ga`, `_ga_70W39HYR4R`, 2 yıl), hukuki sebep açık rıza (KVKK m.5/1), aktarılan taraf Google Ireland Limited ve Google LLC. Hukukçu kontrolü bekliyor (özellikle yurt dışına aktarım).
- Bing Webmaster Tools: site elle eklendi, DNS CNAME ile doğrulandı (Cloudflare'deki `d5008fe6…` CNAME kaydını silmeyin), site haritası gönderildi.
- Google İşletme Profili: "A&A Yazılım", kategori Yazılım şirketi, hizmet bölgesi İstanbul, adres gösterilmez; doğrulama kullanıcıda (posta adresi + Google'ın seçtiği yöntem).
