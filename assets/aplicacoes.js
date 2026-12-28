/* ---------- Marca em uso: Instagram, cartão e embalagens ----------
   Usa lamina, PLANTAS e desenhaVaso, de pagina.js */
const TOM = { verde: '#1f3b2c', claro: '#f5f7f3', malva: '#7d606c', miolo: '#d5de6a', cimento: '#c9c8c2', kraft: '#c79f70', barro: '#b5664a' };

function pecas(marca) {
  // símbolo centrado em (x,y); nome completo centrado, limitado pela largura
  const simb = (x, y, l, cor, op = 1) => `<use href="#${marca}-simbolo" x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" fill="${cor}" opacity="${op}"/>`;
  const nome = (x, y, l, cor) => `<use href="#${marca}-completa" x="${x - l / 2}" y="${y - l * .25}" width="${l}" height="${l * .5}" fill="${cor}"/>`;
  const temVert = document.getElementById(`${marca}-vertical`);
  const vert = (x, y, l, cor) => `<use href="#${marca}-vertical" x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" fill="${cor}"/>`;
  const ret = (x, y, w, h, cor, r = 0, mais = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${cor}" ${mais}/>`;
  const txt = (x, y, t, corpo, cor, mais = '') => `<text x="${x}" y="${y}" font-size="${corpo}" fill="${cor}" ${mais}>${t}</text>`;
  const forte = 'font-weight="800"', meio = 'text-anchor="middle"';
  const vaso = (x, y, w, forma, cor, tec) => {
    const el = document.createElement('div');
    Object.assign(el.dataset, { marca, forma, cor, tec });
    desenhaVaso(el);
    return el.innerHTML.replace(/<svg ([^>]*?) role="img" aria-label="[^"]*"/, `<svg $1 x="${x}" y="${y}" width="${w}" height="${w * 1.57}"`);
  };
  const planta = (tipo, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-100 -44)">${PLANTAS[tipo]()}</g>`;
  const sombra = (cx, cy, rx, ry = 9) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".2"/>`;
  let n = 0;
  const corte = (x, y, w, h, r, d) => { const id = `uso-c${n++}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})">${d}</g>`; };
  const mesa = (w, h, y, parede = TOM.malva) => ret(0, 0, w, h, parede) + ret(0, y, w, h - y, TOM.cimento);

  /* Instagram */
  const quadro = (i, cor, d) => { const x = 50 + (i % 3) * 101, y = 372 + Math.floor(i / 3) * 101; return corte(x, y, 99, 99, 0, ret(x, y, 99, 99, cor) + d(x, y)); };
  const grade = [
    [TOM.malva, (x, y) => vaso(x + 20, y + 4, 59, 'cilindro', 'concreto', 'gravado')],
    [TOM.verde, (x, y) => simb(x + 49.5, y + 49.5, 62, TOM.claro)],
    ['#e4e8df', (x, y) => planta('conico', x + 49, y + 104, .62)],
    ['#dfe5d8', (x, y) => planta('bojudo', x + 49, y + 104, .56)],
    [TOM.cimento, (x, y) => vaso(x + 20, y + 4, 59, 'conico', 'barro', 'gravado')],
    [TOM.miolo, (x, y) => txt(x + 10, y + 42, 'Sol ou', 21, TOM.verde, forte) + txt(x + 10, y + 64, 'sombra?', 21, TOM.verde, forte)],
    [TOM.claro, (x, y) => nome(x + 49.5, y + 49.5, 84, TOM.verde)],
    [TOM.verde, (x, y) => planta('cilindro', x + 49, y + 104, .56)],
    [TOM.malva, (x, y) => vaso(x + 20, y + 4, 59, 'bojudo', 'branco', 'pintado')],
    // última fileira, cortada pela tela
    [TOM.verde, (x, y) => planta('bojudo', x + 49, y + 104, .56)],
    ['#e4e8df', (x, y) => vaso(x + 20, y + 4, 59, 'conico', 'barro', 'pintado')],
    [TOM.cimento, (x, y) => vaso(x + 20, y + 4, 59, 'cilindro', 'grafite', 'plaquinha')],
  ].map(([cor, d], i) => quadro(i, cor, d)).join('');
  const destaque = (x, t, d) => `<circle cx="${x}" cy="306" r="25" fill="#fff" stroke="#cdd3cb" stroke-width="1.5"/>` + corte(x - 22, 284, 44, 44, 22, ret(x - 22, 284, 44, 44, '#e4e8df') + d(x)) + txt(x, 348, t, 12, '#26332b', meio);
  const perfil = ret(0, 0, 400, 720, TOM.cimento) + ret(40, 32, 321, 700, '#1b1f1d', 38) + corte(50, 42, 301, 690, 29,
    ret(50, 42, 301, 690, '#fff') + txt(200, 82, 'claudianobrejardins', 16, '#1c2420', `${forte} ${meio}`)
    + `<circle cx="102" cy="142" r="38" fill="${TOM.verde}"/>` + simb(102, 142, 50, TOM.claro)
    + ['posts', 'seguidores', 'seguindo'].map((t, i) => ret(172 + i * 65, 126, 26, 10, '#d5dad3', 5) + txt(185 + i * 65, 156, t, 12.5, '#26332b', meio)).join('')
    + txt(64, 204, 'Cláudia Nobre Jardins', 15, '#1c2420', forte) + txt(64, 223, 'Paisagismo, consultoria e vasos', 14, '#26332b')
    + ret(64, 236, 273, 28, '#e9ece7', 7) + txt(200, 255, 'Enviar mensagem', 13.5, '#1c2420', `font-weight="700" ${meio}`)
    + destaque(92, 'Projetos', (x) => simb(x, 306, 30, TOM.verde)) + destaque(164, 'Vasos', (x) => vaso(x - 13, 284, 27, 'conico', 'barro', 'pintado'))
    + destaque(236, 'Plantas', (x) => planta('bojudo', x, 330, .28)) + destaque(308, 'Dicas', (x) => planta('cilindro', x, 330, .28))
    + grade);
  const post = ret(0, 0, 400, 720, '#e4e8df') + corte(20, 125, 360, 450, 0,
    ret(20, 125, 360, 450, TOM.malva) + ret(20, 515, 360, 60, TOM.cimento)
    + txt(44, 178, 'Qual vaso combina', 34, '#fff', forte) + txt(44, 214, 'com a sua planta?', 34, '#fff', forte)
    + vaso(32, 376, 106, 'cilindro', 'concreto', 'gravado') + vaso(140, 326, 134, 'bojudo', 'barro', 'pintado') + vaso(268, 376, 106, 'conico', 'branco', 'pintado')
    + simb(346, 184, 46, '#fff'));
  const story = ret(0, 0, 400, 720, TOM.verde) + corte(33, 34, 334, 652, 22,
    ret(33, 34, 334, 652, TOM.malva) + simb(200, 420, 310, '#fff', .13)
    + ret(47, 48, 306, 4, '#ffffff66', 2) + ret(47, 48, 120, 4, '#fff', 2)
    + `<circle cx="66" cy="80" r="17" fill="${TOM.claro}"/>` + simb(66, 80, 23, TOM.verde) + txt(92, 85, 'claudianobrejardins', 15, '#fff', 'font-weight="700"')
    + txt(58, 158, 'Seu jardim', 46, '#fff', forte) + txt(58, 204, 'começa no', 46, '#fff', forte) + txt(58, 250, 'papel.', 46, TOM.miolo, forte)
    + vaso(105, 280, 190, 'conico', 'branco', 'pintado')
    + nome(200, 632, 140, TOM.claro));

  /* Cartão: contatos em branco de propósito */
  const cartao = (x, y, g, w, h, cor, d) => `<g transform="translate(${x} ${y}) rotate(${g})">${ret(5, 8, w, h, '#000', 4, 'opacity=".2"')}${corte(0, 0, w, h, 4, ret(0, 0, w, h, cor) + d)}</g>`;
  const deitado = ret(0, 0, 560, 420, TOM.cimento)
    + cartao(36, 34, -3, 324, 180, '#fff', nome(162, 90, 220, TOM.verde))
    + cartao(196, 200, -3, 324, 180, TOM.verde, simb(278, 92, 210, '#fff', .13)
      + txt(26, 48, 'Cláudia Nobre', 25, '#fff', forte) + txt(26, 70, 'Paisagista', 17, TOM.miolo, 'font-weight="700"')
      + txt(26, 118, '(00) 00000-0000', 16, '#fff') + txt(26, 138, '@claudianobrejardins', 16, '#fff') + txt(26, 158, 'Projetos, consultoria e vasos', 16, '#fff'));
  const empe = ret(0, 0, 560, 420, TOM.malva)
    + cartao(82, 52, 0, 176, 316, TOM.miolo, simb(88, 158, 132, TOM.verde))
    + cartao(302, 52, 0, 176, 316, TOM.claro, (temVert ? vert(88, 84, 122, TOM.verde) : nome(88, 74, 136, TOM.verde))
      + txt(88, 176, 'Paisagista', 18, TOM.verde, `${forte} ${meio}`)
      + txt(88, 236, '(00) 00000-0000', 15, TOM.verde, meio) + txt(88, 257, '@claudianobrejardins', 15, TOM.verde, meio)
      + ret(0, 296, 176, 20, TOM.verde));

  /* Embalagens de brinde */
  const sacola = mesa(560, 420, 330) + sombra(290, 384, 150)
    + `<path d="M236 120C236 40 324 40 324 120" fill="none" stroke="#8d6b43" stroke-width="7"/>` + planta('conico', 262, 128, .7)
    + `<path d="M172 118H388L398 384H162Z" fill="${TOM.kraft}"/><path d="M388 118L416 134L424 372L398 384Z" fill="#a27c50"/><path d="M172 118H388L389 136H171Z" fill="#000" opacity=".09"/>`
    + `<path d="M242 142C242 66 318 66 318 142" fill="none" stroke="#a5814f" stroke-width="7"/><circle cx="242" cy="142" r="5" fill="#7b5b37"/><circle cx="318" cy="142" r="5" fill="#7b5b37"/>`
    + (temVert ? vert(280, 258, 186, TOM.verde) : simb(280, 226, 116, TOM.verde) + txt(280, 322, 'Cláudia Nobre', 27, TOM.verde, `${forte} ${meio}`) + txt(280, 344, 'JARDINS', 14, TOM.verde, `font-weight="700" letter-spacing="4" ${meio}`));
  const caixa = mesa(560, 420, 330, '#dfe5d8') + sombra(280, 382, 168)
    + ret(136, 168, 288, 214, TOM.claro) + ret(136, 168, 288, 12, '#000', 0, 'opacity=".12"') + ret(124, 112, 312, 58, '#fff', 3)
    + ret(264, 112, 32, 270, TOM.malva) + ret(264, 170, 32, 9, '#000', 0, 'opacity=".2"')
    + `<g fill="${TOM.malva}"><path d="M280 112C240 50 176 48 182 84C186 110 240 114 280 112Z"/><path d="M280 112C320 50 384 48 378 84C374 110 320 114 280 112Z"/></g><g fill="#5d4450"><path d="M280 112C250 78 208 66 204 82C202 100 246 110 280 112Z"/><path d="M280 112C310 78 352 66 356 82C358 100 314 110 280 112Z"/></g>` + ret(266, 94, 28, 26, '#8d6e7b', 7)
    + `<circle cx="281" cy="270" r="59" opacity=".25" fill="#000"/><circle cx="280" cy="267" r="58" fill="${TOM.verde}"/><circle cx="280" cy="267" r="52" fill="none" stroke="${TOM.claro}" stroke-width="1.5"/>` + simb(280, 267, 74, TOM.claro);
  const mudinha = mesa(560, 420, 330, '#8b6e7a') + vaso(72, 24, 226, 'conico', 'barro', 'pintado')
    + `<path d="M262 212C310 196 340 180 368 176" fill="none" stroke="#efe6d2" stroke-width="3"/>`
    + `<g transform="translate(368 176) rotate(7)"><path d="M-44 18L-20 -14H20L44 18V176H-44Z" transform="translate(4 6)" opacity=".22" fill="#000"/><path d="M-44 18L-20 -14H20L44 18V176H-44Z" fill="${TOM.claro}"/><circle r="6" fill="#6f5560"/>${temVert ? vert(0, 66, 72, TOM.verde) : simb(0, 58, 62, TOM.verde) + txt(0, 118, 'Cláudia Nobre', 13, TOM.verde, `${forte} ${meio}`)}${ret(-26, 130, 52, 1.5, TOM.verde)}${txt(0, 148, 'Regue 1 vez', 12.5, TOM.verde, meio)}${txt(0, 163, 'por semana', 12.5, TOM.verde, meio)}</g>`;
  let seda = '';
  for (let l = 0; l < 6; l++) for (let c = 0; c < 8; c++) seda += simb(20 + c * 80 + (l % 2) * 40, 30 + l * 74, 40, TOM.verde, .3);
  const envelope = (x, y, g, cor, tinta, tipo, t) => cartao(x, y, g, 172, 256, cor, ret(0, 0, 172, 24, '#000', 0, 'opacity=".12"') + nome(86, 64, 124, tinta) + planta(tipo, 86, 212, .56) + ret(0, 210, 172, 46, tinta) + txt(86, 239, t, 18, cor, `${forte} ${meio}`));
  const sementes = ret(0, 0, 560, 420, '#e9ddd0') + seda
    + envelope(86, 88, -5, TOM.claro, TOM.verde, 'bojudo', 'Sementes de flor') + envelope(300, 74, 5, TOM.miolo, TOM.verde, 'cilindro', 'Horta em casa');

  return { perfil: [400, 720, perfil], post: [400, 720, post], story: [400, 720, story], deitado: [560, 420, deitado], empe: [560, 420, empe], sacola: [560, 420, sacola], caixa: [560, 420, caixa], mudinha: [560, 420, mudinha], sementes: [560, 420, sementes] };
}

const formUso = document.getElementById('marca-uso');
function desenhaUso() {
  const p = pecas(new FormData(formUso).get('uso'));
  // no celular a fileira desliza: mantém a marca escolhida à vista
  const fila = formUso.querySelector('fieldset'), rot = formUso.querySelector(':checked').parentElement;
  fila.scrollLeft = rot.offsetLeft - (fila.clientWidth - rot.offsetWidth) / 2;
  document.querySelectorAll('[data-peca]').forEach((el) => {
    const [w, h, d] = p[el.dataset.peca];
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg>`;
  });
}
formUso.addEventListener('change', desenhaUso);
formUso.addEventListener('submit', (e) => e.preventDefault());
document.querySelectorAll('[data-usar]').forEach((a) => a.addEventListener('click', () => { formUso.elements.uso.value = a.dataset.usar; desenhaUso(); }));
desenhaUso();
