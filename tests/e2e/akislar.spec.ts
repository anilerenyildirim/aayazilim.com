import { expect, test } from '@playwright/test';

// Çerez şeridi akış testlerinde tıklamaların önüne geçmesin: tercih önceden verilmiş sayılır.
// (Şeridin kendisi aşağıdaki "çerez şeridi" testlerinde ayrıca sınanır.)
test.beforeEach(async ({ context }, info) => {
  // Açılış ekranı yalnızca "açılış" testlerinde gösterilir.
  if (!info.title.startsWith('açılış:')) await context.addInitScript(() => sessionStorage.setItem('aa-acilis', '1'));
  if (info.title.startsWith('çerez')) return;
  await context.addInitScript(() =>
    localStorage.setItem('aa-cerez-tercihi', JSON.stringify({ secim: 'zorunlu', zaman: Date.now() })),
  );
});

test('ana sayfa açılır, teklif al iletişime götürür', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('İşletmenizin her gün kullandığı yazılımı yapıyoruz.');
  await page.locator('main').getByRole('link', { name: 'Teklif al' }).first().click();
  await expect(page).toHaveURL(/\/iletisim\/$/);
});

test('ana sayfada yatay kaydırma yok', async ({ page }) => {
  await page.goto('/');
  const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(tasma).toBeLessThanOrEqual(0);
});

test('içeriğe geç bağlantısı klavyeyle çalışır', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const atla = page.getByRole('link', { name: 'İçeriğe geç' });
  await expect(atla).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#icerik')).toBeFocused();
});

test('mobil menü açılır ve Escape ile kapanır', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'yalnızca mobil');
  await page.goto('/');
  const dugme = page.getByRole('button', { name: 'Menü' });
  const menu = page.getByRole('navigation', { name: 'Ana menü' });
  await expect(menu).toBeHidden();
  await dugme.click();
  await expect(menu).toBeVisible();
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(dugme).toBeFocused();
});

test('proje listesi kategoriye göre süzülür', async ({ page }) => {
  await page.goto('/projeler/');
  const kartlar = page.locator('.proje-kart');
  const toplam = await kartlar.count();
  await page.getByRole('button', { name: 'Kendi ürünümüz' }).click();
  await expect(page).toHaveURL(/kategori=urunumuz/);
  const gorunur = page.locator('.proje-kart:visible');
  await expect(gorunur.first()).toBeVisible();
  expect(await gorunur.count()).toBeLessThan(toplam);
  for (const ad of await gorunur.locator('h2').allTextContents()) {
    expect(['fabrikadann', 'ORDER (Çabuk Randevu)', 'ORDER POS', 'onlinemenu-qr', 'ORBIT-360']).toContain(ad.trim());
  }
  await page.getByRole('button', { name: 'Tümü' }).click();
  await expect(page.locator('.proje-kart:visible')).toHaveCount(toplam);
});

test('proje detayından sonraki projeye geçilir', async ({ page }) => {
  await page.goto('/projeler/order-pos/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ORDER POS');
  await expect(page.getByText('Bu proje geliştirme aşamasında')).toBeVisible();
  await expect(page.locator('.durum[data-durum="gelistiriliyor"]').first()).toHaveText('Geliştiriliyor');
});

test('dil değiştirici sayfanın karşılığına gider', async ({ page, isMobile }) => {
  await page.goto('/hizmetler/ozel-yazilim-gelistirme/');
  if (isMobile) await page.getByRole('button', { name: 'Menü' }).click();
  await page.locator('[data-dil-menu] summary').click();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/services\/custom-software-development\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const hreflang = await page.locator('link[hreflang="tr"]').getAttribute('href');
  expect(hreflang).toBe('https://aayazilim.com/hizmetler/ozel-yazilim-gelistirme/');
});

