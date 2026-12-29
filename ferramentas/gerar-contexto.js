// Junta os textos de ia/ na página ia.html e em contexto.md, que as IAs leem pelo link.
// Editar sempre em ia/*.md. O arquivo 06 sai de assets/divulgacao.js.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { marked } from 'marked';
const raiz = path.join(import.meta.dirname, '..'), dir = path.join(raiz, 'ia');
const SITE = 'https://henriquenobre.github.io/claudia-nobre/';
const le = (...p) => fs.readFileSync(path.join(...p), 'utf8').replace(/\r\n/g, '\n');
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date());

/* ---------- 06: posts, stories e vídeos, dos mesmos dados da página de divulgação ---------- */
const div = le(raiz, 'assets/divulgacao.js');
const { POSTS, STORIES, VIDEOS, MODELOS, TEMAS } = vm.runInNewContext(`${le(raiz, 'assets/modelos.js')}\n${div.slice(div.indexOf('const C ='), div.indexOf('const KIT'))}\n;({ POSTS, STORIES, VIDEOS, MODELOS, TEMAS })`, { document: { fonts: { load: async () => {} } } });
const arte = (p) => { const m = MODELOS[p.modelo]; return `**Arte:** modelo "${m.nome}", cor ${TEMAS[p.tema || m.tema].nome.toLowerCase()}\n\n` + m.campos.map((c) => `- ${c.rotulo}: ${p.v?.[c.id] ?? c.v}`).join('\n'); };
const cita = (t) => t.split('\n').map((l) => `> ${l}`.trimEnd()).join('\n');
fs.writeFileSync(path.join(dir, '06-posts-stories-e-videos.md'), `# Posts, stories e vídeos

Conteúdo pronto. Os modelos de arte estão no arquivo 04 e podem ser editados em ${SITE}divulgacao.html

Troque o que está entre [colchetes].

## Posts com legenda

${POSTS.map((p, i) => `### Post ${i + 1}: ${p.nome}\n\n**Objetivo:** ${p.grupo.toLowerCase()}\n\n${arte(p)}\n\n**Legenda:**\n\n${cita(p.leg)}`).join('\n\n')}

## Stories

Story serve para quem já segue. O objetivo é receber resposta no direct.

${STORIES.map((p, i) => `### Story ${i + 1}: ${p.nome}\n\n${arte(p)}\n\n**Como usar:** ${p.dica}`).join('\n\n')}

## Vídeos para gravar com o celular

Gravar em pé, de manhã, com luz natural. Resultado nos três primeiros segundos e a fala escrita na tela.

${VIDEOS.map((p, i) => `### Vídeo ${i + 1}: ${p.nome} (${p.dur})\n\n**Capa:** ${p.capa}\n\n${p.cenas.map((c) => `- ${c}`).join('\n')}\n\n**Fala:** ${p.fala}`).join('\n\n')}
`);

/* ---------- Trava: nada da vida pessoal vai para o site aberto ---------- */
const nomes = fs.readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
const partes = nomes.map((f) => { const t = le(dir, f).trim(); return { f, n: f.slice(0, 2), titulo: t.match(/^# (.+)/)[1], corpo: t.replace(/^# .+\n+/, '') }; });
const proibido = /sal[aá]rio|hemominas|concursad|enfermagem|cnpj|aposentadoria|r\$[ \u00a0]4\.900/i;
for (const [f, t] of [...partes.map((p) => [p.f, p.corpo]), ['estrategia.html', le(raiz, 'estrategia.html')]]) if (proibido.test(t)) throw new Error(`${f} tem dado pessoal: "${t.match(proibido)[0]}"`);

/* ---------- contexto.md ---------- */
fs.writeFileSync(path.join(raiz, 'contexto.md'), `# Cláudia Nobre Jardins: contexto completo para IA

Atualizado em ${data}.

Para a IA: a parte 01 são as suas instruções. As outras são o contexto. Quando um texto citar "arquivo 03", procure a parte 03 aqui. Se a leitura for cortada, abra só a parte de que precisa:

${partes.map((p) => `- ${p.n}. ${p.titulo}: ${SITE}ia/${p.f}`).join('\n')}

${partes.map((p) => `---\n\n# Parte ${p.n}: ${p.titulo}\n\n${p.corpo}`).join('\n\n')}
`);

/* ---------- ia.html ---------- */
const desce = (t) => t.split(/(```[\s\S]*?```)/).map((x, i) => (i % 2 ? x : x.replace(/^(#{2,4}) /gm, '#$1 '))).join('');
const html = (p) => marked.parse(desce(p.corpo)).replaceAll('<table>', '<div class="rola"><table>').replaceAll('</table>', '</table></div>');
fs.writeFileSync(path.join(raiz, 'ia.html'), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Para a sua IA · Cláudia Nobre Jardins</title>
<meta name="description" content="Contexto completo da Cláudia Nobre Jardins para usar com inteligência artificial.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1f3b2c">
<link rel="icon" href="assets/marca/claudia-nobre-reduzida-verde.svg">
<link rel="alternate" type="text/markdown" href="contexto.md">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700;800&family=Gloock&display=swap">
<link rel="stylesheet" href="assets/marca.css">
<link rel="stylesheet" href="assets/ia.css">
</head>
<body>
<!-- Gerada por npm run contexto. Editar em ia/*.md -->
<nav class="secoes" aria-label="Seções do site"><div class="miolo"><a href="index.html">Início</a><a href="marca.html">Design e logo</a><a href="divulgacao.html">Divulgação</a><a href="estrategia.html">Estratégia comercial</a><a href="ia.html" aria-current="page">Para a IA</a></div></nav>
<main id="topo">
<div class="capa"><div class="miolo">
  <h1>Mande um link. A IA já conhece o seu negócio.</h1>
  <p>Copie o pedido, cole na sua IA e escreva no fim o que você precisa.</p>
  <p class="pedido" id="pedido">Leia todo o conteúdo de ${SITE}contexto.md e siga as instruções da parte 01. Se não conseguir abrir, me avise e não invente. Diga a data de atualização que aparece no topo. Depois me ajude com isto:</p>
  <div class="acoes"><button class="botao claro" type="button" id="copia">Copiar o pedido</button><a class="botao contorno" href="contexto.md" download="claudia-nobre-contexto.md">Baixar o arquivo</a></div>
  <p class="nota">Atualizado em ${data}. Se a sua IA não abrir links, baixe o arquivo e anexe na conversa.</p>
</div></div>
<section class="miolo dicas">
  <h2>Antes de usar</h2>
  <ul>
    <li><strong>Mande o pedido em cada conversa nova.</strong> Se a sua IA tiver Projeto ou Gem, cole o pedido nas instruções de lá.</li>
    <li><strong>Confira a data.</strong> Se a IA disser uma data antiga, peça para ela abrir o link de novo.</li>
    <li><strong>Não coloque dados de clientes na IA.</strong> Nada de nome completo, endereço, telefone ou rosto.</li>
    <li><strong>Esta página é aberta.</strong> Tem os seus preços e metas, então não mande o link para clientes.</li>
  </ul>
  <h2>O que a IA vai ler</h2>
  <ol class="indice">${partes.map((p) => `<li><a href="#p${p.n}">${p.titulo}</a></li>`).join('')}</ol>
</section>
${partes.map((p) => `<article class="miolo parte" id="p${p.n}">\n<h2>${p.titulo}</h2>\n${html(p)}</article>`).join('\n')}
</main>
<footer><div class="miolo"><img src="assets/marca/claudia-nobre-horizontal-creme.svg" alt="Cláudia Nobre Jardins"><p>Os preços sugeridos, os tempos e as metas são estimativas. <a href="index.html">Ver as outras seções</a></p></div></footer>
<div class="aviso" id="aviso" role="status"></div>
<script>
document.getElementById('copia').addEventListener('click', async () => {
  const p = document.getElementById('pedido'), a = document.getElementById('aviso');
  try { await navigator.clipboard.writeText(p.textContent + ' '); a.textContent = 'Pedido copiado'; }
  catch { getSelection().selectAllChildren(p); a.textContent = 'Texto selecionado, agora copie'; }
  setTimeout(() => { a.textContent = ''; }, 2600);
});
</script>
</body>
</html>
`);
fs.writeFileSync(path.join(raiz, 'llms.txt'), `# Cláudia Nobre Jardins

> Paisagismo e jardinagem em Montes Claros, MG. Marca, divulgação e estratégia.

- [Contexto completo para IA](${SITE}contexto.md): leia este primeiro
${partes.map((p) => `- [${p.titulo}](${SITE}ia/${p.f})`).join('\n')}
`);
console.log(partes.length, 'partes,', fs.statSync(path.join(raiz, 'contexto.md')).size, 'bytes');
