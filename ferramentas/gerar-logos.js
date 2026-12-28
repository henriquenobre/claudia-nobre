// Desenha as propostas de marca em vetor puro (sem fonte, sem traço, sem máscara),
// salva os SVGs em assets/logos e atualiza os símbolos dentro das páginas.
// Uso: cd ferramentas && npm install && npm run logos
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import paper from 'paper/dist/paper-core.js';
import opentype from 'opentype.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(aqui, '..');
paper.setup(new paper.Size(200, 200));
const { Path, Point, CompoundPath } = paper;
const C = new Point(100, 100);
const opt = { insert: false };

const P = (d) => new CompoundPath({ pathData: d, insert: false });
const circ = (r, c = C) => new Path.Circle({ center: c, radius: r, insert: false });
const rect = (x, y, w, h) => new Path.Rectangle({ point: [x, y], size: [w, h], insert: false });
const uni = (l) => l.reduce((a, b) => a.unite(b, opt));
const polar = (ang, r) => C.add(new Point({ angle: ang, length: r }));

// Contorno de uma linha central com largura fixa
function faixa(d, w) {
  const eixo = new Path({ pathData: d, insert: false });
  const n = 40, a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const o = (eixo.length * i) / n;
    const p = eixo.getPointAt(o), v = eixo.getNormalAt(o).multiply(w / 2);
    a.push(p.add(v)); b.unshift(p.subtract(v));
  }
  const s = new Path({ segments: [...a, ...b], closed: true, insert: false });
  return s;
}
// Folha entre dois pontos, com barrigas independentes de cada lado
function folha(a, b, e, d, pos = 0.5) {
  a = new Point(a); b = new Point(b);
  const v = b.subtract(a), n = v.rotate(-90).normalize();
  const k1 = a.add(v.multiply(pos * 0.45)), k2 = a.add(v.multiply(1 - (1 - pos) * 0.45));
  const s = (p, q) => { const r = p.add(n.multiply(q)); return `${r.x} ${r.y}`; };
  return P(`M${a.x} ${a.y} C${s(k1, e)} ${s(k2, e)} ${b.x} ${b.y} C${s(k2, -d)} ${s(k1, -d)} ${a.x} ${a.y}Z`);
}

/* ---------- 1. Monograma: C que abraça um N com diagonal de folha ---------- */
function monograma() {
  let c = circ(92).subtract(circ(74), opt);
  const cunha = new Path({ segments: [C, polar(-39, 200), polar(39, 200)], closed: true, insert: false });
  c = c.subtract(cunha, opt);
  // hastes recortadas pela folha: o respiro entre elas é a ponte do estêncil
  const f = folha([58, 52], [142, 148], 22, 22);
  const respiro = folha([49, 41.7], [151, 158.3], 29, 29);
  const hastes = uni([rect(60, 54, 14, 92), rect(126, 54, 14, 92)]).subtract(respiro, opt);
  const n = uni([hastes, f]);
  return uni([c, n]);
}

/* ---------- 2. Ráfis: folíolos da palmeira abertos em leque formando um C ---------- */
function rafis() {
  const N = 9, ini = 48, passo = (360 - 2 * ini) / (N - 1);
  const l = [];
  for (let i = 0; i < N; i++) {
    const lamina = P('M121 98.6 C134 88 156 84.5 172 89 C181 91.5 189 94 194.5 96.5 L189 100 L194.5 103.5 C189 106 181 108.5 172 111 C156 115.5 134 112 121 101.4 Z');
    lamina.rotate(ini + i * passo, C);
    l.push(lamina);
  }
  return uni(l);
}

/* ---------- 3. Lírio: flor do lírio-do-amazonas vista de frente ---------- */
function lirio() {
  const petalas = [0, 60, 120, 180, 240, 300].map((a) => {
    const p = P('M100 88 C90 78 74 62 74.5 45 C75 27 90 19 100 5 C110 19 125 27 125.5 45 C126 62 110 78 100 88Z');
    p.rotate(a, C); return p;
  });
  // coroa: taça de seis gomos, separada das pétalas por um respiro, com miolo vazado
  const taca = (r, k) => uni([circ(r), ...[30, 90, 150, 210, 270, 330].map((a) => circ(k, polar(a, r - 1)))]);
  let flor = uni(petalas).subtract(taca(28, 11.5), opt);
  [30, 90, 150].forEach((a) => { const v = rect(97.2, 0, 5.6, 200); v.rotate(a, C); flor = flor.subtract(v, opt); });
  return uni([flor, taca(22, 9).subtract(circ(9), opt)]);
}