test('olmayan sayfa 404 döner ve yönlendirir', async ({ page }) => {
  const yanit = await page.goto('/boyle-bir-sayfa-yok/');
  expect(yanit?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Projeleri gör' })).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: 'İletişime geç' })).toBeVisible();
});

test.describe('iletişim formu', () => {
  test('boş gönderimde alan hataları görünür, yazılanlar silinmez', async ({ page }) => {
    await page.goto('/iletisim/');
    await page.getByLabel(/Firma/).fill('Örnek Ltd.');
    await page.getByRole('button', { name: 'Teklif iste' }).click();
    await expect(page.getByRole('alert')).toContainText('Formda düzeltilmesi gereken alanlar var.');
    await expect(page.getByLabel(/Ad soyad/)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Geçerli bir e-posta adresi yazın')).toBeVisible();
    await expect(page.getByLabel(/Firma/)).toHaveValue('Örnek Ltd.');
  });

  test('geçerli gönderim başarı mesajı gösterir', async ({ page }) => {
    await page.goto('/iletisim/');
    await page.getByLabel(/Ad soyad/).fill('Test Kişi');
    await page.getByLabel(/^E-posta/).fill('test@ornek.com');
    await page.getByLabel(/Mesajınız/).fill('Bir web sitesi yaptırmak istiyoruz.');
    await page.getByLabel(/İlgilendiğiniz hizmet/).selectOption('web-tasarim-ve-gelistirme');
    // Turnstile test anahtarı her zaman geçer; token'ın gelmesini bekle.
    await expect(page.locator('input[name="cf-turnstile-response"]')).toHaveValue(/.+/, { timeout: 20_000 });
    await page.getByRole('button', { name: 'Teklif iste' }).click();
    await expect(page.getByRole('heading', { name: 'Talebiniz alındı' })).toBeVisible();
  });

  test('JavaScript kapalıyken iletişim bilgileri görünür', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/iletisim/');
    await expect(page.locator('main').getByRole('link', { name: 'destek@aayazilim.com' })).toBeVisible();
    // Playwright'ın JS kapatması ayrıştırıcıyı etkilemiyor (<noscript> çizilmiyor);
    // gerçek tarayıcıda çizilen uyarının HTML'de olduğunu doğruluyoruz.
    expect(await page.content()).toMatch(/<noscript>[^]*Formu kullanmak için tarayıcınızda JavaScript açık olmalı\./);
    await ctx.close();
  });
});

test.describe('çerez şeridi', () => {
  test('çerez: ilk girişte görünür, "Sadece zorunlu olanlar" ile kapanır ve analitik yüklenmez', async ({ page }) => {
    await page.goto('/');
    const serit = page.getByRole('region', { name: 'Çerez tercihi' });
    await expect(serit).toBeVisible();
    await expect(serit.getByRole('link', { name: 'Çerez politikası' })).toHaveAttribute('href', '/cerez-politikasi/');
    await serit.getByRole('button', { name: 'Sadece zorunlu olanlar' }).click();
    await expect(serit).toBeHidden();
    await page.goto('/projeler/');
    await expect(page.getByRole('region', { name: 'Çerez tercihi' })).toBeHidden();
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  });

  test('çerez: "Kabul et" seçimi saklanır, footer bağlantısı şeridi yeniden açar', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Kabul et' }).click();
    const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('aa-cerez-tercihi') ?? '{}').secim);
    expect(kayit).toBe('kabul');
    await page.getByRole('button', { name: 'Çerez tercihleri' }).click();
    await expect(page.getByRole('region', { name: 'Çerez tercihi' })).toBeVisible();
  });

  test('çerez: Google Analytics yalnız canlı alan adında yüklenir, yerel testler istatistiğe karışmaz', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#cerez-seridi')).toHaveAttribute('data-ga', /^G-[A-Z0-9]+$/);
    await page.getByRole('button', { name: 'Kabul et' }).click();
    await page.goto('/hizmetler/');
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
    expect(await page.evaluate(() => typeof (window as { gtag?: unknown }).gtag)).toBe('undefined');
  });
});

