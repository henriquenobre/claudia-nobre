// Desenha as propostas de marca em vetor puro (sem fonte, sem traço, sem máscara),
// salva os SVGs em assets/logos e atualiza os símbolos dentro das páginas.
// Uso: cd ferramentas && npm install && npm run logos
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import paper from 'paper/dist/paper-core.js';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';
import { zipSync } from 'fflate';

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
    const o = Math.min((eixo.length * i) / n, eixo.length);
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

/* ---------- Terceira rodada: a copa da árvore em traço botânico ---------- */
// Traço que afina: largura w0 no começo e w1 na ponta, com a ponta redonda
function traco(d, w0, w1 = w0) {
  const eixo = new Path({ pathData: d, insert: false });
  const n = 28, a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const o = Math.min((eixo.length * i) / n, eixo.length), w = w0 + ((w1 - w0) * i) / n;
    const p = eixo.getPointAt(o), v = eixo.getNormalAt(o).multiply(w / 2);
    a.push(p.add(v)); b.unshift(p.subtract(v));
  }
  return uni([new Path({ segments: [...a, ...b], closed: true, insert: false }), circ(w1 / 2, eixo.lastSegment.point)]);
}
// Contorno da Copa; e desloca a borda para fora (+) ou para dentro (-)
const contorno = (e = 0) => uni([circ(74 + e), ...[...Array(10).keys()].map((i) => circ(26.5 + e, polar(18 + i * 36, 68)))]);
const nCopa = (w) => caminhosN(75.5, 124.5, 22, 178, w);
const T = 5; // espessura do traço fino
const nervurasLado = () => [
  traco('M133 104 C146 97 158 88 170 80', T, 2.6), traco('M133 122 C148 121 162 121 178 119', T, 2.6),
  traco('M133 84 C141 74 147 62 152 48', T, 2.6), traco('M133 142 C142 145 150 150 158 158', T, 2.6)];
// a Copa inteira só em linha, com nervuras de folha
function copaTraco() {
  const casca = copa().subtract(contorno(-T).subtract(nCopa(13 + 2 * T), opt), opt);
  const dir = nervurasLado(), esq = nervurasLado().map((p) => { p.rotate(180, C); return p; });
  return uni([casca, ...dir, ...esq]);
}
// como na planta baixa: um lado na luz, outro na sombra
function luz() {
  const casca = copa().subtract(contorno(-T).subtract(nCopa(13 + 2 * T), opt), opt);
  const meio = rect(75.5, 0, 49, 200), esq = rect(0, 0, 75.5, 200);
  return uni([copa().intersect(uni([meio, esq]), opt), casca, ...nervurasLado()]);
}
// versão reduzida da Luz e sombra: traço grosso e menos nervuras, para tamanho pequeno e gravação
function luzReduzida() {
  const e = 10, w = 16;
  const cheia = contorno().subtract(nCopa(w), opt);
  const casca = cheia.subtract(contorno(-e).subtract(nCopa(w + 2 * e), opt), opt);
  const esq = cheia.intersect(rect(0, 0, 124.5, 200), opt);
  return uni([esq, casca, traco('M136 97 C145 91 152 86 160 80', 8, 6), traco('M136 124 C147 123 156 122 165 121', 8, 6)]);
}
// a árvore de galhos abertos, em linhas
const galhos = (w) => [
  traco('M100 214 C99 170 101 120 100 34', w * 1.7, w * .55),
  ...[[1, 0], [-1, 9]].flatMap(([s, dy]) => {
    const x = (v) => 100 + s * v;
    return [
      traco(`M100 ${160 - dy} C${x(18)} ${146 - dy} ${x(40)} ${142 - dy} ${x(62)} ${143 - dy * .3}`, w, w * .5),
      traco(`M100 ${132 - dy} C${x(22)} ${116 - dy} ${x(46)} ${106 - dy} ${x(74)} ${104 - dy}`, w, w * .5),
      traco(`M100 ${104 - dy} C${x(16)} ${88 - dy} ${x(36)} ${74 - dy} ${x(58)} ${66 - dy * .5}`, w, w * .5),
      traco(`M100 ${78 - dy} C${x(8)} ${66 - dy} ${x(17)} ${54 - dy} ${x(27)} ${41 - dy * .4}`, w * .9, w * .5),
    ];
  })];
