/* Página de divulgação: conteúdo pronto, editor de artes e textos para copiar. Usa modelos.js. */
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const C = (n) => ({ src: `${ARTE}cena-${n}.svg` });

/* ---------- Conteúdo ---------- */
const POSTS = [
  { grupo: 'Mostra o trabalho', modelo: 'copa', nome: 'Antes e depois na copa', leg: 'Este espaço estava [como estava].\n\nEscolhi [plantas] porque [motivo]. O cuidado é simples: [uma frase].\n\nTem um canto assim em casa? Me mande uma foto pelo WhatsApp do perfil.\n\nPaisagismo em Montes Claros' },
  { grupo: 'Ensina', modelo: 'dica', nome: 'Sua planta quer água?', leg: 'Regar todo dia sem olhar a terra mata mais planta do que esquecer.\n\nFaça o teste do dedo antes. Leva cinco segundos.\n\nSalve para lembrar e mande para quem vive perdendo planta.' },
  { grupo: 'Aproxima', modelo: 'foto', tema: 'creme', nome: 'Quem é você', v: { titulo: 'Prazer, eu sou a Cláudia', apoio: 'Cuido de jardins e varandas em Montes Claros.' }, fotos: [C('canteiro')], leg: 'Prazer, eu sou a Cláudia. [Conte em duas frases como você começou com plantas.]\n\nHoje eu monto e cuido de jardins, varandas e entradas em Montes Claros.\n\nMe conte: qual planta você tem em casa?' },
  { grupo: 'Vende', modelo: 'servico', nome: 'Visita com plano', leg: 'Antes de comprar planta, vale saber quanta luz o seu espaço tem.\n\nNa visita, eu vejo o local, ouço o que você quer e entrego um plano com o que fazer, quais plantas usar e a lista de compras.\n\nPara marcar, chame no WhatsApp do perfil.' },
  { grupo: 'Ensina', modelo: 'planta', nome: 'Planta da semana: ráfis', leg: 'A palmeira-ráfis gosta de claridade, mas o sol forte queima as folhas.\n\nVai bem na sala, na varanda coberta e na entrada. Regue quando a terra secar em cima.\n\nQuer saber se ela serve para a sua casa? Me mande uma foto do lugar.' },
  { grupo: 'Mostra o trabalho', modelo: 'foto', nome: 'Entrada de casa', leg: 'Duas plantas iguais, uma de cada lado da porta. É simples e muda a chegada em casa.\n\nAqui usei [plantas], porque a entrada pega [tipo de luz].\n\nComo está a sua entrada?' },
  { grupo: 'Ensina', modelo: 'dica', tema: 'barro', nome: 'Folha amarela', v: { titulo: 'Folha amarela nem sempre é sede', p1: 'Terra encharcada? Espere secar.', p2: 'Vaso sem furo? Troque de vaso.', p3: 'Pouca luz? Chegue perto da janela.' }, leg: 'A folha amarelou e você correu para regar? Olhe a terra primeiro.\n\nNa dúvida, me mande uma foto da planta inteira e do vaso. Eu digo por onde começar.' },
  { grupo: 'Aproxima', modelo: 'cliente', nome: 'Frase do cliente', leg: 'Receber uma mensagem assim faz o dia.\n\nObrigada, [nome], pela confiança. O jardim completou [tempo] e continua lindo.\n\n(Peça autorização antes de postar.)' },
  { grupo: 'Ensina', modelo: 'planta', tema: 'verde', nome: 'Planta da semana: espada', v: { titulo: 'Espada-de-são-jorge', luz: 'Do sol à meia-sombra', rega: 'Pouca. Deixe a terra secar', onde: 'Varanda, corredor e entrada' }, fotos: [{ ...C('espada'), py: 12 }], leg: 'Para quem esquece de regar, a espada-de-são-jorge é uma boa primeira planta.\n\nUm cuidado: ela é tóxica se for mastigada. Deixe longe de cachorro, gato e criança pequena.\n\nVocê tem uma em casa?' },
  { grupo: 'Mostra o trabalho', modelo: 'dividido', nome: 'Uma manhã de trabalho', leg: 'Começou às [hora] e terminou às [hora].\n\nO cliente recebeu o jardim montado, o nome de cada planta e como cuidar.\n\nQuer ver o seu espaço assim? O WhatsApp está no perfil.' },
  { grupo: 'Ensina', modelo: 'dica', tema: 'creme', nome: 'Prepare para a seca', v: { titulo: 'Prepare o jardim para a seca', p1: 'Cubra a terra com casca de pinus.', p2: 'Regue cedo, antes do sol forte.', p3: 'Junte os vasos para guardar umidade.' }, leg: 'Em Montes Claros quase não chove de abril a setembro. O jardim sente.\n\nEstes três cuidados ajudam a gastar menos água e a perder menos planta.\n\nSe preferir, eu preparo o jardim com você. Chame no WhatsApp.' },
  { grupo: 'Vende', modelo: 'servico', tema: 'barro', nome: 'Jardim cuidado', v: { titulo: 'Jardim cuidado', apoio: 'Uma vez por mês eu volto para podar, adubar, limpar e ver o que cada planta precisa.' }, fotos: [{ ...C('canteiro'), py: 100 }], leg: 'Jardim bonito no primeiro dia é fácil. O segredo é continuar.\n\nNo cuidado mensal, eu volto todo mês para podar, adubar e limpar. Entre as visitas, você tira dúvidas pelo WhatsApp.\n\nTenho [número] vagas para este mês.' },
];
const STORIES = [
  { modelo: 'storyPergunta', nome: 'Abra conversa', dica: 'Coloque a figurinha de perguntas. Responda todo mundo no direct.' },
  { modelo: 'storyPergunta', tema: 'verde', nome: 'Enquete rápida', v: { titulo: 'Sua varanda pega sol de manhã ou à tarde?', apoio: 'Vote aqui embaixo.' }, dica: 'Use a figurinha de enquete. Quem votar recebe uma dica de planta no direct.' },
  { modelo: 'storyFoto', nome: 'Bastidor', dica: 'Foto com a mão na terra. Marque a loja onde comprou o material.' },
  { modelo: 'storyCopa', nome: 'Antes e depois', dica: 'Marque o cliente. Se ele repostar, os amigos dele veem o seu trabalho.' },
  { modelo: 'storyAgenda', nome: 'Agenda aberta', dica: 'Só os dias que estão livres de verdade. Poste no domingo ou na segunda.' },
  { modelo: 'storyPergunta', tema: 'areia', nome: 'Consultório de plantas', v: { titulo: 'Sua planta está triste?', apoio: 'Mande uma foto no direct. Respondo três hoje.' }, dica: 'Uma vez por mês. Mostra que você sabe e traz gente nova para a conversa.' },
];
const VIDEOS = [
  { nome: 'Antes e depois', dur: '15 segundos', capa: 'De terra seca a canteiro', cenas: ['3 s: o canto vazio, com a câmera parada', '8 s: quatro cortes rápidos de você montando', '4 s: o canto pronto, andando devagar'], fala: 'Sem fala. Na tela: "Este canto estava assim. Uma manhã depois."' },
  { nome: 'O teste do dedo', dur: '20 segundos', capa: 'Sua planta quer água?', cenas: ['3 s: rosto na câmera, fazendo a pergunta', '10 s: dedo na terra seca e depois na úmida', '7 s: regando até a água sair embaixo'], fala: '"Antes de regar, faça isto. Enfie o dedo na terra. Saiu seco, regue. Saiu úmido, espere."' },
  { nome: 'Um vaso do zero', dur: '30 segundos', capa: 'Como montar um vaso', cenas: ['3 s: o vaso pronto, para dar vontade', '20 s: argila, manta, substrato e planta, um corte para cada', '7 s: a rega e o vaso no lugar'], fala: '"Argila no fundo, para a água correr. Manta por cima. Substrato. E só então a planta."' },
  { nome: 'Três erros na varanda', dur: '30 segundos', capa: 'Três erros que matam plantas', cenas: ['3 s: uma planta seca', '21 s: um erro por vez, com a solução', '6 s: uma varanda bonita'], fala: '"Vaso sem furo. Regar sem olhar a terra. E planta de sombra no sol da tarde."' },
  { nome: 'Como é a visita', dur: '30 segundos', capa: 'Como funciona a visita', cenas: ['5 s: você chegando no portão', '15 s: medindo, olhando a luz e anotando', '10 s: o plano aberto no celular'], fala: '"Eu vejo a luz, meço e pergunto como é a sua rotina. Depois você recebe um plano com tudo."' },
  { nome: 'Uma manhã comigo', dur: '30 segundos', capa: 'Uma manhã comigo', cenas: ['5 s: a bolsa de ferramentas', '20 s: caminho, loja e montagem', '5 s: o resultado e um sorriso'], fala: 'Grave a voz depois: conte o que foi difícil naquele dia e como resolveu.' },
];
const KIT = [
  { arq: 'destaque-trabalhos', nome: 'Trabalhos', modelo: 'destaque', tema: 'verde' },
  { arq: 'destaque-plantas', nome: 'Plantas', modelo: 'destaque', tema: 'areia', fotos: [{ src: `${ARTE}vaso-conico.svg` }] },
  { arq: 'destaque-dicas', nome: 'Dicas', modelo: 'destaque', tema: 'barro', fotos: [{ src: `${ARTE}vaso-cilindro.svg` }] },
  { arq: 'destaque-servicos', nome: 'Serviços', modelo: 'destaque', tema: 'verde', fotos: [{ src: `${ARTE}vaso-bojudo.svg` }] },
  { arq: 'destaque-clientes', nome: 'Clientes', modelo: 'destaque', tema: 'creme', fotos: [{ src: `${ARTE}simbolo-verde.svg` }] },
  { arq: 'whatsapp-capa', nome: 'Capa do WhatsApp', modelo: 'capaZap' },
  { arq: 'catalogo-visita', nome: 'Visita com plano', modelo: 'catalogo', v: { titulo: 'Visita com plano' }, fotos: [C('entrada')] },
  { arq: 'catalogo-cantinho', nome: 'Cantinho pronto', modelo: 'catalogo', tema: 'barro' },
  { arq: 'catalogo-cuidado', nome: 'Jardim cuidado', modelo: 'catalogo', tema: 'creme', v: { titulo: 'Jardim cuidado' }, fotos: [{ ...C('canteiro'), py: 100 }] },
  { arq: 'post-dica-agua', nome: 'Sua planta quer água?', ...POSTS[1], pronto: 1 },
  { arq: 'post-dica-folha-amarela', nome: 'Folha amarela', ...POSTS[6], pronto: 1 },
  { arq: 'post-dica-seca', nome: 'Prepare para a seca', ...POSTS[10], pronto: 1 },
  { arq: 'story-pergunta', nome: 'Abra conversa', ...STORIES[0], pronto: 1 },
  { arq: 'story-enquete', nome: 'Enquete rápida', ...STORIES[1], pronto: 1 },
  { arq: 'story-consultorio', nome: 'Consultório de plantas', ...STORIES[5], pronto: 1 },
];

