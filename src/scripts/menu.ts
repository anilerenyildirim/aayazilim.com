/** Mobil menü aç/kapa. Escape ile kapanır, odak düğmeye döner. */
export function menuyuBaglat(): void {
  const dugme = document.querySelector<HTMLButtonElement>('.menu-dugme');
  const menu = document.getElementById('ana-menu');
  if (!dugme || !menu) return;

  const ayarla = (acik: boolean) => {
    dugme.setAttribute('aria-expanded', String(acik));
    menu.toggleAttribute('data-acik', acik);
  };

  dugme.addEventListener('click', () => ayarla(dugme.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dugme.getAttribute('aria-expanded') === 'true') {
      ayarla(false);
      dugme.focus();
    }
  });
}
