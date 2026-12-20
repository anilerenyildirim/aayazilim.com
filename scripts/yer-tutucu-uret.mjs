// Eksik proje görselleri için nötr yer tutucu üretir. Gerçek görsel gelince kullanılmaz.
import sharp from 'sharp';
const boyutlar = { masaustu: [1600, 1000], mobil: [780, 1688] };
for (const [ad, [w, h]] of Object.entries(boyutlar)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#F3F4F8"/><rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="#DADDE6" stroke-width="2"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`src/assets/yer-tutucu/yer-tutucu-${ad}.png`);
}
console.log('yer tutucular üretildi');
