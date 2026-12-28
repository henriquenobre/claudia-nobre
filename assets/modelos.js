/* Modelos de post, story e WhatsApp, desenhados em canvas com o design system da marca.
   A foto entra na silhueta da copa da logo: metade antes, metade depois. */
const PAL = { verde: '#1f3b2c', folha: '#456f52', creme: '#f6efdc', areia: '#dccba4', barro: '#a9573a' };
const TEMAS = {
  verde: { nome: 'Verde', fundo: PAL.verde, texto: PAL.creme, apoio: PAL.areia, logo: 'creme' },
  creme: { nome: 'Creme', fundo: PAL.creme, texto: PAL.verde, apoio: PAL.barro, logo: 'verde' },
  areia: { nome: 'Areia', fundo: PAL.areia, texto: PAL.verde, apoio: PAL.verde, logo: 'verde' },
  barro: { nome: 'Barro', fundo: '#9c4e33', texto: PAL.creme, apoio: PAL.creme, logo: 'creme' },
};
const ARTE = 'assets/divulgacao/';
const guardadas = {};
const carrega = (src) => (guardadas[src] ??= new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('Não abriu: ' + src)); i.src = src; }));
const fontes = Promise.all(['400 80px Gloock', '400 40px "Alegreya Sans"', '500 40px "Alegreya Sans"', '800 40px "Alegreya Sans"'].map((f) => document.fonts.load(f, 'Aãç'))).catch(() => {});

/* ---------- Peças de desenho ---------- */
// lado e centro da silhueta; metade: 'e', 'd' ou inteira
function copa(c, cx, cy, larg) {
  const k = larg / 186, r = 27 * k, p = (x, y) => [cx + (x - 100) * k, cy + (y - 100) * k];
  const bolas = [[100, 32], [140, 45], [164.5, 79], [164.5, 121], [140, 155], [100, 168], [60, 155], [35.5, 121], [35.5, 79], [60, 45]];
  c.beginPath();
  bolas.forEach(([x, y]) => { const [a, b] = p(x, y); c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); });
  bolas.forEach(([x, y], i) => { const [a, b] = p(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); });
  c.closePath();
}
// painel com a borda de cima em lóbulos, como a copa
function painel(c, y, W, H, cor, n = 6) {
  const r = W / n / 2;
  c.fillStyle = cor; c.beginPath(); c.rect(0, y, W, H - y);
  for (let i = 0; i < n; i++) { c.moveTo(r * (2 * i + 2), y); c.arc(r * (2 * i + 1), y, r + 1, 0, 7); }
  c.fill('nonzero');
}
function foto(c, f, x, y, w, h) {
  const { img, zoom = 1, px = 50, py = 50 } = f, e = Math.max(w / img.width, h / img.height) * zoom, iw = img.width * e, ih = img.height * e;
  c.drawImage(img, x - (iw - w) * px / 100, y - (ih - h) * py / 100, iw, ih);
}
const recorte = (c, forma, d) => { c.save(); forma(); c.clip(); d(); c.restore(); };
const caixa = (c, x, y, w, h, d) => recorte(c, () => { c.beginPath(); c.rect(x, y, w, h); }, d);
// quebra a linha e diminui a letra até caber; devolve o y de baixo
function texto(c, t, x, y, w, hMax, corpo, cor, { f = 'Gloock', peso = 400, alt = 1.08, al = 'left' } = {}) {
  t = String(t || '').trim();
  if (!t) return y;
  c.fillStyle = cor; c.textAlign = al; c.textBaseline = 'alphabetic';
  let linhas;
  for (;; corpo *= .94) {
    c.font = `${peso} ${corpo}px ${f === 'Gloock' ? 'Gloock, Georgia, serif' : '"Alegreya Sans", sans-serif'}`;
    linhas = [];
    let largo = false;
    for (const par of t.split('\n')) {
      let l = '';
      for (const pal of par.split(/\s+/)) {
        const com = l ? l + ' ' + pal : pal;
        if (l && c.measureText(com).width > w) { linhas.push(l); l = pal; } else l = com;
        if (c.measureText(pal).width > w) largo = true;
      }
      linhas.push(l);
    }
    if ((linhas.length * corpo * alt <= hMax && !largo) || corpo < 22) break;
  }
  linhas.forEach((l, i) => c.fillText(l, x, y + corpo * (.82 + i * alt)));
  return y + linhas.length * corpo * alt;
}
const sans = (peso = 400, alt = 1.25, al = 'left') => ({ f: 'sans', peso, alt, al });
function logo(c, a, cor, x, y, h, al = 'left') {
  const i = a[`horizontal-${cor}`], w = h * i.width / i.height;
  c.drawImage(i, al === 'left' ? x : al === 'right' ? x - w : x - w / 2, y, w, h);
}
function simbolo(c, a, cor, cx, cy, l, op = 1) {
  const i = a[`simbolo-${cor}`], h = l * i.height / i.width;
  c.save(); c.globalAlpha = op; c.drawImage(i, cx - l / 2, cy - h / 2, l, h); c.restore();
}
function etiqueta(c, t, x, y, T, al = 'left') {
  c.font = '800 40px "Alegreya Sans", sans-serif';
  const w = c.measureText(t).width + 48, a = al === 'left' ? x : x - w;
  c.fillStyle = T.fundo; c.fillRect(a, y, w, 68);
  c.fillStyle = T.texto; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, a + 24, y + 47);
}