/* ---------- Copiar ---------- */
const aviso = $('aviso');
let some;
function avisa(t) { aviso.textContent = t; clearTimeout(some); some = setTimeout(() => { aviso.textContent = ''; }, 2600); }
async function copia(t, alvo) {
  try { await navigator.clipboard.writeText(t); avisa('Texto copiado'); }
  catch { if (alvo) getSelection().selectAllChildren(alvo); avisa('Texto selecionado, agora copie'); }
}
document.querySelectorAll('.copia').forEach((p) => {
  const b = el('button', { type: 'button', className: 'botao segundo menor', textContent: 'Copiar' });
  b.addEventListener('click', () => copia(p.innerText, p));
  p.after(b);
});

/* ---------- Miniaturas: só desenha quando aparecem ---------- */
const olho = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { olho.unobserve(e.target); desenha(e.target, e.target.arte, e.target.larg); } }), { rootMargin: '500px' });
function mini(arte, larg = 480) {
  const [w, h] = MODELOS[arte.modelo].t, t = el('canvas', { width: larg, height: larg * h / w });
  t.setAttribute('aria-hidden', 'true');
  t.arte = arte; t.larg = larg; olho.observe(t);
  return t;
}
const editar = (arte, rotulo = 'Editar esta arte') => { const b = el('button', { type: 'button', className: 'botao menor', textContent: rotulo }); b.addEventListener('click', () => abre(arte)); return b; };