test.describe('açılış başlığı ve proje kartları', () => {
  test('başlığın ortadaki satırı sırayla değişir', async ({ page }) => {
    await page.goto('/');
    const aktif = page.locator('[data-donen] .donen-kelime[data-aktif]');
    await expect(aktif).toHaveText('yazılımı');
    await expect(aktif).not.toHaveText('yazılımı', { timeout: 6000 });
  });

  test('proje kartlarındaki ekranlar 4 saniyede bir değişir', async ({ page }) => {
    await page.goto('/projeler/');
    await page.goto('/');
    const kart = page.locator('[data-kart-slayt]').first();
    await kart.scrollIntoViewIfNeeded();
    const ilk = kart.locator('.kart-slaytlar').first().locator(':scope > .kart-slayt').first();
    await expect(ilk).toHaveAttribute('data-aktif', '');
    await expect(ilk).not.toHaveAttribute('data-aktif', '', { timeout: 7000 });
  });

  test('hareketi azalt açıkken başlık sabit kalır', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    await ctx.addInitScript(() => {
      sessionStorage.setItem('aa-acilis', '1');
      localStorage.setItem('aa-cerez-tercihi', JSON.stringify({ secim: 'zorunlu', zaman: Date.now() }));
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.waitForTimeout(3500);
    await expect(page.locator('[data-donen] .donen-kelime[data-aktif]')).toHaveText('yazılımı');
    await ctx.close();
  });
});

test.describe('açılış ekranı', () => {
  test('açılış: oturumda ilk girişte görünür, tıklayınca geçilir, ikinci sayfada çıkmaz', async ({ page }) => {
    await page.goto('/');
    const ekran = page.locator('[data-acilis-ekrani]');
    await expect(ekran).toBeVisible();
    await page.mouse.click(200, 200);
    await expect(ekran).toBeHidden({ timeout: 3000 });
    await expect(page.locator('html')).not.toHaveAttribute('data-acilis');
    await page.goto('/projeler/');
    await expect(page.locator('[data-acilis-ekrani]')).toBeHidden();
  });

  test('açılış: kendiliğinden biter ve sayfa kullanılabilir olur', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-acilis-ekrani]')).toBeHidden({ timeout: 6000 });
    await expect(page.locator('main').getByRole('link', { name: 'Teklif al' }).first()).toBeVisible();
  });

  test('açılış: hareketi azalt açıkken hiç gösterilmez', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('[data-acilis-ekrani]')).toBeHidden();
    await ctx.close();
  });
});

test.describe('ekran galerisi', () => {
  test('görsele tıklayınca büyütülür, ok tuşuyla geçilir, Escape ile kapanır', async ({ page }) => {
    await page.goto('/projeler/onlinemenu-qr/');
    const ilk = page.locator('[data-galeri-oge]').first();
    await ilk.click();
    const kutu = page.getByRole('dialog', { name: 'Ekran görüntüleri' });
    await expect(kutu).toBeVisible();
    await expect(kutu.locator('.isik-sayac')).toHaveText('1 / 8');
    await page.keyboard.press('ArrowRight');
    await expect(kutu.locator('.isik-sayac')).toHaveText('2 / 8');
    await kutu.getByRole('button', { name: 'Önceki görsel' }).click();
    await expect(kutu.locator('.isik-sayac')).toHaveText('1 / 8');
    await page.keyboard.press('Escape');
    await expect(kutu).toBeHidden();
    await expect(ilk).toBeFocused();
  });
});

test.describe('tema', () => {
  test('tema düğmesi koyu/açık arasında geçer ve seçim sayfalar arasında kalır', async ({ page, isMobile }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const kok = page.locator('html');
    await expect(kok).toHaveAttribute('data-tema', 'acik');
    const dugme = page.getByRole('button', { name: 'Koyu tema' });
    await expect(dugme).toHaveAttribute('aria-pressed', 'false');
    await dugme.click();
    await expect(kok).toHaveAttribute('data-tema', 'koyu');
    await expect(dugme).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/projeler/');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'koyu');
    if (!isMobile) await expect(page.getByRole('button', { name: 'Koyu tema' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('kayıtlı seçim yoksa sistem tercihine uyar', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'koyu');
  });
});

test.describe('diller', () => {
  test('dil menüsünden Almancaya geçilir; sayfa her dilde hreflang taşır', async ({ page, isMobile }) => {
    await page.goto('/projeler/orbit-360/');
    const etiketler = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((l) => l.map((e) => e.getAttribute('hreflang')));
    expect(etiketler.sort()).toEqual(['de', 'en', 'es', 'fr', 'tr', 'x-default']);
    if (isMobile) await page.getByRole('button', { name: 'Menü' }).click();
    await page.locator('[data-dil-menu] summary').click();
    await page.getByRole('link', { name: 'Deutsch' }).click();
    await expect(page).toHaveURL(/\/de\/projekte\/orbit-360\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  });

  for (const [yol, dil] of [
    ['/fr/', 'fr'],
    ['/es/', 'es'],
    ['/de/kontakt/', 'de'],
  ] as const) {
    test(`${yol} açılır ve doğru dilde`, async ({ page }) => {
      const yanit = await page.goto(yol);
      expect(yanit?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', dil);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  test('bilinmeyen Almanca adres Almanca 404 sayfasını gösterir', async ({ page }) => {
    const yanit = await page.goto('/de/gibt-es-nicht/');
    expect(yanit?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  });
});
