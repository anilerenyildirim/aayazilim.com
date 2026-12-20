/**
 * Akan şerit menüsü: imlecin satıra hangi kenardan (üst/alt) girdiğine göre şerit o kenardan açılır,
 * çıktığı kenara doğru kapanır (react-bits "Flowing Menu" davranışı).
 */
export function akisMenuyuBaglat(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const kenar = (el: HTMLElement, y: number) => {
    const r = el.getBoundingClientRect();
    return y - r.top < r.bottom - y ? '-101%' : '101%';
  };

  for (const satir of document.querySelectorAll<HTMLElement>('[data-akis]')) {
    const akis = satir.querySelector<HTMLElement>('.akis');
    if (!akis) continue;
    satir.addEventListener('pointerenter', (e) => {
      // Giriş kenarına anında yerleş, sonra aç.
      akis.style.transition = 'none';
      (akis.firstElementChild as HTMLElement).style.transition = 'none';
      akis.style.setProperty('--akis-bas', kenar(satir, e.clientY));
      void akis.offsetWidth;
      akis.style.transition = '';
      (akis.firstElementChild as HTMLElement).style.transition = '';
      satir.setAttribute('data-akis-acik', '');
    });
    satir.addEventListener('pointerleave', (e) => {
      akis.style.setProperty('--akis-bas', kenar(satir, e.clientY));
      satir.removeAttribute('data-akis-acik');
    });
  }
}