/* ---------- 4. Canteiro: jardim visto de cima, os caminhos desenham um N ---------- */
function canteiro() {
  let j = circ(93);
  const w = 13;
  j = j.subtract(rect(60 - w / 2, 0, w, 200), opt).subtract(rect(140 - w / 2, 0, w, 200), opt);
  j = j.subtract(faixa('M60 16 C62 92 138 108 140 184', w), opt);
  return j;
}

/* ---------- Segunda rodada: família do Canteiro, com C e N ---------- */
const cunhaC = (g, c = C) => new Path({ segments: [c, c.add(new Point({ angle: -g, length: 300 })), c.add(new Point({ angle: g, length: 300 }))], closed: true, insert: false });
// N de caminhos em negativo, no quadro x1..x2 / y1..y2
const caminhosN = (x1, x2, y1, y2, w) => {
  const k = (x2 - x1) * 0.03, m = (y2 - y1);
  return uni([rect(x1 - w / 2, 0, w, 200), rect(x2 - w / 2, 0, w, 200),
    faixa(`M${x1} ${y1} C${x1 + k} ${y1 + m * 0.45} ${x2 - k} ${y1 + m * 0.55} ${x2} ${y2}`, w)]);
};
// Cerca viva: o C é a cerca em volta, com a entrada aberta; dentro, o canteiro com o N
function cerca() {
  const c = circ(95).subtract(circ(77), opt).subtract(cunhaC(30), opt);
  const j = circ(66).subtract(caminhosN(73, 127, 44, 156, 11), opt);
  return uni([c, j]);
}
// Caminho: passeios de jardim escrevem "cn" no terreno; o n sai pela borda de baixo
function caminho() {
  const w = 15, o = new Point(61, 98), R = 27;
  const p = (g) => o.add(new Point({ angle: g, length: R }));
  const c = circ(R + w / 2, o).subtract(circ(R - w / 2, o), opt).subtract(cunhaC(48, o), opt);
  const n = uni([rect(109 - w / 2, 98 - R - w / 2, w, 200), rect(155 - w / 2, 94, w, 200),
    circ(23 + w / 2, new Point(132, 94)).subtract(circ(23 - w / 2, new Point(132, 94)), opt).subtract(rect(0, 94, 200, 200), opt)]);
  return circ(95).subtract(uni([c, circ(w / 2, p(-48)), circ(w / 2, p(48)), n]), opt);
}
// Folha: o canteiro tem forma de folha e os caminhos fazem o N
function folhaN() {
  const f = P('M12 188 C-2 84 62 10 188 12 C190 138 116 202 12 188Z');
  return f.subtract(caminhosN(70, 130, 50, 150, 13), opt);
}
// Copa: a árvore como o paisagista desenha na planta, com o N nos caminhos
function copa() {
  const g = [...Array(10).keys()].map((i) => circ(26.5, polar(18 + i * 36, 68)));
  return uni([circ(74), ...g]).subtract(caminhosN(75.5, 124.5, 22, 178, 13), opt);
}
// Folhagem: C em lua crescente e um N feito de três folhas
function folhagem() {
  const c = circ(95).subtract(circ(75, new Point(113, 100)), opt).subtract(cunhaC(24, new Point(100, 100)), opt);
  const d = folha([70, 46], [150, 154], 17, 17), v = folha([62, 35.2], [158, 164.8], 24, 24);
  const e = folha([76, 156], [76, 50], 13, 13), g = folha([144, 44], [144, 150], 13, 13);
  return uni([c, d, uni([e, g]).subtract(v, opt)]);
}

/* ---------- 5. Acento: o acento do á vira folha ---------- */
const fonte = {};
const abre = (f) => (fonte[f] ??= opentype.loadSync(path.join(aqui, 'fontes', f)));
function texto(str, f, corpo, esp = 0) {
  const ft = abre(f);
  const p = ft.getPath(str, 0, 0, corpo, { kerning: true, letterSpacing: esp });
  return P(p.toPathData(3));
}
function acentoFolha(x, y, k) {
  const l = folha([x, y], [x + 27 * k, y - 34 * k], 17 * k, 9 * k, 0.55);
  return l;
}
function comAcento(corpo, f) {
  // monta "cláudia" com "a" sem acento e posiciona a folha sobre ele
  const ft = abre(f);
  const larg = (s) => ft.getAdvanceWidth(s, corpo, { kerning: true });
  const base = texto('claudia', f, corpo);
  const a = texto('a', f, corpo);
  const x = larg('cl') + a.bounds.center.x;
  return uni([base, acentoFolha(x - corpo * 0.045, a.bounds.top - corpo * 0.045, corpo / 125)]);
}
function acento() {
  const a = texto('a', 'YoungSerif-Regular.ttf', 230);
  const l = acentoFolha(a.bounds.center.x - 10, a.bounds.top - 12, 1.75);
  return encaixa(uni([a, l]), 186);
}

