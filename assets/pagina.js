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
