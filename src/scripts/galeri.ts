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

  const serit = pist.querySelector<HTMLElement>('.galeri-serit');
  if (!serit) return;

  const sabitMi = () => getComputedStyle(sahne).position === 'sticky';

  // Her kartın duraklama aralığının ortası (animasyon ilerlemesi 0..1), kart sırasıyla.
  let kartOrtalari: number[] = [];
  const stil = document.createElement('style');
  document.head.append(stil);

  /**
   * Durak sabitleme: kartlar sürekli akmaz; her kart sol hizaya gelince bir süre yerinde kalır,
   * sonra yumuşakça bir sonrakine geçer. Kart konumları ölçülüp anahtar kareler px ile üretilir
   * (CSS'teki doğrusal galeri-kay yalnız JS yoksa kullanılır).
   */
  const kur = () => {
    if (!sabitMi()) {
      serit.style.animationName = '';
      kartOrtalari = [];
      return;
    }
    const sol = parseFloat(getComputedStyle(serit).paddingLeft) || 0;
    const azami = Math.max(0, serit.offsetWidth - innerWidth);
    const duraklar: number[] = [];
    const kartDuragi = kartlar.map((k) => {
      const t = Math.min(Math.max(0, k.offsetLeft - serit.offsetLeft - sol), azami);
      if (!duraklar.length || t - duraklar[duraklar.length - 1] > 1) duraklar.push(t);
      return duraklar.length - 1;
    });
    if (duraklar.length < 2) {
      serit.style.animationName = '';
      return;
    }
    const BEKLE = 1.4; // duraklama, geçişe göre ağırlık
    const n = duraklar.length;
    const birim = 100 / (n * BEKLE + (n - 1));
    const kareler: string[] = [];
    const durakOrtalari: number[] = [];
    duraklar.forEach((t, i) => {
      const bas = i * (BEKLE + 1) * birim;
      const son = bas + BEKLE * birim;
      const deger = `transform: translateX(${-t.toFixed(1)}px)`;
      kareler.push(`${bas.toFixed(3)}% { ${deger}; animation-timing-function: linear; }`);
      kareler.push(`${son.toFixed(3)}% { ${deger}; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }`);
      durakOrtalari.push((bas + son) / 200);
    });
    stil.textContent = `@keyframes galeri-sabit { ${kareler.join(' ')} }`;
    serit.style.animationName = 'galeri-sabit';
    kartOrtalari = kartDuragi.map((d) => durakOrtalari[d]);
  };

  kur();
  let bekleyen: number | undefined;
  addEventListener('resize', () => {
    clearTimeout(bekleyen);
    bekleyen = window.setTimeout(kur, 150);
  });
  document.fonts?.ready.then(kur);

  pist.addEventListener('focusin', (e) => {
    if (!sabitMi()) return;
    const kart = (e.target as HTMLElement).closest<HTMLElement>('.galeri-kart');
    if (!kart) return;
    const i = kartlar.indexOf(kart);
    const ust = pist.getBoundingClientRect().top + scrollY;
    const yol = pist.offsetHeight - innerHeight;
    // animation-range: contain 6% → contain 94%
    const ilerleme = kartOrtalari[i] ?? i / (kartlar.length - 1);
    const hedef = ust + yol * (0.06 + 0.88 * ilerleme);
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
