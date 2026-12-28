// Exporta as artes prontas de assets/divulgacao.js em PNG e monta o ZIP. Usa o Chrome instalado (ou CHROME=caminho).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { zipSync } from 'fflate';
const raiz = path.join(import.meta.dirname, '..'), sai = path.join(raiz, 'assets/divulgacao');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => fs.readFile(path.join(raiz, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': tipos[path.extname(q.url)] || 'application/octet-stream' }); r.end(b); }));
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms)), perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'cn-'));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
const limite = setTimeout(() => { chrome.kill(); console.error('Demorou demais'); process.exit(1); }, 55000);
try {
  let porta;
  for (let i = 0; i < 80 && !porta; i++) { await espera(150); try { porta = fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* abrindo */ } }
  const aba = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(aba.webSocketDebuggerUrl), fila = {}; let n = 0;
  await new Promise((ok) => { ws.onopen = ok; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); fila[d.id]?.(d.result); };
  const cdp = (method, params) => new Promise((ok) => { fila[++n] = ok; ws.send(JSON.stringify({ id: n, method, params })); });
  const roda = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  await cdp('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/divulgacao.html` });
  for (let i = 0; i < 60; i++) { await espera(200); if (await roda('typeof KIT !== "undefined" && document.readyState === "complete"').catch(() => 0)) break; }
  const zip = { 'instagram-foto-de-perfil.png': fs.readFileSync(path.join(raiz, 'assets/marca/claudia-nobre-foto-de-perfil.png')) };
  for (const arq of await roda('KIT.map((k) => k.arq)')) {
    const b = Buffer.from((await roda(`desenha(document.createElement('canvas'), KIT.find((k) => k.arq === '${arq}')).then((t) => t.toDataURL('image/png'))`)).split(',')[1], 'base64');
    fs.writeFileSync(path.join(sai, `${arq}.png`), b); zip[`${arq}.png`] = b;
  }
  fs.writeFileSync(path.join(sai, 'claudia-nobre-divulgacao.zip'), zipSync(zip, { level: 0, mtime: new Date(2026, 11, 28) }));
  console.log(Object.keys(zip).length, 'imagens no kit');
} finally { clearTimeout(limite); chrome.kill(); srv.close(); }
