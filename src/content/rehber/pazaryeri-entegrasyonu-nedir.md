---
baslik: "Pazaryeri entegrasyonu nedir? Trendyol, Hepsiburada ve N11'i tek panelden yönetmek"
aciklama: "Pazaryeri entegrasyonu; ürün, stok, fiyat ve siparişlerin Trendyol, Hepsiburada, N11 ve kendi sitenizle otomatik eşitlenmesidir. Nasıl çalıştığını anlattık."
ozet: "Pazaryeri entegrasyonu, ürünlerinizi, stok ve fiyat bilgilerinizi ve siparişlerinizi Trendyol, Hepsiburada, N11 gibi pazaryerleri ile kendi e-ticaret sitenizi tek bir panelde birbirine bağlamaktır. Bir üründe stok ya da fiyat değiştiğinde bu bilgi bütün kanallara otomatik gider; pazaryerlerinden gelen siparişler de tek ekranda toplanır. Böylece aynı bilgiyi her panele ayrı ayrı girmek ve stokta olmayan ürüne sipariş almak gibi sorunlar ortadan kalkar."
yayin: 2026-12-21
hizmetler: [e-ticaret-cozumleri, ozel-yazilim-gelistirme]
sss:
  - soru: "Pazaryeri entegrasyonu için kendi e-ticaret sitem olması şart mı?"
    cevap: "Hayır. Entegrasyon yalnız pazaryerleri arasında da kurulabilir. Kendi siteniz varsa ürün ve stok bilgisinin ana kaynağı genellikle o olur, pazaryerleri bu kaynaktan beslenir."
  - soru: "Pazaryerindeki fiyatım sitemdekinden farklı olabilir mi?"
    cevap: "Evet. Komisyon ve kargo farklarını karşılamak için kanal bazında fiyat kuralı tanımlanabilir. Örneğin bir pazaryerindeki fiyat, sitedeki fiyatın belirlediğiniz oranda fazlası olarak otomatik hesaplanabilir."
  - soru: "Stok tek yerden mi yönetilir?"
    cevap: "Genellikle evet. Stok tek merkezde tutulur ve hangi kanaldan satış olursa olsun aynı stoktan düşer. Böylece son ürün iki kanalda birden satılmaz."
---

## Pazaryeri entegrasyonu nasıl çalışır?

Büyük pazaryerleri, satıcıların kendi yazılımlarını bağlayabilmesi için **API** (uygulama programlama arayüzü) sunar. Entegrasyon yazılımı bu arayüzler üzerinden pazaryeriyle düzenli olarak bilgi alışverişi yapar:

1. Ürünü bir kez, tek panelde tanımlarsınız: ad, açıklama, görseller, varyantlar, barkod ve stok kodu.
2. Yazılım ürünü seçtiğiniz pazaryerlerine gönderir ve her pazaryerinin kategori ve özellik yapısına eşler.
3. Stok ya da fiyat değiştiğinde güncelleme bütün kanallara otomatik gider.
4. Pazaryerlerinden gelen siparişler panele çekilir; sipariş durumu ve kargo bilgisi pazaryerine geri bildirilir.

Bilginin iki yöne de akmasına **çift yönlü eşitleme** denir. Satış hangi kanalda olursa olsun stok bir kez düşer ve her yerde aynı görünür.

## Entegrasyon neleri eşitler?

- **Ürün bilgileri:** ad, açıklama, görseller, varyantlar (renk, beden, numara), kategori ve özellikler
- **Stok:** her satışta bütün kanallarda güncellenen tek stok
- **Fiyat:** kanal bazında farklı fiyat kuralları dahil
- **Siparişler:** pazaryeri siparişlerinin panelde toplanması
- **Sipariş durumu ve kargo:** hazırlandı, kargoya verildi gibi bilgilerin pazaryerine iletilmesi

## Hangi işletmeler için gerekli?

Tek bir pazaryerinde az sayıda ürün satıyorsanız pazaryerinin kendi paneli çoğu zaman yeterlidir. Entegrasyon şu durumlarda fark yaratır:

- Hem kendi sitenizden hem bir ya da birden fazla pazaryerinden satış yapıyorsanız
- Ürün ve varyant sayınız elle güncellemeyi zorlaştıracak kadar çoksa
- Aynı depodan, aynı stokla birden çok kanala satıyorsanız
- Fiyatları sık değişiyorsa ya da kampanya dönemlerinde hızlı güncellemeniz gerekiyorsa

## Hazır entegratör mü, kendi panelinize özel entegrasyon mu?

| | Hazır entegrasyon yazılımı | Kendi panelinize özel entegrasyon |
| --- | --- | --- |
| Başlangıç | Hızlı; abonelikle kullanılır | Kapsam çıkarılıp geliştirilir |
| İş akışına uyum | Yazılımın sunduğu akışa siz uyarsınız | Akış sizin işinize göre kurulur |
| Diğer sistemlerle bağlantı | Yazılımın desteklediği kadar | Muhasebe, kargo, WhatsApp gibi sistemlere ihtiyaca göre bağlanabilir |
| Veri | Hizmet sağlayıcının platformunda | Sizin sisteminizde |

Hazır bir entegrasyon işinizi görüyorsa onunla başlamak mantıklıdır. Kendi sitenizi, panelinizi ve pazaryerlerini tek bir sistemde, kendi iş akışınıza göre yönetmek istiyorsanız özel entegrasyon daha uygundur.

## Entegrasyondan önce hazırlanması gerekenler

1. **Düzenli ürün verisi:** Her ürün ve varyant için tekil bir stok kodu (SKU) ve barkod. Entegrasyonun sorunsuz çalışmasının temeli budur.
2. **Kategori eşleştirmesi:** Kendi kategorilerinizin her pazaryerindeki karşılığı.
3. **Fiyat kuralları:** Komisyon ve kargo farkları için kanal bazında fiyatlandırma.
4. **Satıcı hesapları ve API erişimi:** Her pazaryerinin satıcı panelinden alınan entegrasyon bilgileri.
5. **Sipariş süreci:** Siparişi kim hazırlıyor, kargo nasıl veriliyor, iade nasıl işleniyor?

## Örnek: fabrikadann

A&A Yazılım olarak [fabrikadann](/projeler/fabrikadann/) markası için kurduğumuz e-ticaret platformu, pazaryeri ve mağaza entegrasyonlarıyla ürün, stok, fiyat ve sipariş verisini çift yönlü ve otomatik eşitliyor. Bütün kanalların siparişleri tek panelde toplanıyor. Bu yapıyı kendi işinize göre kurmak isterseniz [e-ticaret çözümleri](/hizmetler/e-ticaret-cozumleri/) sayfamıza bakabilirsiniz.
