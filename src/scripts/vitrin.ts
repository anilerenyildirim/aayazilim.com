/**
 * Açılış vitrini: projeler arasında sırayla geçer.
 * Süre, etkin düğmedeki ilerleme çizgisinin CSS animasyonuyla ölçülür (animationend -> sonraki).
 * Fare üstündeyken veya içeride odak varken durur; durdur düğmesi kalıcı olarak durdurur (WCAG 2.2.2).
 * "Hareketi azalt" açıksa kendiliğinden dönmez, düğmelerle geçilir.
 */
export function vitriniBaglat(): void {
  const vitrin = document.querySelector<HTMLElement>('[data-vitrin]');
  if (!vitrin) return;
  const slaytlar = [...vitrin.querySelectorAll<HTMLElement>('[data-slayt]')];
  const yazilar = [...vitrin.querySelectorAll<HTMLElement>('[data-yazi]')];
  const secler = [...vitrin.querySelectorAll<HTMLButtonElement>('[data-sec]')];
  const durdur = vitrin.querySelector<HTMLButtonElement>('[data-durdur]');
  if (slaytlar.length < 2 || !durdur) {
    vitrin.querySelector<HTMLElement>('.vitrin-kontrol')?.setAttribute('hidden', '');
    return;
  }

  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let aktif = 0;
  let kalici = azHareket; // kullanıcı durdurduysa ya da az hareket istiyorsa
  let gecici = false; // fare/odak içerideyken

  const durumuYaz = () => {
    const durdu = kalici || gecici;
    vitrin.toggleAttribute('data-durdu', durdu);
    vitrin.toggleAttribute('data-oto', !azHareket);
    const etiket = kalici ? durdur.dataset.oynatMetni : durdur.dataset.durdurMetni;
    const sr = durdur.querySelector('.sr-only');
    if (sr && etiket) sr.textContent = etiket;
  };

  const goster = (i: number) => {
    aktif = (i + slaytlar.length) % slaytlar.length;
    slaytlar.forEach((s, k) => {
      s.toggleAttribute('data-aktif', k === aktif);
      s.inert = k !== aktif;
    });
    yazilar.forEach((y, k) => y.toggleAttribute('data-aktif', k === aktif));
    secler.forEach((b, k) => {
      if (k === aktif) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  };

  for (const b of secler) {
    b.addEventListener('click', () => goster(Number(b.dataset.sec)));
    b.querySelector('.ilerleme')?.addEventListener('animationend', () => {
      if (b.getAttribute('aria-current') === 'true' && !(kalici || gecici)) goster(aktif + 1);
    });
  }

  durdur.addEventListener('click', () => {
    kalici = !kalici;
    durumuYaz();
  });

  const geciciDurdur = (evet: boolean) => {
    gecici = evet;
    durumuYaz();
  };
  vitrin.addEventListener('pointerenter', () => geciciDurdur(true));
  vitrin.addEventListener('pointerleave', () => geciciDurdur(false));
  vitrin.addEventListener('focusin', () => geciciDurdur(true));
  vitrin.addEventListener('focusout', (e) => {
    if (!vitrin.contains(e.relatedTarget as Node | null)) geciciDurdur(false);
  });
  // Sekme görünmüyorken dönmesin.
  document.addEventListener('visibilitychange', () => geciciDurdur(document.hidden));

  durumuYaz();
}