document.querySelectorAll('[data-mini]').forEach((d) => { const [lista, i] = d.dataset.mini.split(':'); d.append(mini({ POSTS, STORIES, KIT }[lista][i], +d.dataset.larg || 480)); });
[0, 1, 5, 4, 3, 2, 6, 9, 7].forEach((i) => {
  const b = el('button', { type: 'button' }, mini(POSTS[i], 300));
  b.setAttribute('aria-label', `Editar: ${POSTS[i].nome}`);
  b.addEventListener('click', () => abre(POSTS[i]));
  $('grade').append(b);
});
const baixaKit = (k) => { const a = el('a', { href: `${ARTE}${k.arq}.png`, download: `${k.arq}.png`, textContent: 'Baixar' }); a.setAttribute('aria-label', `Baixar ${k.nome}`); return a; };
KIT.forEach((k) => {
  const onde = k.modelo === 'destaque' ? 'kit-destaques' : k.pronto ? 'kit-prontas' : 'kit-zap';
  const img = el('img', { src: `${ARTE}${k.arq}.png`, alt: '', loading: 'lazy' });
  $(onde).append(el('figure', { className: k.modelo }, img, el('figcaption', {}, el('strong', { textContent: k.nome }), baixaKit(k))));
});
POSTS.forEach((p) => {
  const leg = el('p', { className: 'legenda', textContent: p.leg }), cop = el('button', { type: 'button', className: 'botao segundo menor', textContent: 'Copiar legenda' });
  cop.addEventListener('click', () => copia(p.leg, leg));
  $('posts').append(el('article', { className: 'ideia' }, mini(p), el('div', {}, el('p', { className: 'fina', textContent: p.grupo }), el('h4', { textContent: p.nome }),
    el('details', {}, el('summary', { textContent: 'Ver legenda' }), leg), el('div', { className: 'acoes' }, editar(p), cop))));
});
STORIES.forEach((p) => $('stories').append(el('article', { className: 'ideia' }, mini(p), el('div', {}, el('h4', { textContent: p.nome }), el('p', { textContent: p.dica }), el('div', { className: 'acoes' }, editar(p, 'Editar'))))));
VIDEOS.forEach((p) => $('roteiros').append(el('details', { className: 'roteiro' }, el('summary', {}, el('strong', { textContent: p.nome }), ` ${p.dur}`),
  el('div', {}, el('ol', { className: 'lista' }, ...p.cenas.map((c) => el('li', { textContent: c }))), el('p', { textContent: p.fala }), editar({ modelo: 'video', v: { titulo: p.capa } }, 'Fazer a capa')))));

