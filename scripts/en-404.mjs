// Astro iç içe 404 sayfalarını <dil>/404/index.html olarak üretiyor; Cloudflare <dil>/404.html arar.
import { rename, rm, stat, readdir } from 'node:fs/promises';
const varMi = (p) => stat(p).then(() => true, () => false);
for (const g of await readdir('dist', { withFileTypes: true })) {
  if (!g.isDirectory()) continue;
  const kaynak = `dist/${g.name}/404/index.html`;
  if (await varMi(kaynak)) {
    await rename(kaynak, `dist/${g.name}/404.html`);
    await rm(`dist/${g.name}/404`, { recursive: true, force: true });
    console.log(`404: dist/${g.name}/404.html hazır`);
  }
}
