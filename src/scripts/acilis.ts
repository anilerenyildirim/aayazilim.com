/**
 * Açılış ekranı: tıklama, tuş, tekerlek ya da dokunuşla hemen geçilir.
 * Animasyon bitince html[data-acilis] kaldırılır (ana sayfa giriş animasyonları buna göre gecikir).
 * Gösterme kararı Temel.astro'daki satır içi script'tedir; JavaScript yoksa ekran hiç gösterilmez.
 */
export function acilisiBaglat(): void {
  const kok = document.documentElement;
  const ekran = document.querySelector<HTMLElement>('[data-acilis-ekrani]');
  if (!ekran || !kok.hasAttribute('data-acilis')) return;

  const bitir = () => {
    kok.removeAttribute('data-acilis');
    kok.removeAttribute('data-acilis-atla');
    for (const o of olaylar) removeEventListener(o, atla, true);
  };

  const atla = () => {
    if (kok.hasAttribute('data-acilis-atla')) return;
    kok.setAttribute('data-acilis-atla', '');
  };

  const olaylar = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  for (const o of olaylar) addEventListener(o, atla, { capture: true, passive: true });

  ekran.addEventListener('animationend', (e) => {
    if (e.target === ekran && e.animationName.includes('acilis-perde')) bitir();
  });
}
