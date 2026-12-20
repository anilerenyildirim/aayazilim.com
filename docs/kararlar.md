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

### K12. İletişim e-postası
Footer ve iletişim sayfasındaki e-posta adresi `satis@aayazilim.com` (dokümanda bildirimlerin gittiği adres). Farklı bir genel adres istenirse `src/content/firma/firma.yaml`'dan değiştirilir.

### K13. EN slug'ları
`/en/services/`, `/en/projects/`, `/en/about/`, `/en/contact/`, `/en/privacy-notice/` (KVKK aydınlatma metni), `/en/privacy-policy/`. Proje slug'ları özel ad olduğu için iki dilde aynı.
