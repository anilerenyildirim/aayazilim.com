import { ALANLAR, LIMITLER, TUZAK_ALANI, istemciDogrula, type Alan, type FormVerisi } from '../sunucu/iletisim/kurallar';

type Metinler = {
  hatalar: Record<Alan, string>;
  hataOzet: string;
  sunucuHata: string;
  hizSiniri: string;
  dogrulamaHata: string;
  gonder: string;
  gonderiliyor: string;
};

declare global {
  interface Window {
    turnstile?: { reset: (hedef?: string | HTMLElement) => void };
  }
}

/** İletişim formu: istemci kontrolü, JSON gönderim, yükleniyor/başarılı/hata durumları. */
export function formuBaglat(): void {
  const form = document.getElementById('iletisim-formu') as HTMLFormElement | null;
  if (!form) return;
  const metin = JSON.parse(form.dataset.metinler ?? '{}') as Metinler;
  const ozet = document.getElementById('form-ozet') as HTMLElement;
  const ozetMetin = ozet.querySelector('.ozet-metin') as HTMLElement;
  const basarili = document.getElementById('form-basarili') as HTMLElement;
  const dugme = form.querySelector<HTMLButtonElement>('.gonder-dugme')!;

  const alan = (a: Alan) => form.elements.namedItem(a) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  const hataYeri = (a: Alan) => document.getElementById(`${a}-hata`) as HTMLElement;

  const alanHatasi = (a: Alan, var_: boolean) => {
    const g = alan(a);
    const h = hataYeri(a);
    if (var_) {
      g.setAttribute('aria-invalid', 'true');
      h.textContent = metin.hatalar[a];
      h.hidden = false;
    } else {
      g.removeAttribute('aria-invalid');
      h.textContent = '';
      h.hidden = true;
    }
  };

  const ozetGoster = (m: string | null) => {
    if (m) {
      ozetMetin.textContent = m;
      ozet.hidden = false;
      ozet.focus();
    } else {
      ozet.hidden = true;
      ozetMetin.textContent = '';
    }
  };

  const hatalariGoster = (hatalar: Alan[]) => {
    for (const a of ALANLAR) alanHatasi(a, hatalar.includes(a));
    if (hatalar.length) ozetGoster(metin.hataOzet);
  };

  const yukleniyor = (evet: boolean) => {
    dugme.disabled = evet;
    dugme.setAttribute('aria-busy', String(evet));
    dugme.textContent = evet ? metin.gonderiliyor : metin.gonder;
  };

  // Telefon: yalnız rakam, boşluk, parantez, tire ve baştaki +; 15 haneden fazlası yazılmaz.
  const tel = alan('telefon') as HTMLInputElement;
  tel.addEventListener('input', () => {
    let d = tel.value.replace(/[^0-9+()\-\s]/g, '');
    d = d.slice(0, 1) + d.slice(1).replace(/\+/g, '');
    let hane = 0;
    d = [...d].filter((c) => !/\d/.test(c) || ++hane <= LIMITLER.telefon.maxHane).join('');
    if (d !== tel.value) tel.value = d;
  });

  // Düzeltilen alanın hatasını yazarken kaldır.
  for (const a of ALANLAR) {
    alan(a).addEventListener('input', () => {
      if (alan(a).getAttribute('aria-invalid') === 'true') {
        const veri = verileriAl();
        if (!istemciDogrula(veri).includes(a)) alanHatasi(a, false);
      }
    });
  }

  function verileriAl(): FormVerisi {
    const v = (a: Alan) => alan(a).value;
    return { adSoyad: v('adSoyad'), eposta: v('eposta'), telefon: v('telefon'), firma: v('firma'), hizmet: v('hizmet'), mesaj: v('mesaj') };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (dugme.disabled) return;
    ozetGoster(null);

    const veri = verileriAl();
    const hatalar = istemciDogrula(veri);
    hatalariGoster(hatalar);
    if (hatalar.length) return;

    const token = (form.elements.namedItem('cf-turnstile-response') as HTMLInputElement | null)?.value ?? '';
    if (!token) {
      ozetGoster(metin.dogrulamaHata);
      return;
    }

    yukleniyor(true);
    try {
      const yanit = await fetch('/api/iletisim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...veri,
          dil: form.dataset.dil,
          turnstile: token,
          [TUZAK_ALANI]: (form.elements.namedItem(TUZAK_ALANI) as HTMLInputElement).value,
        }),
      });
      const govde = (await yanit.json().catch(() => ({}))) as { ok?: boolean; hata?: string; alanlar?: Alan[] };

      if (yanit.ok && govde.ok) {
        form.hidden = true;
        basarili.hidden = false;
        basarili.focus();
        return;
      }
      if (govde.hata === 'dogrulama' && govde.alanlar?.length) hatalariGoster(govde.alanlar);
      else if (govde.hata === 'hiz') ozetGoster(metin.hizSiniri);
      else if (govde.hata === 'turnstile') ozetGoster(metin.dogrulamaHata);
      else ozetGoster(metin.sunucuHata);
    } catch {
      ozetGoster(metin.sunucuHata);
    } finally {
      yukleniyor(false);
      // Token tek kullanımlık; bir sonraki deneme için yenile. Yazılanlar silinmez.
      window.turnstile?.reset();
    }
  });
}
