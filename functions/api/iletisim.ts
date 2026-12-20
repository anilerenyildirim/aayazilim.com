import { iletisimIsle, type Ortam } from '../../src/sunucu/iletisim/isleyici';
import { d1Depo } from '../../src/sunucu/iletisim/depo';

type Env = Ortam & { DB: D1Database };

export const onRequest: PagesFunction<Env> = (ctx) =>
  iletisimIsle(ctx.request, ctx.env, {
    depo: d1Depo(ctx.env.DB),
    getir: fetch,
    simdi: Date.now,
    kimlik: () => crypto.randomUUID(),
    // Loglarda kişisel veri yok: yalnızca olay adı ve kod/kayıt no.
    log: (olay, ayrinti) => console.error(JSON.stringify({ olay, ...ayrinti })),
  });
