/** Proje ekranları için tam ekran görüntüleyici (<dialog>). */
export function isikKutusunuBaglat(): void {
  const kutu = document.querySelector<HTMLDialogElement>('[data-isik-kutusu]');
  if (!kutu) return;
  const ogeler = [...document.querySelectorAll<HTMLAnchorElement>('[data-galeri-oge]')].sort(
    (a, b) => Number(a.dataset.galeriOge) - Number(b.dataset.galeriOge),
  );
  if (!ogeler.length) return;
  const img = kutu.querySelector<HTMLImageElement>('.isik-gorsel')!;
  const alt = kutu.querySelector<HTMLElement>('.isik-alt')!;
  const sayac = kutu.querySelector<HTMLElement>('.isik-sayac')!;
  const sablon = kutu.dataset.sayac ?? '{n} / {toplam}';
  const tekli = ogeler.length < 2;
  kutu.querySelector<HTMLElement>('[data-onceki]')!.hidden = tekli;
  kutu.querySelector<HTMLElement>('[data-sonraki]')!.hidden = tekli;
  let aktif = 0;
  let acan: HTMLElement | null = null;

  const goster = (i: number, yon = 1) => {
    aktif = (i + ogeler.length) % ogeler.length;
    const o = ogeler[aktif];
    img.src = o.dataset.tam ?? o.href;
    img.alt = o.dataset.alt ?? '';
    alt.textContent = o.dataset.alt ?? '';
    sayac.textContent = sablon.replace('{n}', String(aktif + 1)).replace('{toplam}', String(ogeler.length));
    img.style.setProperty('--yon', String(yon));
    img.removeAttribute('data-gecis');
    void img.offsetWidth;
    img.setAttribute('data-gecis', '');
  };

  for (const o of ogeler) {
    o.addEventListener('click', (e) => {
      e.preventDefault();
      acan = o;
      goster(ogeler.indexOf(o));
      window.aaLenis?.stop();
      kutu.showModal();
    });
  }
  kutu.addEventListener('close', () => {
    window.aaLenis?.start();
    acan?.focus();
  });
  kutu.querySelector('[data-kapat]')!.addEventListener('click', () => kutu.close());
  kutu.querySelector('[data-onceki]')!.addEventListener('click', () => goster(aktif - 1, -1));
  kutu.querySelector('[data-sonraki]')!.addEventListener('click', () => goster(aktif + 1, 1));
  kutu.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goster(aktif + 1, 1);
    else if (e.key === 'ArrowLeft') goster(aktif - 1, -1);
  });
  // Görselin dışına (koyu alana) tıklayınca kapanır.
  kutu.addEventListener('click', (e) => {
    if (e.target === kutu || (e.target as HTMLElement).classList.contains('isik-sahne')) kutu.close();
  });
  // Parmakla kaydırma
  let baslangic: number | null = null;
  kutu.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') baslangic = e.clientX;
  });
  kutu.addEventListener('pointerup', (e) => {
    if (baslangic === null) return;
    const fark = e.clientX - baslangic;
    baslangic = null;
    if (Math.abs(fark) > 50) goster(aktif + (fark < 0 ? 1 : -1), fark < 0 ? 1 : -1);
  });
}
