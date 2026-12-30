/* ---------- direto: clicar no próprio texto para mudar, sem abrir formulário ---------- */
// Enter ou clicar fora guarda, Esc desiste, vazio não apaga o que havia (menos nas anotações).
IC.opc = 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4';
const ED = {
  con: ['Nome do concurso', 80, (i, v) => put('cfg', { cons: { [i]: { n: v } } }), i => cfg().cons[i].n],
  dis: ['Nome da matéria', 90, (i, v) => put('disc', { m: { [i]: { n: v } } }), i => disc()[i].n],
  est: ['Nome do estudo', 90, (i, v) => put('est', { m: { [i]: { n: v } } }), i => est()[i].n],
  ent: ['O que vou entregar no fim', 160, (i, v) => put('est', { m: { [i]: { f: v } } }), i => est()[i].f, { vazio: 1 }],
  not: ['Anotações', 6000, (i, v) => put('est', { m: { [i]: { o: v } } }), i => est()[i].o, { vazio: 1, lon: 1 }],
  eta: ['Etapa', 200, (i, v) => { const [e, k] = i.split('/'), m = clone(est()[e].m); m[k][0] = v; put('est', { m: { [e]: { m } } }) }, i => { const [e, k] = i.split('/'); return est()[e].m[k][0] }]
};
const edt = (k, i, tx) => { const v = ED[k][3](i) || ''; return `<button class="edt ${ED[k][4]?.lon ? 'lon' : ''} ${v ? '' : 'vz'}" data-a="edt" data-k="${k}" data-i="${h(i)}" aria-label="${v ? `${ED[k][0]}: ${h(v)}. Mudar` : h(tx)}"><span>${h(v || tx)}</span>${ic('edit')}</button>` };
Object.assign(A, {
  edt: (d, b) => { const [lab, max, grava, ler, o = {}] = ED[d.k], v0 = ler(d.i) || '', x = document.createElement(o.lon ? 'textarea' : 'input'); let fim = 0; x.className = 'edi' + (o.lon ? ' lon' : ''); x.value = v0; x.maxLength = max; x.setAttribute('aria-label', lab); x.enterKeyHint = o.lon ? 'enter' : 'done';
    const alt = () => { if (o.lon) { x.style.height = 'auto'; x.style.height = x.scrollHeight + 4 + 'px' } };
    const sai = (ok, foco) => { if (fim) return; fim = 1; const v = x.value.trim(), muda = ok && v !== v0 && (v || o.vazio); if (muda) undoable(() => { grava(d.i, v); toast(v ? 'Guardado.' : 'Apagado.') }); if (x.isConnected) { if (muda) b.querySelector('span').textContent = v || v0; x.replaceWith(b); if (foco) b.focus({ preventScroll: true }) } setTimeout(soft, foco ? 0 : 220) };
    x.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sai(0, 1) } else if (e.key === 'Enter' && (!o.lon || e.ctrlKey || e.metaKey)) { e.preventDefault(); sai(1, 1) } };
    x.onblur = () => sai(1); x.oninput = alt; b.replaceWith(x); alt(); x.focus(); o.lon ? x.setSelectionRange(v0.length, v0.length) : x.select(); return 1 },
  // Cartão inteiro clicável. O lápis e os botões de dentro continuam valendo, e selecionar texto não abre nada.
  cl: (d, b) => { const t = window.event?.target; if (String(getSelection()) || t?.closest?.('a,button,label,input,select,textarea')) return 1; return A[d.k](d, b) },
  conDt: () => { const c = con(); open(`<h2>Dia da prova</h2><label>Dia${dateI('fim', c.nd ? '' : c.fim)}</label><p class="sm mut">Deixe vazio se ainda não souber. Depois de mudar, use Redistribuir o que falta.</p>${foot('Salvar')}`, o => saveCon(conO(c, { fim: o.fim }))); return 1 },
  conHr: () => { const c = con(); open(`<h2>Horas por dia</h2><label>Quantas horas você estuda por dia<input type="number" name="h" min="0.5" max="14" step="0.5" required value="${c.h || 4}"></label><p class="sm mut">Depois de mudar, use Redistribuir o que falta.</p>${foot('Salvar')}`, o => saveCon(conO(c, { h: o.h }))); return 1 },
  addEt: (d, b) => novo(b.previousElementSibling), addTo: (d, b) => novo(b.previousElementSibling)
});
const conO = (c, m) => ({ n: c.n || '', banca: c.banca || '', ini: c.ini, fim: c.nd ? '' : c.fim, h: c.h, max: c.max, red: c.red === 0 ? 0 : 1, ...m });
// Campo no fim da lista: escreve, Enter, e o cursor fica pronto para o próximo.
const nvC = (k, i, tx) => `<div class="nvc"><input id="nv-${k}" data-nv="${k}" data-i="${i}" maxlength="${k === 'addEt' ? 200 : 400}" placeholder="${tx}" aria-label="${tx}" enterkeyhint="done"><button class="b" data-a="${k}">Adicionar</button></div>`;
const novo = x => { const v = x.value.trim(), i = x.dataset.i; if (!v) { x.focus(); return 1 } if (x.dataset.nv === 'addEt') put('est', { m: { [i]: { m: [...clone(est()[i].m || []), [v, 0]] } } }); else put('top', { m: { [uid()]: { co: cfg().cur, d: i, i: 'M', s: 0, k: MET[1], w: today(), n: v, o: 500 } } }); x.value = ''; x.blur(); render(); const y = document.getElementById(x.id); if (y) { y.focus({ preventScroll: true }); y.scrollIntoView({ block: 'nearest' }) } toast(x.dataset.nv === 'addEt' ? 'Etapa adicionada.' : 'Assunto adicionado para hoje. Clique nele para mudar o dia.'); return 1 };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.dataset?.nv) { e.preventDefault(); novo(e.target) } });
