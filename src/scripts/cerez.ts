/**
 * Çerez/izleme tercihi. Seçim localStorage'da saklanır (zorunlu kayıt).
 * Google Analytics yalnızca "Kabul et" seçilirse ve yalnızca canlı alan adında yüklenir
 * (yerel geliştirme ve testler istatistiklere karışmaz). Reklam ve kişiselleştirme sinyalleri kapalı.
 * "Sadece zorunlu olanlar"a geçilirse Google Analytics çerezleri silinir.
 */
const ANAHTAR = 'aa-cerez-tercihi';
const GECERLILIK_MS = 365 * 24 * 60 * 60 * 1000;
const CANLI_ALANLAR = ['aayazilim.com', 'www.aayazilim.com'];

type Secim = 'zorunlu' | 'kabul';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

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
function analitikYukle(olcumKimligi: string | undefined): void {
  if (!olcumKimligi || analitikYuklendi || !CANLI_ALANLAR.includes(location.hostname)) return;
  analitikYuklendi = true;
  window.dataLayer = window.dataLayer || [];
  // gtag, dataLayer'a "arguments" nesnesini iter (Google'ın beklediği biçim).
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', olcumKimligi, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(olcumKimligi)}`;
  document.head.appendChild(s);
}

/** Onay geri alınınca Google Analytics çerezlerini (_ga, _ga_<kimlik>) siler. */
function analitikCerezleriniSil(): void {
  const alanlar = ['', location.hostname, `.${location.hostname.replace(/^www\./, '')}`];
  for (const parca of document.cookie.split(';')) {
    const ad = parca.split('=')[0]?.trim();
    if (!ad || !/^_ga(_|$)/.test(ad)) continue;
    for (const alan of alanlar) {
      document.cookie = `${ad}=; Max-Age=0; path=/${alan ? `; domain=${alan}` : ''}`;
    }
  }
}

export function cerezSeridiniBaglat(): void {
  const serit = document.getElementById('cerez-seridi');
  if (!serit) return;
  const olcumKimligi = serit.dataset.ga;

  const goster = (acik: boolean) => {
    serit.hidden = !acik;
    document.body.style.paddingBottom = acik ? `${serit.offsetHeight}px` : '';
  };

  const mevcut = oku();
  if (mevcut === 'kabul') analitikYukle(olcumKimligi);
  if (!mevcut) goster(true);

  serit.addEventListener('click', (e) => {
    const dugme = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cerez]');
    if (!dugme) return;
    const secim = dugme.dataset.cerez as Secim;
    yaz(secim);
    if (secim === 'kabul') analitikYukle(olcumKimligi);
    else analitikCerezleriniSil();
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
