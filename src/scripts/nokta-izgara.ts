/**
 * İmlece tepki veren nokta ızgarası. Yalnızca hareket varken çizer (boştayken kare çizmez).
 * Renkler CSS'ten okunur (--cizgi ve --marka), tema değişince yeniden okunur.
 */
type Nokta = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; s: number };

export function noktaIzgarasiniBaglat(): void {
  const tuval = document.querySelector<HTMLCanvasElement>('[data-nokta-izgara]');
  const ctx = tuval?.getContext('2d');
  if (!tuval || !ctx) return;
  const etkilesimli =
    matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Dokunmatikte ve hareket azaltılmışken canvas hiç kurulmaz: CSS deseni (NoktaIzgara.astro) yeterli.
  if (!etkilesimli) return;
  tuval.setAttribute('data-aktif', '');

  const ARALIK = 30;
  const YARICAP = 1.4;
  const ETKI = 150;
  let noktalar: Nokta[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let fareX = -9999;
  let fareY = -9999;
  let calisiyor = false;
  let renkSoluk = '#dadde6';
  let renkVurgu = '#020035';

  const renkleriOku = () => {
    const cs = getComputedStyle(document.documentElement);
    renkSoluk = cs.getPropertyValue('--cizgi').trim() || renkSoluk;
    renkVurgu = cs.getPropertyValue('--marka').trim() || renkVurgu;
  };

  const kur = () => {
    const r = tuval.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    tuval.width = Math.round(w * dpr);
    tuval.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    noktalar = [];
    const ofsetX = (w % ARALIK) / 2;
    const ofsetY = (h % ARALIK) / 2;
    for (let y = ofsetY; y <= h; y += ARALIK)
      for (let x = ofsetX; x <= w; x += ARALIK) noktalar.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, s: 1 });
    ciz();
  };

  // Durağan noktalar tek yolda, tek çizim çağrısında; yalnızca imlece yakın olanlar ayrı çizilir.
  const ciz = () => {
    ctx.clearRect(0, 0, w, h);
    const soluk = new Path2D();
    const yakinlar: Nokta[] = [];
    for (const n of noktalar) {
      if (n.s - 1 > 0.15) {
        yakinlar.push(n);
        continue;
      }
      const x = n.x + n.dx;
      const y = n.y + n.dy;
      soluk.moveTo(x + YARICAP * n.s, y);
      soluk.arc(x, y, YARICAP * n.s, 0, Math.PI * 2);
    }
    ctx.fillStyle = renkSoluk;
    ctx.fill(soluk);
    ctx.fillStyle = renkVurgu;
    for (const n of yakinlar) {
      ctx.globalAlpha = Math.min(0.25 + (n.s - 1) * 0.5, 0.9);
      ctx.beginPath();
      ctx.arc(n.x + n.dx, n.y + n.dy, YARICAP * n.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  // Yay fiziği: imleç noktaları iter, bırakınca yerine döner.
  const adim = () => {
    let hareket = false;
    for (const n of noktalar) {
      const px = n.x + n.dx - fareX;
      const py = n.y + n.dy - fareY;
      const uzaklik = Math.hypot(px, py);
      let hedefS = 1;
      if (uzaklik < ETKI) {
        const g = (1 - uzaklik / ETKI) ** 2;
        n.vx += (px / (uzaklik || 1)) * g * 1.6;
        n.vy += (py / (uzaklik || 1)) * g * 1.6;
        hedefS = 1 + g * 1.6;
      }
      n.vx += -n.dx * 0.06;
      n.vy += -n.dy * 0.06;
      n.vx *= 0.82;
      n.vy *= 0.82;
      n.dx += n.vx;
      n.dy += n.vy;
      n.s += (hedefS - n.s) * 0.18;
      if (Math.abs(n.vx) + Math.abs(n.vy) > 0.02 || Math.abs(n.dx) + Math.abs(n.dy) > 0.05 || Math.abs(n.s - hedefS) > 0.01)
        hareket = true;
    }
    ciz();
    if (hareket) requestAnimationFrame(adim);
    else calisiyor = false;
  };
  const basla = () => {
    if (!calisiyor) {
      calisiyor = true;
      requestAnimationFrame(adim);
    }
  };

  // Süs: ilk çizim tarayıcı boştayken; boyut değişince yeniden kurulum bir kareye ertelenir.
  let kurBekliyor = false;
  const kurErtele = () => {
    if (kurBekliyor) return;
    kurBekliyor = true;
    requestAnimationFrame(() => {
      kurBekliyor = false;
      kur();
    });
  };
  const ilk = () => {
    renkleriOku();
    kur();
    new ResizeObserver(kurErtele).observe(tuval);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(ilk, { timeout: 1200 });
  else setTimeout(ilk, 200);
  new MutationObserver(() => {
    renkleriOku();
    ciz();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });

  const alan = tuval.parentElement ?? tuval;
  alan.addEventListener(
    'pointermove',
    (e) => {
      const r = tuval.getBoundingClientRect();
      fareX = e.clientX - r.left;
      fareY = e.clientY - r.top;
      basla();
    },
    { passive: true },
  );
  alan.addEventListener('pointerleave', () => {
    fareX = -9999;
    fareY = -9999;
    basla();
  });
}
