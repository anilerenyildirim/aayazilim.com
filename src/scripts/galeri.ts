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
