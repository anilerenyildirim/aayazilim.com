/**
 * Çerez/izleme tercihi. Seçim localStorage'da saklanır (zorunlu kayıt).
 * Ziyaret istatistikleri (Cloudflare Web Analytics, çerezsiz) yalnızca "kabul" seçilirse yüklenir.
 */
const ANAHTAR = 'aa-cerez-tercihi';
const GECERLILIK_MS = 365 * 24 * 60 * 60 * 1000;

type Secim = 'zorunlu' | 'kabul';

function oku(): Secim | null {
  try {
    const ham = localStorage.getItem(ANAHTAR);
    if (!ham) return null;
    const { secim, zaman } = JSON.parse(ham) as { secim: Secim; zaman: number };
    if (Date.now() - zaman > GECERLILIK_MS) return null;
    return secim === 'kabul' || secim === 'zorunlu' ? secim : null;
  } catch {
    return null;
  }
}

function yaz(secim: Secim): void {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify({ secim, zaman: Date.now() }));
  } catch {
    /* depolama kapalıysa seçim yalnızca bu sayfada geçerli */
  }
}

let analitikYuklendi = false;
function analitikYukle(token: string | undefined): void {
  if (!token || analitikYuklendi) return;
  analitikYuklendi = true;
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  document.head.appendChild(s);
}

export function cerezSeridiniBaglat(): void {
  const serit = document.getElementById('cerez-seridi');
  if (!serit) return;
  const token = serit.dataset.analitik;

  const goster = (acik: boolean) => {
    serit.hidden = !acik;
    document.body.style.paddingBottom = acik ? `${serit.offsetHeight}px` : '';
  };

  const mevcut = oku();
  if (mevcut === 'kabul') analitikYukle(token);
  if (!mevcut) goster(true);

  serit.addEventListener('click', (e) => {
    const dugme = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cerez]');
    if (!dugme) return;
    const secim = dugme.dataset.cerez as Secim;
    yaz(secim);
    if (secim === 'kabul') analitikYukle(token);
    goster(false);
  });

  for (const ac of document.querySelectorAll<HTMLElement>('[data-cerez-ac]')) {
    ac.addEventListener('click', () => {
      goster(true);
      serit.querySelector<HTMLButtonElement>('[data-cerez="zorunlu"]')?.focus();
    });
  }
  addEventListener('resize', () => {
    if (!serit.hidden) document.body.style.paddingBottom = `${serit.offsetHeight}px`;
  });
}
