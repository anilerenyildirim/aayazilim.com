/**
 * GSAP hareket katmanı (sayfa yüklendikten sonra tembel yüklenir; "hareketi azalt"ta hiç yüklenmez).
 * - Başlıklar: SplitText ile satır satır maskeden açılır (react-bits "Split Text / Scroll Reveal" mantığı).
 * - Kayan bant: kaydırma hızıyla hızlanır, kaydırma yönüne göre yön değiştirir (react-bits "Scroll Velocity").
 * - Mıknatıs düğmeler: imlece hafifçe çekilir (react-bits "Magnet").
 * GSAP ve tüm eklentileri ücretsiz (GSAP Standard "no charge" lisansı, 2025).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export async function hareketiBaslat(): Promise<void> {
  const lenis = window.aaLenis;
  if (lenis) lenis.on('scroll', ScrollTrigger.update);

  bantlariSur();
  miknatislar();
  await document.fonts.ready;
  basliklariAc();
}

/** Ekranın altında kalan bölüm başlıklarını satır satır aç. Görünürdekilere dokunma (titreme olmasın). */
function basliklariAc(): void {
  const basliklar = [...document.querySelectorAll<HTMLElement>('main h2, [data-yazi-ac]')].filter(
    (el) => el.getBoundingClientRect().top > innerHeight * 0.92 && !el.closest('dialog'),
  );
  for (const el of basliklar) {
    el.classList.add('yazi-ac');
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      linesClass: 'yazi-satir',
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  }
}

/** Kayan bant: temel hız + kaydırma hızı; yön kaydırma yönünü izler. Fare üstündeyken yavaşlar. */
function bantlariSur(): void {
  for (const bant of document.querySelectorAll<HTMLElement>('.bant')) {
    const serit = bant.querySelector<HTMLElement>('.bant-serit');
    if (!serit) continue;
    const bosluk = parseFloat(getComputedStyle(serit).columnGap) || 0;
    let dongu = serit.scrollWidth / 2 + bosluk / 2;
    let x = new DOMMatrixReadOnly(getComputedStyle(serit).transform).m41;
    bant.classList.add('bant-js');
    let yon = 1;
    let yavas = 1;
    let oncekiY = scrollY;
    const sar = (v: number) => gsap.utils.wrap(-dongu, 0, v);

    bant.addEventListener('pointerenter', () => gsap.to({ v: yavas }, { v: 0.15, duration: 0.6, onUpdate() { yavas = this.targets()[0].v; } }));
    bant.addEventListener('pointerleave', () => gsap.to({ v: yavas }, { v: 1, duration: 0.6, onUpdate() { yavas = this.targets()[0].v; } }));
    addEventListener('resize', () => {
      dongu = serit.scrollWidth / 2 + bosluk / 2;
    });

    gsap.ticker.add((_t, dt) => {
      // Lenis varsa onun hızı, yoksa kaydırma farkı (piksel/kare)
      const hiz = lenis()?.velocity ?? scrollY - oncekiY;
      oncekiY = scrollY;
      if (hiz > 0.4) yon = 1;
      else if (hiz < -0.4) yon = -1;
      const pxSaniye = (70 + Math.min(Math.abs(hiz) * 45, 1400)) * yon * yavas;
      x = sar(x - (pxSaniye * dt) / 1000);
      serit.style.transform = `translate3d(${x}px,0,0)`;
    });
  }
}
const lenis = () => window.aaLenis;

/** Mıknatıs: imleç düğmenin çevresindeyken düğme ona doğru hafifçe kayar. */
function miknatislar(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-miknatis]')) {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const alan = 60;
    addEventListener(
      'pointermove',
      (e) => {
        const r = el.getBoundingClientRect();
        const icinde =
          e.clientX > r.left - alan && e.clientX < r.right + alan && e.clientY > r.top - alan && e.clientY < r.bottom + alan;
        if (icinde) {
          xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
        } else {
          xTo(0);
          yTo(0);
        }
      },
      { passive: true },
    );
  }
}
