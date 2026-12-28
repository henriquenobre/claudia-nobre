// Ilustrações que marcam o lugar das fotos na página de divulgação.
import fs from 'node:fs';
import path from 'node:path';
const raiz = path.join(import.meta.dirname, '..'), sai = path.join(raiz, 'assets/divulgacao');
fs.mkdirSync(sai, { recursive: true });
const fonte = fs.readFileSync(path.join(raiz, 'assets/vasos.js'), 'utf8').split('document.')[0];
const { PLANTAS, lamina, desenhaVaso } = new Function(`${fonte};return { PLANTAS, lamina, desenhaVaso };`)();

const W = 1080, H = 1350;
const vaso = (cx, chao, w, forma, cor) => {
  const el = { dataset: { marca: 'x', forma, cor, tec: 'pintado' }, innerHTML: '' };
  desenhaVaso(el);
  const h = w * 1.57;
  return el.innerHTML.replace(/<use [^>]*\/>/g, '').replace(/<image [^>]*\/>/g, '').replace(/<svg ([^>]*?)role="img" aria-label="[^"]*"/, `<svg $1 overflow="visible" x="${cx - w / 2}" y="${chao - h * .965}" width="${w}" height="${h}"`);
};
const seca = (cx, y, k) => `<g transform="translate(${cx} ${y}) scale(${k}) translate(-100 -44)">${[[-48, 70, 46], [40, 62, 60], [-12, 84, 20], [16, 74, -34], [62, 44, 50]].map(([a, c, t], i) => lamina(100, 44, a, c, 6, t, ['#a08a5b', '#8c7447', '#b39d6c'][i % 3])).join('')}</g>`;
const parede = (cor, piso, y = 1040, luz = .22) => `<rect width="${W}" height="${H}" fill="${cor}"/><path d="M0 0H430L1080 860V${y}H700L0 210Z" fill="#fff" opacity="${luz}"/><rect y="${y}" width="${W}" height="${H - y}" fill="${piso}"/><rect y="${y}" width="${W}" height="10" fill="#000" opacity=".1"/>`;
const potinho = (cx, chao, w, cor) => `<path d="M${cx - w / 2} ${chao - w * .8}H${cx + w / 2}L${cx + w * .38} ${chao}H${cx - w * .38}Z" fill="${cor}"/><rect x="${cx - w * .55}" y="${chao - w * .95}" width="${w * 1.1}" height="${w * .2}" rx="6" fill="${cor}"/><rect x="${cx - w * .55}" y="${chao - w * .76}" width="${w * 1.1}" height="6" fill="#000" opacity=".12"/>`;

const cenas = {
  'varanda-antes': parede('#cfc9ba', '#b3afa5', 1040, .08) + `<path d="M690 0L720 230L700 420L742 610" fill="none" stroke="#a9a394" stroke-width="5"/>` + seca(330, 968, 2.4) + potinho(330, 1160, 210, '#9a7a68') + potinho(760, 1190, 150, '#8e8b84') + `<ellipse cx="560" cy="1230" rx="120" ry="16" fill="#000" opacity=".08"/>`,
  'varanda-depois': parede('#e9dcbc', '#c9c2b2') + vaso(250, 1130, 520, 'conico', 'barro') + vaso(830, 1120, 500, 'cilindro', 'concreto') + vaso(560, 1260, 440, 'bojudo', 'branco'),
  entrada: parede('#7f9a86', '#c2bba9') + `<rect x="330" y="250" width="420" height="790" rx="6" fill="#5e3a29"/><rect x="372" y="300" width="336" height="300" rx="4" fill="#7a4e39"/><rect x="372" y="650" width="336" height="340" rx="4" fill="#7a4e39"/><circle cx="700" cy="640" r="13" fill="#dccba4"/>` + vaso(185, 1160, 470, 'cilindro', 'branco') + vaso(895, 1160, 470, 'conico', 'branco'),
  rafis: parede('#dccba4', '#b98f6f', 1130) + vaso(540, 1260, 850, 'conico', 'branco'),
  espada: parede('#456f52', '#c9c8c2', 1130, .12) + vaso(540, 1260, 830, 'cilindro', 'barro'),
  lirio: parede('#c98a6c', '#ddd3bd', 1130, .16) + vaso(540, 1260, 830, 'bojudo', 'grafite'),
  canteiro: parede('#efe6d0', '#8a5f45', 900) + `<rect y="900" width="${W}" height="70" fill="#456f52"/>` + [[90, 1000, 'cilindro', 1.7], [330, 1040, 'bojudo', 2.2], [590, 1000, 'conico', 2.5], [850, 1050, 'cilindro', 2.1], [1040, 1010, 'bojudo', 1.9], [200, 1210, 'bojudo', 1.8], [700, 1230, 'bojudo', 2], [460, 1240, 'cilindro', 1.5], [940, 1250, 'cilindro', 1.4]].map(([x, y, t, k]) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-100 -44)">${PLANTAS[t]()}</g>`).join(''),
};
for (const [n, d] of Object.entries(cenas)) fs.writeFileSync(path.join(sai, `cena-${n}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${d}</svg>`);
for (const t of ['conico', 'cilindro', 'bojudo']) fs.writeFileSync(path.join(sai, `vaso-${t}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="972" viewBox="0 -30 600 972">${vaso(300, 909, 600, t, { conico: 'barro', cilindro: 'branco', bojudo: 'concreto' }[t])}</svg>`);
// logos com largura e altura declaradas: sem isso alguns navegadores não desenham no canvas
for (const v of ['horizontal', 'simbolo']) for (const c of ['creme', 'verde']) {
  const s = fs.readFileSync(path.join(raiz, `assets/marca/claudia-nobre-${v}-${c}.svg`), 'utf8');
  const [, , w, h] = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  fs.writeFileSync(path.join(sai, `${v}-${c}.svg`), s.replace('<svg ', `<svg width="${Math.round(w * 6)}" height="${Math.round(h * 6)}" `));
}
console.log(fs.readdirSync(sai).join(' '));
