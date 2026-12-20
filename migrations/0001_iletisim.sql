-- İletişim formu kayıtları ve hız sınırı.
CREATE TABLE IF NOT EXISTS basvurular (
  id TEXT PRIMARY KEY,
  olusturma TEXT NOT NULL,
  ad_soyad TEXT NOT NULL,
  eposta TEXT NOT NULL,
  telefon TEXT NOT NULL DEFAULT '',
  firma TEXT NOT NULL DEFAULT '',
  hizmet TEXT NOT NULL DEFAULT '',
  mesaj TEXT NOT NULL,
  dil TEXT NOT NULL DEFAULT 'tr',
  bildirim_durumu TEXT NOT NULL DEFAULT 'bekliyor'
    CHECK (bildirim_durumu IN ('bekliyor', 'gonderildi', 'basarisiz')),
  bildirim_hatasi TEXT,
  guncelleme TEXT
);

CREATE INDEX IF NOT EXISTS basvurular_olusturma ON basvurular (olusturma);

CREATE TABLE IF NOT EXISTS hiz_siniri (
  anahtar TEXT NOT NULL,
  pencere INTEGER NOT NULL,
  sayi INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (anahtar, pencere)
);
