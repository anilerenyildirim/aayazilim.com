/** Açılış başlığındaki değişen satır: 2,6 sn'de bir sonraki seçenek. Sekme görünmezken ve ekran dışındayken durur. */
export function donenBasligiBaglat(sure = 2600): void {
  const kutu = document.querySelector<HTMLElement>('[data-donen]');
  if (!kutu || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const kelimeler = [...kutu.querySelectorAll<HTMLElement>('.donen-kelime')];
  if (kelimeler.length < 2) return;
  let aktif = 0;
  let gorunur = true;
  new IntersectionObserver(([g]) => (gorunur = g.isIntersecting)).observe(kutu);

  const ilerle = () => {
    // Açılış ekranı varken bekle
    if (!gorunur || document.hidden || document.documentElement.hasAttribute('data-acilis')) return;
    const onceki = kelimeler[aktif];
    aktif = (aktif + 1) % kelimeler.length;
    const yeni = kelimeler[aktif];
    for (const k of kelimeler) k.removeAttribute('data-cikan');
    onceki.removeAttribute('data-aktif');
    onceki.setAttribute('data-cikan', '');
    yeni.setAttribute('data-aktif', '');
  };
  window.setInterval(ilerle, sure);
}
