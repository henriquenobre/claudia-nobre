/* ---------- Vasos ilustrados ---------- */
const CORES = {
  concreto: { base: '#aaa8a1', lado: '#bebcb5', tinta: '#1f3b2c', textura: .8 },
  barro:    { base: '#b5664a', lado: '#c67c5f', tinta: '#fbf1e6', textura: .35 },
  branco:   { base: '#eceae4', lado: '#fbfaf6', tinta: '#1f3b2c', textura: .06 },
  grafite:  { base: '#3f4443', lado: '#565c5a', tinta: '#eef1ec', textura: .35 },
};
const FORMAS = {
  conico:   { d: 'M32 60 L43 182 Q44 190 52 192 Q100 202 148 192 Q156 190 157 182 L168 60 Z', borda: 'M24 40 L27 62 Q100 78 173 62 L176 40 Z', rx: 76, cy: 128, lado: 80 },
  cilindro: { d: 'M34 40 L36 182 Q37 190 46 192 Q100 202 154 192 Q163 190 164 182 L166 40 Z', rx: 66, cy: 122, lado: 86 },
  bojudo:   { d: 'M36 40 C2 84 8 152 56 189 Q100 201 144 189 C192 152 198 84 164 40 Z', rx: 64, cy: 124, lado: 86 },
};
const TECNICAS = {
  gravado: 'Gravado: a marca fica em baixo-relevo, no molde do vaso de cimento ou carimbada no barro ainda úmido. Não descasca, mas o vaso precisa ser feito para você.',
  pintado: 'Pintado: estêncil com tinta para área externa. Funciona em vaso comprado pronto e é o jeito mais barato de começar.',
  plaquinha: 'Plaquinha: a marca vai em uma peça de metal colada ou presa no vaso. Serve para qualquer vaso e dá cara de coleção.',
};

const VERDES = ['#24503a', '#2f6547', '#3f7a53', '#1b3f2e'];
// Lâmina curva: sai de (x,y) no ângulo dado (0 = para cima) e tomba na ponta
function lamina(x, y, ang, comp, larg, tomba, cor) {
  const r = (a) => (a - 90) * Math.PI / 180, a1 = r(ang), a2 = r(ang + tomba);
  const mx = x + Math.cos(a1) * comp * .55, my = y + Math.sin(a1) * comp * .55;
  const px = mx + Math.cos(a2) * comp * .5, py = my + Math.sin(a2) * comp * .5;
  const nx = -Math.sin(a1) * larg, ny = Math.cos(a1) * larg;
  return `<path fill="${cor}" d="M${x} ${y}Q${mx + nx} ${my + ny} ${px} ${py}Q${mx - nx} ${my - ny} ${x} ${y}Z"/>`;
}
const PLANTAS = {
  // ráfis: hastes com leques de folíolos
  conico() {
    const h = [[-34, 88, 1], [36, 84, 3], [-14, 118, 0], [17, 112, 2], [-52, 52, 3], [54, 50, 0]];
    return h.map(([a, c, k]) => {
      const t = (a - 90) * Math.PI / 180, x = 100 + Math.cos(t) * c, y = 42 + Math.sin(t) * c;
      let s = `<path d="M100 42Q${100 + a * .1} ${42 - c * .6} ${x} ${y}" fill="none" stroke="#1b3f2e" stroke-width="2.4"/>`;
      for (let i = -4; i <= 4; i++) s += lamina(x, y, a + i * 27, 47 - Math.abs(i) * 2, 6.5, (i || .5) * 7 + a * .25, VERDES[(k + (i & 1)) % 4]);
      return s;
    }).join('');
  },
  // espada-de-são-jorge
  cilindro() {
    return [[70, -13, 92, 3], [130, 14, 88, 0], [84, -6, 128, 1], [118, 7, 120, 3], [101, 1, 150, 2], [60, -22, 62, 0], [141, 22, 58, 1], [92, -3, 84, 0], [111, 5, 78, 2]]
      .map(([x, a, c, k]) => lamina(x, 44, a, c, 13, a * .4, k === 3 ? '#a9b95c' : VERDES[k]) + (k === 3 ? lamina(x, 44, a, c * .94, 9, a * .4, VERDES[0]) : '')).join('');
  },
  // lírio-do-amazonas: folhas largas e duas flores
  bojudo() {
    const f = [[-62, 88, 3], [62, 88, 0], [-38, 108, 1], [40, 106, 3], [-16, 112, 0], [18, 110, 1]]
      .map(([a, c, k]) => lamina(100, 44, a, c, 27, a * .55, VERDES[k]) + lamina(100, 44, a, c * .97, 1.4, a * .55, '#6d9a6f')).join('');
    const flor = (x, y, g) => `<path d="M100 44Q${(x + 100) / 2 + 3} ${y + 50} ${x} ${y}" fill="none" stroke="#5c8a55" stroke-width="3"/><g transform="translate(${x} ${y}) rotate(${g})">${[0, 60, 120, 180, 240, 300].map((r) => `<path transform="rotate(${r})" fill="#fbfcf7" stroke="#dbe0d2" stroke-width=".6" d="M0 0C-11 -9 -8 -21 0 -27C8 -21 11 -9 0 0Z"/>`).join('')}<circle r="7" fill="#e9eec0"/><circle r="3.4" fill="#c3cf4a"/></g>`;
    return f + flor(76, -72, 12) + flor(122, -90, -8);
  },
};

