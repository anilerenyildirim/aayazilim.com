/**
 * Tüm sayfalarda: yumuşak kaydırma (Lenis) ve akıllı header.
 * "Hareketi azalt" açıksa Lenis başlatılmaz; tarayıcının kendi kaydırması kalır.
 */
import Lenis from 'lenis';
import { akisMenuyuBaglat } from './akis-menu';

declare global {
  interface Window {
    aaLenis?: Lenis;
  }
}

/** Tema düğmesi: seçimi saklar; destekleyen tarayıcıda düğmeden yayılan daireyle geçer. */
function temayiBaglat(): void {
  const kok = document.documentElement;
  const dugmeler = [...document.querySelectorAll<HTMLButtonElement>('[data-tema-dugme]')];
  const guncelle = () => {
    const koyu = kok.getAttribute('data-tema') === 'koyu';
    for (const d of dugmeler) d.setAttribute('aria-pressed', String(koyu));
  };
  guncelle();
  for (const d of dugmeler) {
    d.addEventListener('click', () => {
      const yeni = kok.getAttribute('data-tema') === 'koyu' ? 'acik' : 'koyu';
      const uygula = () => {
        kok.setAttribute('data-tema', yeni);
        try {
          localStorage.setItem('aa-tema', yeni);
        } catch {
          /* depolama kapalı */
        }
        guncelle();
      };
      const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || azHareket) return uygula();
      const r = d.getBoundingClientRect();
      kok.style.setProperty('--tema-x', `${r.left + r.width / 2}px`);
      kok.style.setProperty('--tema-y', `${r.top + r.height / 2}px`);
      kok.setAttribute('data-tema-gecis', '');
      const gecis = document.startViewTransition(uygula);
      gecis.finished.finally(() => kok.removeAttribute('data-tema-gecis'));
    });
  }
}

/** Dil menüsü (<details>): dışarı tıklayınca ya da Escape ile kapanır. */
function dilMenusunuBaglat(): void {
  const menu = document.querySelector<HTMLDetailsElement>('[data-dil-menu]');
  if (!menu) return;
  document.addEventListener('click', (e) => {
    if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
}

/**
 * Bölüm sabitlemesi: kaydırma bir bölümün başına yakın bırakılınca sayfa o bölümün başına oturur.
 * "proximity" kullanılır: uzun bölümlerin ortasında okurken araya girmez, yalnızca geçişlerde oturur.
 * Proje galerisi (yatay kayan, sabitlenmiş bölüm) başına ve sonuna oturur; içinde serbest kalır.
 */
function bolumSabitlemesiniBaglat(lenis: Lenis, Snap: typeof import('lenis/snap').default): void {
  const bolumler = [...document.querySelectorAll<HTMLElement>('main > section')];
  if (bolumler.length < 2) return;
  const snap = new Snap(lenis, {
    type: 'proximity',
    distanceThreshold: '25%',
    debounce: 250,
    duration: 0.9,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  for (const b of bolumler) {
    snap.addElement(b, { align: b.classList.contains('galeri') ? ['start', 'end'] : ['start'] });
  }
}

export function genelBaglat(): void {
  temayiBaglat();
  dilMenusunuBaglat();
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  akisMenuyuBaglat();

  // GSAP katmanı (başlık açılışları, bant hızı, mıknatıs düğmeler): ilk yüklemeyi şişirmesin diye
  // sayfa yüklendikten sonra, tarayıcı boştayken yüklenir.
  if (!azHareket) {
    const yukle = () => void import('./hareket').then((m) => m.hareketiBaslat()).catch(() => {});
    const bos = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
    if (document.readyState === 'complete') bos(yukle);
    else addEventListener('load', () => bos(yukle), { once: true });
  }

  if (!azHareket) {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      anchors: { offset: -96 },
      // Dokunmatik ekranda tarayıcının kendi kaydırması daha doğal.
      syncTouch: false,
    });
    window.aaLenis = lenis;
    void import('lenis/snap').then(({ default: Snap }) => bolumSabitlemesiniBaglat(lenis, Snap)).catch(() => {});
  }

  // Header: aşağı kaydırırken gizlenir, yukarı kaydırınca geri gelir. Menü açıkken hep görünür.
  const ust = document.querySelector<HTMLElement>('.ust');
  if (!ust) return;
  let onceki = scrollY;
  let bekliyor = false;
  const guncelle = () => {
    bekliyor = false;
    const y = scrollY;
    const menuAcik = !!document.querySelector('#ana-menu[data-acik]');
    const odakIcinde = ust.contains(document.activeElement);
    const gizle = y > 160 && y > onceki + 4 && !menuAcik && !odakIcinde;
    const goster = y < onceki - 4 || y <= 160 || menuAcik || odakIcinde;
    if (gizle) ust.setAttribute('data-gizli', '');
    else if (goster) ust.removeAttribute('data-gizli');
    ust.toggleAttribute('data-kaydi', y > 8);
    onceki = y;
  };
  addEventListener(
    'scroll',
    () => {
      if (!bekliyor) {
        bekliyor = true;
        requestAnimationFrame(guncelle);
      }
    },
    { passive: true },
  );
  ust.addEventListener('focusin', () => ust.removeAttribute('data-gizli'));
  guncelle();
}