function ramos() { return contorno().subtract(uni(galhos(7)), opt); }
// a árvore de lado: copa recortada em linha, tronco e galhos
function arvore() {
  const nuvem = (e) => uni([[100, 78, 50], [100, 108, 31], [100, 38, 31], [62, 50, 29], [138, 50, 29], [42, 84, 29], [158, 84, 29], [64, 112, 26], [136, 112, 26]].map(([x, y, r]) => circ(r + e, new Point(x, y))));
  const casca = nuvem(0).subtract(nuvem(-T), opt);
  const tronco = [traco('M100 189 C97 150 103 105 100 32', 11, 2.8), traco('M100 128 C82 116 66 113 50 112', 5.5, 2.6), traco('M100 116 C118 104 134 106 150 108', 5.5, 2.6),
    traco('M100 100 C80 88 58 84 34 82', 5.5, 2.6), traco('M100 90 C120 78 142 80 166 78', 5.5, 2.6), traco('M100 74 C88 62 74 54 60 42', 5, 2.6), traco('M100 66 C112 54 126 48 140 38', 5, 2.6)];
  const chao = [traco('M100 188 C118 188 132 189 142 192', 5), traco('M100 188 C82 188 68 189 58 192', 5)];
  return encaixa(uni([casca, ...tronco, ...chao]), 190);
}
// folha de borda recortada que também é árvore: nervura vira tronco
function folhaArvore() {
  const bolas = [[100, 32, 21], [74, 54, 22], [126, 54, 22], [62, 88, 25], [138, 88, 25], [66, 122, 22], [134, 122, 22]];
  const f = (e) => uni([rect(64, 52, 72, 72), circ(20 + e, new Point(100, 132)), P(`M100 ${20 - e} C${140 + e} 50 ${142 + e} 120 100 ${164 + e} C${58 - e} 120 ${60 - e} 50 100 ${20 - e}Z`), ...bolas.map(([x, y, r]) => circ(r + e, new Point(x, y)))]);
  const v = [traco('M103 206 C98 180 101 120 100 26', 7.5, 2.6), traco('M100 74 C92 66 82 58 72 50', T, 2.4), traco('M100 74 C108 66 118 58 128 50', T, 2.4),
    traco('M100 108 C86 98 70 92 52 87', T, 2.4), traco('M100 108 C114 98 130 92 148 87', T, 2.4), traco('M100 138 C88 130 74 126 60 124', T, 2.4), traco('M100 138 C112 130 126 126 140 124', T, 2.4)];
  return encaixa(uni([f(0).subtract(f(-T), opt), ...v]), 192);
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
  // monta "Cláudia" com "a" sem acento e posiciona a folha sobre ele
  const ft = abre(f);
  const larg = (s) => ft.getAdvanceWidth(s, corpo, { kerning: true });
  const base = texto('Claudia', f, corpo);
  const a = texto('a', f, corpo);
  const x = larg('Cl') + a.bounds.center.x;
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
  canteiro: { nome: 'Canteiro', des: canteiro, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  cerca: { nome: 'Cerca viva', des: cerca, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  caminho: { nome: 'Caminho', des: caminho, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  folha: { nome: 'Folha', des: folhaN, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  copa: { nome: 'Copa', des: copa, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  folhagem: { nome: 'Folhagem', des: folhagem, fonte: 'Prompt-SemiBold.ttf', caixa: (s) => s },
  ramos: { nome: 'Ramos', des: ramos, fonte: 'Gloock-Regular.ttf', caixa: (s) => s },
  luz: { nome: 'Luz e sombra', des: luz, fonte: 'Gloock-Regular.ttf', caixa: (s) => s },
  traco: { nome: 'Traço', des: copaTraco, fonte: 'GildaDisplay-Regular.ttf', caixa: (s) => s },
  arvore: { nome: 'Árvore', des: arvore, fonte: 'GildaDisplay-Regular.ttf', caixa: (s) => s },
  nervura: { nome: 'Nervura', des: folhaArvore, fonte: 'GildaDisplay-Regular.ttf', caixa: (s) => s },
  acento: { nome: 'Acento', des: acento, fonte: 'YoungSerif-Regular.ttf', caixa: (s) => s },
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

// símbolo em cima, nome embaixo: para selo redondo, sacola e etiqueta
function vertical(m, marca) {
  const nome = texto('Cláudia Nobre', m.fonte, 46), jd = texto('JARDINS', m.fonte, 19, 0.34);
  const mk = marca.clone(opt); alt(mk, 190);
  mk.position = new Point(0, 95);
  nome.translate(new Point(-nome.bounds.center.x, 216 - nome.bounds.top));
  jd.translate(new Point(-jd.bounds.center.x, nome.bounds.bottom + 15 - jd.bounds.top));
  return new CompoundPath({ children: [mk, nome, jd].flatMap((p) => (p.children ? p.children.map((c) => c.clone(opt)) : [p.clone(opt)])), insert: false });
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
const terceira = ['copa', 'ramos', 'luz', 'traco', 'arvore', 'nervura'];
for (const [id, m] of Object.entries(marcas)) {
  const mk = m.des();
  salva(id, 'simbolo', mk, '0 0 200 200');
  const h = horizontal(id, m, mk);
  salva(id, 'completa', h, vb(h.bounds, 2));
  if (terceira.includes(id)) { const v = vertical(m, mk); salva(id, 'vertical', v, vb(v.bounds, 2)); }
}

/* ---------- Kit da marca escolhida (Luz e sombra): SVG, PNG e PDF para baixar ---------- */
const COR = { verde: '#1f3b2c', creme: '#f6efdc', preto: '#000000', areia: '#dccba4' };
const kit = path.join(raiz, 'assets/marca'), pacote = {};
fs.mkdirSync(kit, { recursive: true });
function grava(nome, dados) {
  const b = typeof dados === 'string' ? Buffer.from(dados) : dados;
  fs.writeFileSync(path.join(kit, nome), b);
  pacote[`claudia-nobre-logo/${nome}`] = new Uint8Array(b);
}
// PDF de uma página, em vetor, para gráfica. camadas: [{ p, cor }]
function pdf(box, camadas) {
  const [x, y, w, h] = box, k = 400 / Math.max(w, h), f = (n) => n.toFixed(3);
  const pt = (q) => `${f((q.x - x) * k)} ${f((y + h - q.y) * k)}`;
  const desenho = camadas.map(({ p, cor }) => {
    const rgb = [1, 3, 5].map((i) => f(parseInt(cor.slice(i, i + 2), 16) / 255)).join(' ');
    return `${rgb} rg\n` + (p.children || [p]).map((c) => `${pt(c.firstSegment.point)} m\n` + c.curves.map((v) => `${pt(v.point1.add(v.handle1))} ${pt(v.point2.add(v.handle2))} ${pt(v.point2)} c`).join('\n') + '\nh').join('\n') + '\nf';
  }).join('\n');
  const obj = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(w * k)} ${f(h * k)}]/Contents 4 0 R/Resources<<>>>>`, `<</Length ${desenho.length}>>\nstream\n${desenho}\nendstream`];
  let s = '%PDF-1.4\n'; const pos = [];
  obj.forEach((o, i) => { pos.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const ini = s.length;
  return s + `xref\n0 5\n0000000000 65535 f \n${pos.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 5/Root 1 0 R>>\nstartxref\n${ini}\n%%EOF\n`;
}
const svgDe = (box, camadas) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}"><title>Cláudia Nobre Jardins</title>${camadas.map(({ p, cor }) => `<path fill="${cor}" d="${num(p.pathData)}"/>`).join('')}</svg>\n`;
const png = (svg, largura) => new Resvg(svg, { fitTo: { mode: 'width', value: largura }, font: { loadSystemFonts: false } }).render().asPng();
function exporta(nome, box, camadas, largura = 2000) {
  const s = svgDe(box, camadas);
  grava(`${nome}.svg`, s); grava(`${nome}.png`, png(s, largura)); grava(`${nome}.pdf`, pdf(box, camadas));
}
{
  const m = marcas.luz, simb = luz(), red = luzReduzida();
  const cx = (p, folga = 2) => { const b = p.bounds; return [b.x - folga, b.y - folga, b.width + 2 * folga, b.height + 2 * folga].map((n) => +n.toFixed(1)); };
  const vert = vertical(m, simb);
  salva('luz', 'reduzida', red, '0 0 200 200');
  if (!process.argv.includes('--sem-kit')) {
  const versoes = { horizontal: horizontal('luz', m, simb), vertical: vert, simbolo: simb, reduzida: red };
  for (const [v, p] of Object.entries(versoes)) for (const c of ['verde', 'creme', 'preto']) exporta(`claudia-nobre-${v}-${c}`, cx(p), [{ p, cor: COR[c] }], v === 'horizontal' ? 2400 : 2000);
  // selo redondo: o disco tem a cor do nome do arquivo
  const c = vert.bounds.center, R = 214, disco = circ(R, c);
  for (const [n, fundo, tinta] of [['verde', COR.verde, COR.creme], ['creme', COR.creme, COR.verde], ['preto', COR.preto, '#ffffff']]) exporta(`claudia-nobre-selo-${n}`, cx(disco), [{ p: disco, cor: fundo }, { p: vert, cor: tinta }]);
  // foto de perfil: quadrada, porque Instagram e WhatsApp já cortam em círculo
  const q = rect(-60, -60, 320, 320);
  grava('claudia-nobre-foto-de-perfil.png', png(svgDe([-60, -60, 320, 320], [{ p: q, cor: COR.verde }, { p: red, cor: COR.creme }]), 1080));
  // estampa que se repete sem emenda
  const d = num(simb.pathData), um = (x, y) => `<path transform="translate(${x} ${y}) scale(.5)" d="${d}"/>`;
  const est = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260"><rect width="260" height="260" fill="${COR.creme}"/><g fill="${COR.verde}">${um(15, 15)}${um(145, 145)}</g></svg>\n`;
  grava('claudia-nobre-estampa.svg', est); grava('claudia-nobre-estampa.png', png(est, 2000));
  fs.writeFileSync(path.join(kit, 'claudia-nobre-logo.zip'), zipSync(pacote, { level: 6, mtime: new Date(2026, 11, 28) }));
  }
}

// cada página recebe só os símbolos que usa
for (const pagina of ['marca.html', 'rodada-3.html', 'rodada-2.html', 'rodada-1.html']) {
  const html = path.join(raiz, pagina), s = fs.readFileSync(html, 'utf8');
  const usados = simbolos.filter((x) => s.includes(`href="#${x.match(/id="([^"]+)"/)[1]}"`));
  fs.writeFileSync(html, s.replace(/<!-- logos:inicio -->[\s\S]*?<!-- logos:fim -->/, () => `<!-- logos:inicio -->\n${usados.join('\n')}\n<!-- logos:fim -->`));
}
console.log(`${simbolos.length} arquivos gerados`);