let serie = 0;
function desenhaVaso(el) {
  const { marca, forma, cor, tec } = el.dataset;
  const f = FORMAS[forma], c = CORES[cor], n = `v${serie++}`;
  const usa = (lado, dx, dy, cor, op = 1) => `<use href="#${marca}-simbolo" x="${100 - lado / 2 + dx}" y="${f.cy - lado / 2 + dy}" width="${lado}" height="${lado}" fill="${cor}" opacity="${op}"/>`;
  let logo;
  if (tec === 'gravado') logo = usa(f.lado, .9, 1.1, '#fff', cor === 'grafite' ? .22 : .5) + usa(f.lado, 0, 0, c.base) + usa(f.lado, 0, 0, '#1a1410', cor === 'grafite' ? .55 : .42);
  else if (tec === 'pintado') logo = usa(f.lado, 0, 0, c.tinta, .93);
  else {
    const r = f.lado * .53;
    logo = `<circle cx="100.8" cy="${f.cy + 2}" r="${r}" opacity=".35"/><circle cx="100" cy="${f.cy}" r="${r}" fill="url(#${n}m)" stroke="#8d713a" stroke-width=".8"/><circle cx="100" cy="${f.cy}" r="${r - 2.6}" fill="none" stroke="#8d713a" stroke-width=".7"/>` + usa(f.lado * .7, .5, .6, '#fff', .45) + usa(f.lado * .7, 0, 0, '#3a2c10');
  }
  // cor, textura, marca e por cima a luz do volume
  const pele = (d, meio = '') => `<path d="${d}" fill="${c.base}"/><path d="${d}" fill="url(#${n}t)" opacity="${c.textura}"/>${meio}<path d="${d}" fill="url(#${n}s)"/>`;
  el.innerHTML = `<svg viewBox="0 -112 200 314" role="img" aria-label="Vaso com a marca ${marca}">
<defs>
<linearGradient id="${n}s"><stop offset="0" stop-opacity=".34"/><stop offset=".2" stop-opacity=".05"/><stop offset=".36" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".42"/></linearGradient>
<linearGradient id="${n}m" x2="1" y2="1"><stop stop-color="#e9d299"/><stop offset=".5" stop-color="#c9a75c"/><stop offset="1" stop-color="#dcc182"/></linearGradient>
<pattern id="${n}t" width="110" height="110" patternUnits="userSpaceOnUse"><image href="assets/textura.png" width="110" height="110"/></pattern>
</defs>
<ellipse cx="104" cy="194" rx="${f.rx + 16}" ry="7" opacity=".22"/>
<ellipse cx="100" cy="40" rx="${f.rx}" ry="9" fill="${c.lado}"/>
<ellipse cx="100" cy="41" rx="${f.rx - 5}" ry="6.6" fill="#2c211b"/>
${PLANTAS[forma]()}
<path d="M${100 - f.rx} 40A${f.rx} 9 0 0 0 ${100 + f.rx} 40L${100 + f.rx - 5} 41A${f.rx - 5} 6.6 0 0 1 ${100 - f.rx + 5} 41Z" fill="${c.lado}"/>
<g clip-path="url(#${n}c)">${pele(f.d, logo)}${f.borda ? `<path d="${f.borda}" transform="translate(0 4)" opacity=".28"/>${pele(f.borda)}` : ''}</g>
<clipPath id="${n}c"><path d="M0 40H${100 - f.rx}A${f.rx} 9 0 0 0 ${100 + f.rx} 40H200V210H0Z"/></clipPath>
</svg>`;
}
document.querySelectorAll('.vaso[data-marca]').forEach(desenhaVaso);
// na prateleira e nas cenas o texto ao lado já diz tudo
document.querySelectorAll('.prateleira .vaso svg').forEach((s) => s.setAttribute('aria-hidden', 'true'));

/* ---------- Simulador ---------- */
const opcoes = document.getElementById('opcoes'), palco = document.getElementById('palco');
function atualiza() {
  Object.assign(palco.dataset, Object.fromEntries(new FormData(opcoes)));
  desenhaVaso(palco);
  document.getElementById('explica').textContent = TECNICAS[palco.dataset.tec];
}
opcoes.addEventListener('change', atualiza);
opcoes.addEventListener('submit', (e) => e.preventDefault());
atualiza();

/* ---------- Escolha ---------- */
const guarda = { le() { try { return JSON.parse(localStorage.getItem(document.body.dataset.rodada)) || {}; } catch { return {}; } }, poe(v) { try { localStorage.setItem(document.body.dataset.rodada, JSON.stringify(v)); } catch { /* sem armazenamento */ } } };
const salvo = guarda.le(), favoritas = new Set(salvo.favoritas || []);
const recado = document.getElementById('recado'), zap = document.getElementById('zap');
recado.value = salvo.recado || '';
const botoes = [...document.querySelectorAll('.gostei, .voto')];
const nomes = Object.fromEntries([...document.querySelectorAll('.voto')].map((b) => [b.dataset.id, b.textContent.trim()]));
function mostra() {
  botoes.forEach((b) => {
    const sim = favoritas.has(b.dataset.id);
    b.setAttribute('aria-pressed', sim);
  });
  const l = Object.keys(nomes).filter((id) => favoritas.has(id)).map((id) => nomes[id]);
  const msg = [l.length ? `Vi as ideias de marca. Gostei de: ${l.join(' e ')}.` : 'Vi as ideias de marca.', recado.value.trim()].filter(Boolean).join('\n\n');
  zap.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  guarda.poe({ favoritas: [...favoritas], recado: recado.value });
}
botoes.forEach((b) => b.addEventListener('click', () => { const id = b.dataset.id; favoritas.has(id) ? favoritas.delete(id) : favoritas.add(id); mostra(); }));
recado.addEventListener('input', mostra);
mostra();
