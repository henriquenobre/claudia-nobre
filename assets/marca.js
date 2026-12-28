/* Troca a cor dos arquivos para baixar */
const arquivos = document.querySelector('.arquivos');
document.getElementById('cor-arquivo').addEventListener('change', (e) => {
  const cor = e.target.value;
  arquivos.dataset.cor = cor;
  arquivos.querySelectorAll('[data-versao]').forEach((c) => {
    // o selo creme já traz o próprio fundo
    const base = `assets/marca/claudia-nobre-${c.dataset.versao}-${cor}`;
    c.querySelector('img').src = `${base}.svg`;
    c.querySelectorAll('.formatos a').forEach((a) => { a.href = `${base}.${a.textContent.trim().toLowerCase()}`; });
  });
});
/* Copia o código da cor */
const aviso = document.getElementById('aviso');
let some;
document.querySelectorAll('.cor').forEach((b) => b.addEventListener('click', async () => {
  const hex = b.querySelector('code').textContent;
  try { await navigator.clipboard.writeText(hex); aviso.textContent = `${hex} copiado`; } catch { aviso.textContent = `Copie o código: ${hex}`; }
  clearTimeout(some); some = setTimeout(() => { aviso.textContent = ''; }, 2500);
}));