/* ---------- Editor ---------- */
const est = { modelo: 'copa', tema: 'creme', v: {}, fotos: [] };
let fila = Promise.resolve(), pede = 0;
function pinta() {
  const n = ++pede;
  fila = fila.then(async () => { if (n === pede) await desenha($('tela'), est, 720); }).catch(() => avisa('Não consegui desenhar. Tente outra foto.'));
}
for (const [id, m] of Object.entries(MODELOS)) {
  if (m.oculto) continue;
  const i = el('input', { type: 'radio', name: 'modelo', value: id });
  $('modelos').append(el('label', {}, i, mini({ modelo: id }, 200), el('span', { textContent: `${m.tipo}: ${m.nome}` })));
}
for (const [id, t] of Object.entries(TEMAS)) $('temas').append(el('label', {}, el('input', { type: 'radio', name: 'tema', value: id }), el('span', { textContent: t.nome })));
async function reduz(arq) {
  const url = URL.createObjectURL(arq), img = new Image();
  img.src = url;
  try { await img.decode(); } catch { URL.revokeObjectURL(url); throw new Error('foto'); }
  const k = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight)), t = el('canvas', { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
  t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
  URL.revokeObjectURL(url);
  return t;
}
function montaCampos() {
  const m = MODELOS[est.modelo], cx = $('campos');
  cx.replaceChildren();
  m.fotos.forEach(([nome], i) => {
    const ent = el('input', { type: 'file', accept: 'image/*' }), ajuste = el('div', { className: 'ajuste', hidden: !est.fotos[i]?.img });
    ent.addEventListener('change', async () => {
      if (!ent.files[0]) return;
      try { est.fotos[i] = { img: await reduz(ent.files[0]), zoom: 1, px: 50, py: 50 }; } catch { avisa('Esta foto não abriu. Tente outra.'); return; }
      ajuste.hidden = false; ajuste.querySelectorAll('input').forEach((x) => { x.value = x.dataset.k === 'zoom' ? 1 : 50; }); pinta();
    });
    [['zoom', 'Aproximar', 1, 3, .02], ['px', 'Para os lados', 0, 100, 1], ['py', 'Para cima e para baixo', 0, 100, 1]].forEach(([k, rot, min, max, step]) => {
      const x = el('input', { type: 'range', min, max, step }); x.value = est.fotos[i]?.[k] ?? (k === 'zoom' ? 1 : 50); x.dataset.k = k;
      x.addEventListener('input', () => { est.fotos[i][k] = +x.value; pinta(); });
      ajuste.append(el('label', {}, rot, x));
    });
    cx.append(el('div', { className: 'campo-foto' }, el('label', { className: 'campo' }, nome === 'Foto' ? 'Sua foto' : `Foto: ${nome.toLowerCase()}`, ent), ajuste));
  });
  m.campos.forEach((f) => {
    const x = f.linhas > 1 ? el('textarea', { rows: Math.min(f.linhas, 3) }) : el('input', { type: 'text' });
    x.value = est.v[f.id] ?? f.v;
    x.addEventListener('input', () => { est.v[f.id] = x.value; pinta(); });
    cx.append(el('label', { className: 'campo' }, f.rotulo, x));
  });
  document.querySelectorAll('[name=modelo]').forEach((r) => { r.checked = r.value === est.modelo; });
  document.querySelectorAll('[name=tema]').forEach((r) => { r.checked = r.value === est.tema; });
  $('tamanho').textContent = `${m.t[0]} × ${m.t[1]} px`;
  $('tela').setAttribute('aria-label', `Prévia: ${m.nome}`);
}
function abre(arte, rola = true) {
  const minhas = est.fotos.filter((f) => f?.img);
  Object.assign(est, { modelo: arte.modelo, tema: arte.tema || MODELOS[arte.modelo].tema, v: { ...arte.v }, fotos: MODELOS[arte.modelo].fotos.map((_, i) => minhas[i] || (arte.fotos?.[i] && { ...arte.fotos[i] })) });
  montaCampos(); pinta();
  const alvo = document.querySelector('[name=modelo]:checked')?.parentElement, faixa = $('modelos');
  if (alvo) faixa.scrollLeft = alvo.offsetLeft - faixa.offsetLeft - 20;
  if (rola) $('criar').scrollIntoView();
}
$('modelos').addEventListener('change', (e) => abre({ modelo: e.target.value }, false));
$('temas').addEventListener('change', (e) => { est.tema = e.target.value; pinta(); });
$('editor').addEventListener('submit', (e) => e.preventDefault());
async function arquivo() {
  await fila;
  const t = await desenha(document.createElement('canvas'), est);
  const b = await new Promise((ok) => t.toBlob(ok, 'image/jpeg', .94));
  return new File([b], `claudia-nobre-${est.modelo.toLowerCase()}.jpg`, { type: 'image/jpeg' });
}
$('baixar').addEventListener('click', async () => {
  const f = await arquivo(), a = el('a', { href: URL.createObjectURL(f), download: f.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  avisa('Imagem baixada');
});
try { $('enviar').hidden = !navigator.canShare?.({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch { /* sem compartilhamento */ }
$('enviar').addEventListener('click', async () => { try { await navigator.share({ files: [await arquivo()] }); } catch (e) { if (e.name !== 'AbortError') avisa('Não deu para compartilhar. Use Baixar.'); } });
abre({ modelo: 'copa' }, false);

/* ---------- Link do WhatsApp: o número não sai do aparelho ---------- */
$('numero').addEventListener('input', () => {
  let n = $('numero').value.replace(/\D/g, '');
  if (n.length === 10 || n.length === 11) n = '55' + n;
  const ok = n.length === 12 || n.length === 13;
  $('link-zap').textContent = ok ? `https://wa.me/${n}?text=${encodeURIComponent('Oi, Cláudia! Vi o seu Instagram e quero saber da visita.')}` : 'O link aparece aqui.';
  $('copia-link').disabled = !ok;
});
$('copia-link').addEventListener('click', () => copia($('link-zap').textContent, $('link-zap')));
