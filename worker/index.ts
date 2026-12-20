/**
 * Cloudflare Worker: statik site (dist/) + iletişim formu API'si.
 * Statik dosyalar Worker'a uğramadan sunulur (wrangler.toml: run_worker_first = ["/api/*"]).
 */
import { iletisimIsle, type Ortam } from '../src/sunucu/iletisim/isleyici';
import { d1Depo } from '../src/sunucu/iletisim/depo';

interface Env extends Ortam {
  ASSETS: Fetcher;
  /** D1 bağlaması. wrangler.toml'da tanımlanana kadar yok; form bu durumda sunucu hatası döner. */
  DB?: D1Database;
}

// Loglarda kişisel veri yok: yalnızca olay adı ve kod/kayıt no.
const log = (olay: string, ayrinti?: Record<string, string | number>) =>
  console.error(JSON.stringify({ olay, ...ayrinti }));

export default {
  async fetch(istek, env): Promise<Response> {
    const url = new URL(istek.url);

    if (url.pathname === '/api/iletisim') {
      if (!env.DB) {
        log('d1_baglamasi_yok');
        return new Response(JSON.stringify({ hata: 'sunucu' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }
      return iletisimIsle(istek, env, {
        depo: d1Depo(env.DB),
        getir: fetch,
        simdi: Date.now,
        kimlik: () => crypto.randomUUID(),
        log,
      });
    }

    return env.ASSETS.fetch(istek);
  },
} satisfies ExportedHandler<Env>;