/* ---------- Modelos ---------- */
const POST = [1080, 1350], STORY = [1080, 1920], M = 84;
const campo = (id, rotulo, v, linhas = 1) => ({ id, rotulo, v, linhas });
const cena = (n) => `${ARTE}cena-${n}.svg`;
const MODELOS = {
  copa: { nome: 'Antes e depois na copa', tipo: 'Post', t: POST, tema: 'creme', fotos: [['Antes', cena('varanda-antes')], ['Depois', cena('varanda-depois')]],
    campos: [campo('titulo', 'Título', 'A varanda que ninguém usava', 2)],
    d(c, v, F, T, a, W) {
      const cx = W / 2, cy = 478, L = 860;
      [[0, 0, cx - 8], [1, cx + 8, cx - 8]].forEach(([i, x, w]) => caixa(c, x, 0, w, 1000, () => recorte(c, () => copa(c, cx, cy, L), () => foto(c, F[i], i ? cx : cx - L / 2, cy - L * .52, L / 2, L * 1.04))));
      texto(c, 'Antes', M, 868, 260, 60, 46, T.apoio, sans(800)); texto(c, 'Depois', W - M, 868, 260, 60, 46, T.apoio, sans(800, 1.25, 'right'));
      texto(c, v.titulo, M, 968, W - 2 * M, 190, 88, T.texto);
      logo(c, a, T.logo, M, 1196, 92);
    } },
  dividido: { nome: 'Antes e depois lado a lado', tipo: 'Post', t: POST, tema: 'verde', fotos: [['Antes', cena('varanda-antes')], ['Depois', cena('varanda-depois')]],
    campos: [campo('titulo', 'Título', 'Uma manhã de trabalho', 2)],
    d(c, v, F, T, a, W) {
      [0, 1].forEach((i) => caixa(c, i * 546, 0, 534, 980, () => foto(c, F[i], i * 546, 0, 534, 980)));
      etiqueta(c, 'Antes', 0, 60, T); etiqueta(c, 'Depois', W, 60, T, 'right');
      texto(c, v.titulo, M, 1030, W - 2 * M, 150, 84, T.texto);
      logo(c, a, T.logo, M, 1206, 88);
    } },
  foto: { nome: 'Foto com título', tipo: 'Post', t: POST, tema: 'verde', fotos: [['Foto', cena('entrada')]],
    campos: [campo('titulo', 'Título', 'Uma entrada que recebe bem', 2), campo('apoio', 'Texto menor', 'Duas plantas iguais, uma de cada lado da porta.', 2)],
    d(c, v, F, T, a, W, H) {
      caixa(c, 0, 0, W, 1000, () => foto(c, F[0], 0, 0, W, 1000));
      painel(c, 960, W, H, T.fundo);
      const y = texto(c, v.titulo, M, 930, W - 2 * M, 180, 84, T.texto);
      texto(c, v.apoio, M, y + 14, W - 2 * M, 1190 - y, 40, T.texto, sans());
      logo(c, a, T.logo, M, 1222, 80);
    } },
  dica: { nome: 'Dica em três passos', tipo: 'Post', t: POST, tema: 'areia', fotos: [],
    campos: [campo('titulo', 'Título', 'Sua planta quer água?', 2), campo('p1', 'Passo 1', 'Enfie o dedo na terra, uns 3 centímetros.', 2), campo('p2', 'Passo 2', 'Saiu seco? Regue até a água sair embaixo.', 2), campo('p3', 'Passo 3', 'Saiu úmido? Espere mais um pouco.', 2)],
    d(c, v, F, T, a, W) {
      simbolo(c, a, T.logo, W - 60, 1130, 760, .1);
      texto(c, v.titulo, M, 96, W - 2 * M, 330, 142, T.texto, { alt: 1 });
      [v.p1, v.p2, v.p3].forEach((p, i) => { if (!p) return; const y = 500 + i * 208; texto(c, String(i + 1), M, y, 110, 130, 120, T.apoio); texto(c, p, M + 126, y + 10, W - 2 * M - 126, 170, 52, T.texto, sans(500, 1.15)); });
      logo(c, a, T.logo, M, 1196, 92);
    } },
  planta: { nome: 'Planta da semana', tipo: 'Post', t: POST, tema: 'barro', fotos: [['Foto da planta', cena('rafis'), 8]],
    campos: [campo('titulo', 'Nome da planta', 'Palmeira-ráfis'), campo('luz', 'Luz', 'Claridade, sem sol forte'), campo('rega', 'Rega', 'Quando a terra secar em cima'), campo('onde', 'Onde usar', 'Sala, varanda e entrada')],
    d(c, v, F, T, a, W, H) {
      caixa(c, 0, 0, W, 860, () => foto(c, F[0], 0, 0, W, 860));
      painel(c, 820, W, H, T.fundo);
      texto(c, v.titulo, M, 800, W - 2 * M, 130, 104, T.texto);
      [['Luz', v.luz], ['Rega', v.rega], ['Onde', v.onde]].forEach(([r, t], i) => { const y = 942 + i * 78; texto(c, r, M, y, 150, 60, 44, T.apoio, sans(800)); texto(c, t, M + 150, y, W - 2 * M - 150, 60, 44, T.texto, sans(500)); });
      logo(c, a, T.logo, M, 1212, 84);
    } },
  servico: { nome: 'Apresentar um serviço', tipo: 'Post', t: POST, tema: 'verde', fotos: [['Foto', cena('lirio'), 0]],
    campos: [campo('titulo', 'Serviço', 'Visita com plano', 2), campo('apoio', 'O que o cliente recebe', 'Vou até você, vejo a luz e as plantas e entrego um plano com o que fazer e o que comprar.', 4), campo('chamada', 'Chamada', 'Chame no WhatsApp')],
    d(c, v, F, T, a, W, H) {
      recorte(c, () => copa(c, 760, 290, 940), () => foto(c, F[0], 290, -200, 940, 980));
      const y = texto(c, v.titulo, M, 800, W - 2 * M, 130, 104, T.texto);
      texto(c, v.apoio, M, y + 12, 860, 1130 - y, 46, T.texto, sans(400, 1.2));
      c.fillStyle = T.texto; c.fillRect(0, 1200, W, H - 1200);
      texto(c, v.chamada, M, 1244, 560, 70, 54, T.fundo, sans(800));
      logo(c, a, T.logo === 'creme' ? 'verde' : 'creme', W - M, 1232, 84, 'right');
    } },
  cliente: { nome: 'O que o cliente disse', tipo: 'Post', t: POST, tema: 'creme', fotos: [['Foto do jardim', cena('canteiro')]],
    campos: [campo('titulo', 'Frase do cliente', '[Cole aqui a frase que o cliente mandou]', 5), campo('apoio', 'Primeiro nome e bairro', '[Nome], [bairro]')],
    d(c, v, F, T, a, W) {
      recorte(c, () => copa(c, 290, 280, 420), () => foto(c, F[0], 80, 60, 420, 440));
      const y = texto(c, v.titulo, M, 560, W - 2 * M, 460, 84, T.texto, { alt: 1.12 });
      texto(c, v.apoio, M, y + 24, W - 2 * M, 60, 46, T.apoio, sans(800));
      logo(c, a, T.logo, M, 1196, 92);
    } },
  storyCopa: { nome: 'Antes e depois', tipo: 'Story', t: STORY, tema: 'verde', fotos: [['Antes', cena('varanda-antes')], ['Depois', cena('varanda-depois')]],
    campos: [campo('titulo', 'Título', 'O mesmo canto, uma manhã depois', 2)],
    d(c, v, F, T, a, W, H) {
      caixa(c, 0, 0, W, 850, () => foto(c, F[0], 0, 0, W, 850));
      caixa(c, 0, 1080, W, H - 1080, () => foto(c, F[1], 0, 1080, W, H - 1080));
      etiqueta(c, 'Antes', 0, 700, T); etiqueta(c, 'Depois', 0, 1160, T);
      texto(c, v.titulo, M, 872, W - 2 * M, 190, 82, T.texto);
      simbolo(c, a, T.logo, W - 130, 270, 110);
    } },
  storyFoto: { nome: 'Foto com recado', tipo: 'Story', t: STORY, tema: 'areia', fotos: [['Foto', cena('espada')]],
    campos: [campo('titulo', 'Título', 'Hoje tem jardim novo', 2), campo('apoio', 'Texto menor', 'Acompanhe por aqui.', 2)],
    d(c, v, F, T, a, W, H) {
      caixa(c, 0, 0, W, 1240, () => foto(c, F[0], 0, 0, W, 1240));
      painel(c, 1190, W, H, T.fundo);
      const y = texto(c, v.titulo, M, 1160, W - 2 * M, 210, 100, T.texto);
      texto(c, v.apoio, M, y + 14, W - 2 * M, 1470 - y, 50, T.texto, sans(500));
      logo(c, a, T.logo, M, 1490, 90);
    } },
  storyPergunta: { nome: 'Pergunta ou enquete', tipo: 'Story', t: STORY, tema: 'barro', fotos: [],
    campos: [campo('titulo', 'Pergunta', 'Qual canto da sua casa está sem vida?', 4), campo('apoio', 'Texto menor', 'Responda aqui embaixo.', 2)],
    d(c, v, F, T, a, W) {
      simbolo(c, a, T.logo, W / 2 + 260, 1180, 1250, .1);
      const y = texto(c, v.titulo, M, 290, W - 2 * M, 640, 150, T.texto, { alt: 1.02 });
      texto(c, v.apoio, M, y + 26, W - 2 * M, 130, 56, T.texto, sans(500));
      logo(c, a, T.logo, M, 1450, 100);
    } },
  storyAgenda: { nome: 'Agenda aberta', tipo: 'Story', t: STORY, tema: 'creme', fotos: [],
    campos: [campo('titulo', 'Título', 'Agenda da semana', 2), campo('p1', 'Linha 1', 'Terça de manhã'), campo('p2', 'Linha 2', 'Quinta de manhã'), campo('p3', 'Linha 3', 'Sábado de manhã'), campo('chamada', 'Chamada', 'Responda com o dia que você quer', 2)],
    d(c, v, F, T, a, W) {
      texto(c, v.titulo, M, 280, W - 2 * M, 300, 146, T.texto, { alt: 1 });
      [v.p1, v.p2, v.p3].filter(Boolean).forEach((p, i) => { const y = 650 + i * 170; c.fillStyle = T.texto; c.fillRect(M, y, W - 2 * M, 4); texto(c, p, M, y + 44, W - 2 * M, 90, 70, T.texto, sans(500)); });
      texto(c, v.chamada, M, 1200, W - 2 * M, 150, 62, T.apoio, sans(800, 1.15));
      logo(c, a, T.logo, M, 1450, 100);
    } },
  video: { nome: 'Capa de vídeo (Reels)', tipo: 'Vídeo', t: STORY, tema: 'verde', fotos: [['Foto', cena('canteiro')]],
    campos: [campo('titulo', 'Título', 'De terra seca a canteiro', 3)],
    d(c, v, F, T, a, W, H) {
      foto(c, F[0], 0, 0, W, H);
      recorte(c, () => copa(c, W / 2, H / 2, 900), () => { c.fillStyle = T.fundo; c.fillRect(0, 0, W, H); });
      texto(c, v.titulo, W / 2, 760, 700, 400, 118, T.texto, { alt: 1.02, al: 'center' });
      logo(c, a, T.logo, W / 2, 1180, 84, 'center');
    } },
  catalogo: { nome: 'Item do catálogo', tipo: 'WhatsApp', t: [1080, 1080], tema: 'verde', fotos: [['Foto', cena('varanda-depois')]],
    campos: [campo('titulo', 'Nome do serviço', 'Cantinho pronto', 2)],
    d(c, v, F, T, a, W, H) {
      caixa(c, 0, 0, W, 850, () => foto(c, F[0], 0, 0, W, 850));
      painel(c, 830, W, H, T.fundo);
      texto(c, v.titulo, M, 820, 700, 200, 108, T.texto, { alt: 1 });
      simbolo(c, a, T.logo, W - 150, 930, 150);
    } },
  capaZap: { nome: 'Capa do perfil', tipo: 'WhatsApp', t: [1920, 1080], tema: 'verde', fotos: [['Foto', cena('varanda-depois')]],
    campos: [campo('titulo', 'Frase', 'Jardins e varandas em Montes Claros', 3)],
    d(c, v, F, T, a) {
      recorte(c, () => copa(c, 1400, 500, 1120), () => foto(c, F[0], 840, -90, 1120, 1180));
      texto(c, v.titulo, 110, 150, 690, 440, 112, T.texto, { alt: 1.04 });
    } },
  destaque: { nome: 'Capa de destaque', tipo: 'Destaque', t: STORY, tema: 'verde', oculto: true, fotos: [['Desenho', `${ARTE}simbolo-creme.svg`]], campos: [],
    d(c, v, F, T, a, W, H) { const i = F[0].img, k = Math.min(520 / i.width, 620 / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } },
};

/* estado: { modelo, tema, v: {campo: texto}, fotos: [{ src ou img, zoom, px, py }] } */
async function desenha(tela, e, larg) {
  const m = MODELOS[e.modelo], T = TEMAS[e.tema || m.tema], [W, H] = m.t, k = (larg || W) / W;
  const nomes = ['horizontal-creme', 'horizontal-verde', 'simbolo-creme', 'simbolo-verde'];
  const [logos, fs] = await Promise.all([Promise.all(nomes.map((n) => carrega(`${ARTE}${n}.svg`))),
    Promise.all(m.fotos.map(async ([, padrao, alto = 50], i) => { const f = { py: e.fotos?.[i]?.img ? 50 : alto, ...e.fotos?.[i] }; return { ...f, img: f.img || await carrega(f.src || padrao) }; })), fontes]);
  const a = Object.fromEntries(nomes.map((n, i) => [n, logos[i]]));
  tela.width = Math.round(W * k); tela.height = Math.round(H * k);
  const c = tela.getContext('2d');
  c.scale(k, k); c.imageSmoothingQuality = 'high';
  c.fillStyle = T.fundo; c.fillRect(0, 0, W, H);
  m.d(c, { ...Object.fromEntries(m.campos.map((x) => [x.id, x.v])), ...e.v }, fs, T, a, W, H);
  return tela;
}
