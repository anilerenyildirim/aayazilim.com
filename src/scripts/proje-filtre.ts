/** Proje listesini kategoriye göre süzer. Seçim adres çubuğunda (?kategori=) tutulur. */
export function filtreyiBaglat(): void {
  const kutu = document.querySelector<HTMLElement>('.filtre');
  if (!kutu) return;
  const dugmeler = [...kutu.querySelectorAll<HTMLButtonElement>('.filtre-dugme')];
  const kartlar = [...document.querySelectorAll<HTMLElement>('.proje-kart')];
  const sonuc = kutu.querySelector<HTMLElement>('.filtre-sonuc');
  const sablon = kutu.dataset.sonucSablonu ?? '{sayi}';

  const uygula = (kategori: string, duyur: boolean) => {
    let sayi = 0;
    for (const d of dugmeler) d.setAttribute('aria-pressed', String(d.dataset.kategori === kategori));
    for (const k of kartlar) {
      const gorunur = !kategori || (k.dataset.kategoriler ?? '').split(' ').includes(kategori);
      k.hidden = !gorunur;
      if (gorunur) sayi++;
    }
    if (sonuc && duyur) sonuc.textContent = sablon.replace('{sayi}', String(sayi));
  };

  const gecerli = new Set(dugmeler.map((d) => d.dataset.kategori ?? ''));
  const ilk = new URLSearchParams(location.search).get('kategori') ?? '';
  uygula(gecerli.has(ilk) ? ilk : '', false);

  for (const d of dugmeler) {
    d.addEventListener('click', () => {
      const kategori = d.dataset.kategori ?? '';
      uygula(kategori, true);
      const url = new URL(location.href);
      if (kategori) url.searchParams.set('kategori', kategori);
      else url.searchParams.delete('kategori');
      history.replaceState(null, '', url);
    });
  }
}
