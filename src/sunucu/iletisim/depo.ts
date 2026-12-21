/** Form kayıtları ve hız sınırı için depolama arayüzü. Üretimde D1, testte bellek içi. */
export type BildirimDurumu = 'bekliyor' | 'gonderildi' | 'basarisiz';

export type Basvuru = {
  id: string;
  olusturma: string;
  adSoyad: string;
  eposta: string;
  telefon: string;
  firma: string;
  hizmet: string;
  mesaj: string;
  dil: string;
};

export interface Depo {
  /** Anahtarın bu penceredeki sayacını bir artırır, yeni değeri döner. Eski pencereleri temizler. */
  hizSayaci(anahtar: string, pencere: number): Promise<number>;
  kaydet(b: Basvuru): Promise<void>;
  bildirimDurumu(id: string, durum: BildirimDurumu, hataKodu: string | null): Promise<void>;
}

// Pages Functions'taki D1 bağlamasının kullandığımız kısmı.
type D1Benzeri = {
  prepare(sorgu: string): {
    bind(...degerler: unknown[]): {
      run(): Promise<unknown>;
      first<T = Record<string, unknown>>(): Promise<T | null>;
    };
  };
};

export function d1Depo(db: D1Benzeri): Depo {
  return {
    async hizSayaci(anahtar, pencere) {
      // Anahtarlar türüne göre önekli ("ip:…", "gun:…"); pencere birimleri farklı olduğundan
      // eski satırlar yalnız aynı önek içinde temizlenir.
      const onek = anahtar.slice(0, anahtar.indexOf(':') + 1);
      await db
        .prepare("DELETE FROM hiz_siniri WHERE pencere < ? AND substr(anahtar, 1, length(?)) = ?")
        .bind(pencere, onek, onek)
        .run();
      const satir = await db
        .prepare(
          `INSERT INTO hiz_siniri (anahtar, pencere, sayi) VALUES (?, ?, 1)
           ON CONFLICT(anahtar, pencere) DO UPDATE SET sayi = sayi + 1
           RETURNING sayi`,
        )
        .bind(anahtar, pencere)
        .first<{ sayi: number }>();
      return satir?.sayi ?? 1;
    },
    async kaydet(b) {
      await db
        .prepare(
          `INSERT INTO basvurular
             (id, olusturma, ad_soyad, eposta, telefon, firma, hizmet, mesaj, dil, bildirim_durumu)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'bekliyor')`,
        )
        .bind(b.id, b.olusturma, b.adSoyad, b.eposta, b.telefon, b.firma, b.hizmet, b.mesaj, b.dil)
        .run();
    },
    async bildirimDurumu(id, durum, hataKodu) {
      await db
        .prepare('UPDATE basvurular SET bildirim_durumu = ?, bildirim_hatasi = ?, guncelleme = ? WHERE id = ?')
        .bind(durum, hataKodu, new Date().toISOString(), id)
        .run();
    },
  };
}
