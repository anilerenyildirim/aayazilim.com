import { execSync } from 'node:child_process';

/** Testlerden önce yerel D1'deki hız sınırı kayıtlarını temizler (art arda koşulan form testleri sınıra takılmasın). */
export default function hazirlik(): void {
  try {
    execSync('npx wrangler d1 execute aayazilim-iletisim --local -c wrangler.yerel.toml --command "DELETE FROM hiz_siniri"', {
      stdio: 'ignore',
    });
  } catch {
    /* tablo yoksa: npm run db:yerel */
  }
}
