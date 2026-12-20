/**
 * Sabitlenmiş yatay galeride klavye erişimi: bir karta Tab ile gelinince,
 * o kart ekrana gelecek şekilde sayfa dikeyde kaydırılır (kartlar transform ile kaydığı için
 * tarayıcı kendisi kaydıramaz).
 */
export function galeriyiBaglat(): void {
  const pist = document.querySelector<HTMLElement>('[data-galeri]');
  if (!pist) return;
  const sahne = pist.querySelector<HTMLElement>('.galeri-sahne');
  const kartlar = [...pist.querySelectorAll<HTMLElement>('.galeri-kart')];
  if (!sahne || kartlar.length < 2) return;

  const sabitMi = () => getComputedStyle(sahne).position === 'sticky';

  pist.addEventListener('focusin', (e) => {
    if (!sabitMi()) return;
    const kart = (e.target as HTMLElement).closest<HTMLElement>('.galeri-kart');
    if (!kart) return;
    const i = kartlar.indexOf(kart);
    const ust = pist.getBoundingClientRect().top + scrollY;
    const yol = pist.offsetHeight - innerHeight;
    const hedef = ust + (yol * i) / (kartlar.length - 1);
    if (window.aaLenis) window.aaLenis.scrollTo(hedef, { immediate: true });
    else scrollTo({ top: hedef });
  });
}

/**
 * Kart slayt gösterisi: her proje kartında masaüstü ve mobil ekranlar 4 saniyede bir değişir.
 * Yalnızca ekrandaki kartlar döner; "hareketi azalt"ta kendiliğinden dönmez. Fare üstündeyken durur.
 */
export function kartSlaytlariniBaglat(sure = 4000): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const kart of document.querySelectorAll<HTMLElement>('[data-kart-slayt]')) {
    const katmanlar = [...kart.querySelectorAll<HTMLElement>('.kart-slaytlar')].map((k) => [
      ...k.querySelectorAll<HTMLElement>(':scope > .kart-slayt'),
    ]);
    const noktalar = [...kart.querySelectorAll<HTMLElement>('.kart-noktalar > span')];
    if (!katmanlar.some((k) => k.length > 1)) continue;
    let adim = 0;
    let zamanlayici: number | undefined;
    let ustunde = false;
    const ilerle = () => {
      if (ustunde || document.hidden) return;
      adim++;
      for (const slaytlar of katmanlar) {
        const i = adim % slaytlar.length;
        slaytlar.forEach((s, k) => s.toggleAttribute('data-aktif', k === i));
      }
      const ni = adim % (noktalar.length || 1);
      noktalar.forEach((n, k) => n.toggleAttribute('data-aktif', k === ni));
    };
    new IntersectionObserver(
      ([g]) => {
        if (g.isIntersecting && zamanlayici === undefined) zamanlayici = window.setInterval(ilerle, sure);
        else if (!g.isIntersecting && zamanlayici !== undefined) {
          clearInterval(zamanlayici);
          zamanlayici = undefined;
        }
      },
      { threshold: 0.35 },
    ).observe(kart);
    kart.addEventListener('pointerenter', () => (ustunde = true));
    kart.addEventListener('pointerleave', () => (ustunde = false));
  }
}
