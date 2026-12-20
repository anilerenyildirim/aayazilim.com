// Astro iç içe 404 sayfasını en/404/index.html olarak üretiyor; Cloudflare Pages en/404.html arar.
import { rename, rm, stat } from 'node:fs/promises';
const kaynak = 'dist/en/404/index.html';
if (await stat(kaynak).then(() => true, () => false)) {
  await rename(kaynak, 'dist/en/404.html');
  await rm('dist/en/404', { recursive: true, force: true });
  console.log('en-404: dist/en/404.html hazır');
}
