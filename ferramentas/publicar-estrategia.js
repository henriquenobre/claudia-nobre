// Criptografa interno/estrategia.html e gera a página pública estrategia.html.
// A senha fica em interno/senha.txt, fora do git. Sem ela o conteúdo não abre.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const raiz = path.join(import.meta.dirname, '..');
const arqSenha = path.join(raiz, 'interno/senha.txt');
const VOLTAS = 600000;

if (!fs.existsSync(arqSenha)) {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  const s = Array.from({ length: 12 }, () => letras[crypto.randomInt(letras.length)]).join('');
  fs.writeFileSync(arqSenha, s.match(/.{4}/g).join('-') + '\n');
}
const senha = fs.readFileSync(arqSenha, 'utf8').toLowerCase().replace(/[^a-z0-9]/g, '');
if (senha.length < 12) throw new Error('Senha curta demais em interno/senha.txt');

const secoes = '<nav class="secoes" aria-label="Seções do site"><div class="miolo"><a href="index.html">Início</a><a href="marca.html">Design e logo</a><a href="divulgacao.html">Divulgação</a><a href="estrategia.html" aria-current="page">Estratégia comercial</a></div></nav>';
const pagina = fs.readFileSync(path.join(raiz, 'interno/estrategia.html'), 'utf8')
  .replaceAll('../assets/', 'assets/')
  .replaceAll('../marca.html', 'marca.html')
  .replaceAll('../divulgacao.html', 'divulgacao.html')
  .replace('<body>', () => `<body>\n${secoes}`)
  .replace('</footer>', () => `<div class="miolo" style="display:block;margin-top:1.5rem"><button class="botao claro" type="button" onclick="try{localStorage.removeItem('cn-senha')}catch{};location.replace('index.html')">Sair neste aparelho</button></div></footer>`);

const sal = crypto.randomBytes(16), iv = crypto.randomBytes(12);
const cifra = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(senha, sal, VOLTAS, 32, 'sha256'), iv);
const dados = Buffer.concat([cifra.update(pagina, 'utf8'), cifra.final(), cifra.getAuthTag()]);

fs.writeFileSync(path.join(raiz, 'estrategia.html'), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Estratégia comercial · Cláudia Nobre Jardins</title>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#1f3b2c">
<link rel="icon" href="assets/marca/claudia-nobre-reduzida-verde.svg">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700;800&family=Gloock&display=swap">
<link rel="stylesheet" href="assets/marca.css">
</head>
<body>
${secoes}
<main class="entrada">
  <h1 style="font-size:2.4rem">Estratégia comercial</h1>
  <form id="porta">
    <label class="campo">Senha<input id="senha" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required></label>
    <button class="botao" type="submit" style="justify-content:center">Abrir</button>
    <p class="erro" id="erro" role="status"></p>
  </form>
  <p class="fina">Este aparelho lembra a senha depois do primeiro acesso.</p>
</main>
<script>
(() => {
  const SAL = '${sal.toString('base64')}', IV = '${iv.toString('base64')}', DADOS = '${dados.toString('base64')}';
  const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
  const limpa = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const erro = document.getElementById('erro');
  async function abre(texto) {
    const senha = limpa(texto);
    erro.textContent = 'Abrindo…';
    let html;
    try {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
      const chave = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SAL), iterations: ${VOLTAS} }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(IV) }, chave, bytes(DADOS)));
    } catch {
      try { localStorage.removeItem('cn-senha'); } catch { /* sem armazenamento */ }
      erro.textContent = 'Senha incorreta. Confira e tente de novo.';
      return;
    }
    try { localStorage.setItem('cn-senha', senha); } catch { /* sem armazenamento */ }
    document.open(); document.write(html); document.close();
  }
  document.getElementById('porta').addEventListener('submit', (e) => { e.preventDefault(); abre(document.getElementById('senha').value); });
  // O link pronto leva a senha depois do #, parte que o navegador não envia ao servidor.
  const doLink = location.hash.startsWith('#s=') ? location.hash.slice(3) : '';
  if (doLink) history.replaceState(null, '', location.pathname);
  let salva = '';
  try { salva = localStorage.getItem('cn-senha') || ''; } catch { /* sem armazenamento */ }
  if (doLink || salva) abre(doLink || salva);
})();
</script>
</body>
</html>
`);
console.log('estrategia.html criptografada,', dados.length, 'bytes');
