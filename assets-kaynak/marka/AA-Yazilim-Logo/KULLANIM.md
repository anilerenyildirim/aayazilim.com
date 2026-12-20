# A&A Yazılım logo kullanım kılavuzu

## Logo
- **İşaret:** Büyük bir A'nın içinde, üç kod satırının üst üste dizilmesiyle oluşan küçük bir A.
- **Yazı:** "A&A Yazılım", Red Hat Display Bold. Yazı fonttan bağımsızdır, çizgiye (path) çevrildi.
- **Yatay logo:** Varsayılan sürüm. Site menüsü, antet, imza ve sunumlarda kullanılır.
- **Dikey logo:** Kare ve dar alanlar için. Tabela, cam kapı ve tişört.
- **İşaret:** Uygulama ikonu, profil resmi ve kaşe köşesinde tek başına kullanılır.
- **Küçük işaret (iki satırlı):** Yalnızca 24 px ve altı için. Favicon ve küçük ikonlarda kullanılır, üç satır o boyda birbirine karışır.

## Renkler
| Ad | Değer | Kullanım |
|---|---|---|
| Lacivert | `#020035` | Logonun asıl rengi, metin, koyu zemin |
| Beyaz | `#FFFFFF` | Koyu zemin üzerindeki logo |
| Siyah | `#000000` | Tek renk baskı, kaşe, fotokopi |

Logoda geçiş, gölge veya efekt kullanılmaz. Siyah zeminde logo **beyaz** olur, lacivert siyahta kaybolur.

## Kurallar
- **Koruma alanı:** Logonun çevresinde işaret yüksekliğinin %40'ı kadar boşluk bırakılır.
- **En küçük boy:** Yatay logo en az 120 px genişlikte (basılıda 30 mm), işaret en az 16 px.
- Logo esnetilmez, döndürülmez, renkleri değiştirilmez, işaret ile yazı arasındaki oran bozulmaz.

## Dosyalar
| Klasör | İçerik | Nerede kullanılır |
|---|---|---|
| `svg/` | Tüm sürümler, 3 renk | Web sitesi, yazılım, ana kaynak |
| `png/` | Şeffaf zeminli | Word, sunum, sosyal medya |
| `pdf/`, `eps/` | Vektör, lacivert ve siyah | Matbaa, tabelacı, kaşeci |
| `favicon/` | favicon.svg (karanlık modda beyaza döner), favicon.ico, Apple ve Android ikonları, site.webmanifest | Web sitesi kökü |
| `sosyal/` | Profil resmi 1080 px, OG görseli 1200×630, LinkedIn 1584×396, YouTube/X 1500×500 | Sosyal medya, link önizlemesi |
| `fontlar/` | Red Hat Display 400, 500, 700 (woff2, latin + latin-ext), OFL lisansı | Web sitesi |

## Font
- **Red Hat Display.** Başlıklarda 700, ara başlıklarda 500, metinde 400 kullanılır.
- **Lisans:** SIL Open Font License, ticari kullanım serbest.
- **Uyarı:** Fontta **₺ işareti yok.** Fiyatlarda "25.000 TL" yazımı kullanılır ya da ₺ için yedek font tanımlanır.
