/**
 * /llms.txt: yapay zekâ araçları için sade özet (llmstxt.org önerisi).
 * Google bunu gerektirmez; bazı yapay zekâ araçları okur. İçerik koleksiyonlardan
 * üretilir, sitede görünmeyen hiçbir bilgi yazılmaz.
 */
import type { APIRoute } from 'astro';
import { ROTALAR, SITE, ce, firma, hizmetYolu, hizmetleriAl, metinler, projeYolu, teyitMi } from '../i18n';
import { gecerliUrl, projeleriAl } from '../lib/projeler';
import { rehberYolu, rehberleriAl } from '../lib/rehber';

const tek = (s: string) => s.replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async () => {
  const [f, hizmetler, projeler, rehber, tr, en] = await Promise.all([
    firma(),
    hizmetleriAl(),
    projeleriAl(),
    rehberleriAl(),
    metinler('tr'),
    metinler('en'),
  ]);

  const satirlar: string[] = [];
  satirlar.push('# A&A Yazılım', '');
  satirlar.push(`> ${tek(tr.genel.footer.aciklama)} ${tek(en.genel.footer.aciklama)}`, '');
  satirlar.push(
    `A&A Yazılım, ${teyitMi(f.adres) ? 'İstanbul' : f.adres} merkezli bir yazılım şirketidir. ` +
      `Site Türkçe, İngilizce, Almanca, Fransızca ve İspanyolca yayındadır.`,
    '',
  );

  satirlar.push('## Hizmetler', '');
  for (const h of hizmetler) {
    satirlar.push(`- [${h.ad.tr}](${SITE}${hizmetYolu(h, 'tr')}): ${tek(h.aciklama.tr)}`);
  }
  satirlar.push('');

  satirlar.push('## Projeler', '');
  for (const p of projeler) {
    const canli = gecerliUrl(p);
    satirlar.push(
      `- [${p.ad}](${SITE}${projeYolu(p.slug, 'tr')}): ${tek(ce(p.ozet, 'tr'))}${canli ? ` Canlı adres: ${canli}` : ''}`,
    );
  }
  satirlar.push('');

  satirlar.push('## Yazılım Rehberi', '');
  for (const y of rehber) {
    satirlar.push(`- [${y.data.baslik}](${SITE}${rehberYolu(y.id)}): ${tek(y.data.ozet)}`);
  }
  satirlar.push('');

  satirlar.push('## Kurucular', '');
  for (const k of f.kurucular) satirlar.push(`- ${k.ad}: ${k.rol.tr}`);
  satirlar.push('');

  satirlar.push('## İletişim', '');
  satirlar.push(`- E-posta: ${f.eposta}`);
  for (const t of f.telefonlar) satirlar.push(`- Telefon: ${t}`);
  satirlar.push(`- Teklif formu: ${SITE}${ROTALAR.iletisim.tr}`);
  satirlar.push('');

  satirlar.push('## English', '');
  for (const h of hizmetler) {
    satirlar.push(`- [${h.ad.en}](${SITE}${hizmetYolu(h, 'en')}): ${tek(h.aciklama.en)}`);
  }
  satirlar.push(`- [About](${SITE}${ROTALAR.hakkimizda.en}) · [Projects](${SITE}${ROTALAR.projeler.en}) · [Contact](${SITE}${ROTALAR.iletisim.en})`);
  satirlar.push('');

  return new Response(satirlar.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