/* ---------- utilidades de montagem ---------- */
function encaixa(p, lado) {
  const b = p.bounds, k = lado / Math.max(b.width, b.height);
  p.scale(k, b.center); p.position = C; return p;
}
const alt = (p, h) => { p.scale(h / p.bounds.height, p.bounds.topLeft); return p; };
const em = (p, x, y) => { p.translate(new Point(x, y).subtract(p.bounds.topLeft)); return p; };

const marcas = {
  monograma: { nome: 'Monograma', des: monograma, fonte: 'Alata-Regular.ttf', caixa: (s) => s },
  rafis: { nome: 'Ráfis', des: rafis, fonte: 'Marcellus-Regular.ttf', caixa: (s) => s.toUpperCase(), esp: 0.06 },
  lirio: { nome: 'Lírio', des: lirio, fonte: 'Belleza-Regular.ttf', caixa: (s) => s },
  canteiro: { nome: 'Canteiro', des: canteiro, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  cerca: { nome: 'Cerca viva', des: cerca, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  caminho: { nome: 'Caminho', des: caminho, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  folha: { nome: 'Folha', des: folhaN, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  copa: { nome: 'Copa', des: copa, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  folhagem: { nome: 'Folhagem', des: folhagem, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s.toLowerCase() },
  acento: { nome: 'Acento', des: acento, fonte: 'YoungSerif-Regular.ttf', caixa: (s) => s.toLowerCase() },
};

function nomeEmDuasLinhas(m, id) {
  const corpo = 80;
  const l1 = id === 'acento' ? comAcento(corpo, m.fonte) : texto(m.caixa('Cláudia'), m.fonte, corpo, m.esp || 0);
  const l2 = texto(m.caixa('Nobre'), m.fonte, corpo, m.esp || 0);
  l2.translate(new Point(l1.bounds.left - l2.bounds.left, corpo * (id === 'acento' ? 0.95 : 1.0)));
  return [l1, l2];
}
function horizontal(id, m, marca) {
  const [l1, l2] = nomeEmDuasLinhas(m, id);
  const bloco = l1.bounds.unite(l2.bounds);
  const jd = texto('JARDINS', m.fonte, 25, 0.3);
  jd.translate(new Point(bloco.left - jd.bounds.left, l2.bounds.bottom + 24 - jd.bounds.top));
  if (id === 'acento') return uni([l1, l2, jd]);
  const tudo = bloco.unite(jd.bounds);
  const mk = marca.clone(opt); alt(mk, tudo.height);
  em(mk, tudo.left - mk.bounds.width - 34, tudo.top);
  return new CompoundPath({ children: [mk, l1, l2, jd].flatMap((p) => (p.children ? p.children.map((c) => c.clone(opt)) : [p.clone(opt)])), insert: false });
}

const num = (s) => s.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(2)));
const vb = (b, m = 0) => [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m].map((n) => +n.toFixed(1)).join(' ');
const simbolos = [];
function salva(id, tipo, p, box) {
  const d = num(p.pathData);
  simbolos.push(`<symbol id="${id}-${tipo}" viewBox="${box}"><path fill-rule="${p.fillRule || 'nonzero'}" d="${d}"/></symbol>`);
  fs.writeFileSync(path.join(raiz, 'assets/logos', `${id}-${tipo}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="#1f3b2c"><title>Cláudia Nobre Jardins</title><path d="${d}"/></svg>\n`);
}
for (const [id, m] of Object.entries(marcas)) {
  const mk = m.des();
  salva(id, 'simbolo', mk, '0 0 200 200');
  const h = horizontal(id, m, mk);
  salva(id, 'completa', h, vb(h.bounds, 2));
}

// cada página recebe só os símbolos que usa
for (const pagina of ['index.html', 'rodada-1.html']) {
  const html = path.join(raiz, pagina), s = fs.readFileSync(html, 'utf8');
  const usados = simbolos.filter((x) => s.includes(`href="#${x.match(/id="([^"]+)"/)[1]}"`));
  fs.writeFileSync(html, s.replace(/<!-- logos:inicio -->[\s\S]*?<!-- logos:fim -->/, () => `<!-- logos:inicio -->\n${usados.join('\n')}\n<!-- logos:fim -->`));
}
console.log(`${simbolos.length} arquivos gerados`);
