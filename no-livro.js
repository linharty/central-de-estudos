/* ---------- No livro: o que fazer nos livros da pessoa em cada lição, com página, nota e erros para revisão ---------- */
const sq = (a, n, s) => [...Array(n).keys()].map(i => a + i * s);
// Página do PDF em que cada parte começa. O último número é o fim da última lição.
const PGS = {
  g1: [38, 58, 84, 102, 128, 146, 166, 186, 208, 228, 250, 266], g1r: [290, 294, 298, 302, 306, 312, 318, 323, 328, 334, 340, 346], g2: [26, 50, 74, 96, 118, 140, 164, 184, 208, 230, 252], g2r: [276, 283, 288, 295, 301, 308, 315, 323, 330, 336, 342],
  w1: [13, 20, 27, 36, 45, 54, 64, 73, 82, 91, 100, 106], w1r: [117, 124, 129, 131, 133, 135, 137, 139, 141, 143, 145, 147], w2: [11, 21, 28, 35, 44, 51, 59, 68, 77, 86, 95], w2r: sq(109, 11, 2),
  m1: [24, 32, 40, 50, 58, 66, 74, 84, 92, 100, 108, 116, 128, 136, 144, 152, 162, 170, 178, 188, 196, 204, 214, 222, 230], m2: [22, 30, 38, 46, 54, 64, 72, 80, 88, 96, 108, 116, 124, 132, 140, 150, 158, 166, 174, 182, 192, 200, 208, 216, 224],
  p1: [33, 39, 45, 51, 57, 63, 69, 75, 81, 87, 94, 100, 106, 112, 118, 123, 129, 135, 141, 147, 153, 159, 165, 171, 177], p2: sq(24, 25, 6), j1: sq(20, 12, 14), j2: sq(25, 12, 14),
  c1: [27, 31, 34, 38, 41, 44, 48, 51, 54, 58, 62, 67], c1g: [71, 76, 79, 84, 90, 96, 101, 107, 111, 115, 120, 126], c2: [26, 34, 42, 49, 57, 64, 69, 76, 84, 91, 100, 107], c2g: [120, 125, 131, 137, 142, 147, 152, 156, 161, 165, 171, 176],
  t: [23, 47, 75, 99, 121, 149, 173, 199, 221, 245, 265, 289, 311, 337, 361], k8: [32, 45, 58, 71, 84, 97, 110, 124, 137, 151, 164, 177, 189, 201, 213]
};
const pgOf = (k, i) => { const a = PGS[k][i], b = PGS[k][i + 1]; return b ? `páginas ${a} a ${b - 1}` : `a partir da página ${a}` };
const STO = 'Os amigos da Mary|Muito prazer|Universidade Sakura|Loja de 100 ienes|Hoje é domingo|Bem-vindo de volta|O fim de semana do Takeshi|A Golden Week do Robert|Viagem a Okinawa|Ilhas dos animais|Excursão a Nara|Bazar|O gato da Sora|Odeio o cursinho|Vamos pescar|Dotonbori, Osaka|Vendo as cerejeiras|O banheiro da escola|Mary vê sumô|As férias de inverno do Uday|O irmão do Robert|O sonho da Yui|John procura apartamento|Mary com saudade de casa|As termas de Oita|O clube do Robert|A maçã e os irmãos|Fazendo pedidos em Quioto|A menina de máscara|Cultura e história de Kanazawa|Macacos da neve|Histórias do Hikoichi|O relógio do professor|História do kabuki|Ligações da Merry|O senhor Futuro|A moça da tigela na cabeça|Yokais curiosos|Yufuin|Histórias de kappa|O templo dos cães|O deus da morte|A pata do macaco|A lenda de Kibi no Makibi|A montanha dos idosos|Yanase e o Anpanman'.split('|');
const n2 = n => String(n).padStart(2, '0');
// [id, etapa do app que vem antes, título, livro, página, o que fazer, conta nota]
const guia = (k, n) => {
  if (k === 'g') { const v = n > 12 ? 2 : 1, i = n - (v === 2 ? 13 : 1), R = v === 2 ? 'II' : 'I', s = (n - 1) * 2; return [
    ['li', 'Diálogo, vocabulário e gramática', `Genki ${R}`, pgOf('g' + v, i), `Leia o diálogo ouvindo os áudios que começam com K${n2(n)}. Depois confira cada ponto de gramática com a Aula daqui.`],
    ['pr', 'Prática da lição', `Genki ${R}`, pgOf('g' + v, i), 'Fica no fim da mesma parte. Fale as respostas em voz alta.'],
    ['cg', 'Exercícios de gramática', `Caderno ${R}`, pgOf('w' + v, i), `A escuta usa os áudios W${n2(n)}. Corrija com o livro de respostas.`, 1],
    ...(n > 2 ? [['ck', 'Exercícios de kanji', `Caderno ${R}`, pgOf('w' + v + 'r', i), 'Escreva à mão. Os mesmos kanji estão na parte Kanji desta lição.', 1]] : [['ck', 'Exercícios de escrita em kana', `Caderno ${R}`, pgOf('w' + v + 'r', i), 'Escreva à mão, copiando a ordem dos traços da aba Kana.', 1]]),
    ['le', 'Leitura e escrita', `Genki ${R}`, pgOf('g' + v + 'r', i), `Leia uma vez sem parar. Depois ouça os áudios Y${n2(n)}.`],
    ['h1', `História ${n}-1: ${STO[s]}`, 'Genki Readers', '', 'Leia pelas imagens primeiro. Anote só as palavras que travarem.'], ['h2', `História ${n}-2: ${STO[s + 1]}`, 'Genki Readers', '', 'Leia ouvindo o áudio de mesmo nome.']] }
  if (k === 'm') { const v = n > 25 ? 2 : 1, i = n - (v === 2 ? 26 : 1), R = v === 2 ? 'II' : 'I'; return [
    ['pt', 'Vocabulário e gramática em português', `Shokyuu ${R} (Português)`, pgOf('p' + v, i), 'Comece por aqui. É a explicação da lição na sua língua.'],
    ['li', 'Frases, conversa e práticas A, B e C', `Shokyuu ${R}, 2ª edição`, pgOf('m' + v, i), `Ouça os áudios que começam com ${n2(n)}. Na prática C, troque as palavras e fale.`],
    ['vi', 'Vídeo da conversa', `DVD ${R}, 2ª edição`, `vídeo ${n2(n)}`, 'Assista uma vez sem texto e outra acompanhando o livro.'],
    ['ex', 'Problemas da lição', `Shokyuu ${R}, 2ª edição`, pgOf('m' + v, i), 'É a parte 問題, no fim da lição. As duas primeiras questões são de escuta.', 1],
    ['mo', 'Folha de exercícios', `Mondai ${R}`, `lição ${n}`, 'Faça um dia depois, para ver o que ficou.', 1],
    ['yo', 'Texto curto', `Shokyuu de Yomeru ${R}`, `lição ${n}`, 'Leia e responda. Usa só o que você já viu.']] }
  if (k === 't') return [
    ['li', 'Leitura principal e vocabulário', 'Tobira', pgOf('t', n - 1), `Leia por parágrafo e ouça L${n2(n)}-1. Use o dicionário daqui para as palavras novas.`],
    ['co', 'Diálogos', 'Tobira', pgOf('t', n - 1), `Ouça L${n2(n)}-2 e repita as falas.`], ['gr', 'Notas de gramática', 'Tobira', pgOf('t', n - 1), 'Ficam no fim da lição. Compare com a Aula daqui.'],
    ['ex', 'Exercícios de gramática', 'Tobira Grammar Power', `lição ${n}`, 'Marque o que errar e mande para a revisão.', 1], ['ka', 'Kanji da lição', 'Tobira, 800 kanji', pgOf('k8', n - 1), 'Leia os exemplos e escreva os que ainda não conhece.', 1]];
  const v = n > 12 ? 2 : 1, i = v === 2 ? n - 13 : n - 1, R = v === 2 ? 'II' : 'I'; return [
    ['vo', 'Vocabulário em português', `Chuukyuu ${R} (Português)`, pgOf('c' + v, i), 'Passe o olho antes de abrir o livro principal.'], ['gr', 'Gramática em português', `Chuukyuu ${R} (Português)`, pgOf('c' + v + 'g', i), 'Compare com a Aula daqui.'],
    ['li', 'Conversa e leitura', `Chuukyuu ${R}`, pgOf('j' + v, i), v === 1 ? 'Os áudios deste volume são .wma e só abrem no VLC.' : `Ouça os áudios que começam com ${n2(n)}.`], ['ex', 'Problemas da lição', `Chuukyuu ${R}`, pgOf('j' + v, i), 'Ficam no fim da lição.', 1]];
};
const lvD = key => map('livro')[key] || {};
const lvN = (k, n) => { const L = guia(k, n), d = lvD(k + '-' + n); return [L.filter(x => d[x[0]]).length, L.length] };
const livV = (k, n) => { const key = k + '-' + n, d = lvD(key), L = guia(k, n), [a, b] = lvN(k, n), E = Object.values(S['dk-livro-' + k]?.m || {}).filter(c => c.o === key);
  return `<div class="g"><h2>No seu livro</h2><p style="max-width:66ch">Abra cada parte ao lado da aula e marque o que fizer. A página é a do arquivo em PDF. Os erros que você anotar entram na revisão diária, junto com os cartões.</p>${bar(a / b * 100)}<span class="mut sm">${a} de ${b} partes feitas</span>
  <div>${L.map(([i, t, bk, pg, tx, nt]) => { const r = d['n' + i], q = rolePg(k, n, i), f = q && byRole(q[0]), sv = i === 'cg' && byRole('k' + q[0][1]), opn = (f && HAVE.f.has(f) ? `<button class="b" data-a="pdf" data-i="${f}" data-p="${q[1] || ''}" data-b="${q[2] > 0 ? q[2] : 0}" data-k="${key}">Abrir${q[1] ? '' : ' livro'}</button>` : '') + (sv && HAVE.f.has(sv) ? `<button class="b" data-a="pdf" data-i="${sv}" data-k="${key}">Respostas</button>` : ''); return `<div style="border-top:1px solid var(--line);padding:14px 0;display:grid;gap:8px"><label class="ck" style="align-items:flex-start"><input type="checkbox" data-c="lvc" data-k="${key}" data-i="${i}" ${d[i] ? 'checked' : ''}><span><b>${h(t)}</b><span style="display:block">${h(bk)}${pg ? ', ' + h(pg) : ''}</span><span class="mut sm" style="display:block">${h(tx)}</span></span></label>${nt ? `<div class="row" style="padding-inline-start:32px">${opn}${r ? `<span class="tag ${r[1] / r[0] >= .8 ? 'B' : ''}">${r[1]} de ${r[0]} certas</span>` : ''}<button class="b" data-a="lvN" data-k="${key}" data-i="${i}">${r ? 'Trocar resultado' : 'Anotar resultado'}</button></div>` : opn ? `<div class="row" style="padding-inline-start:32px">${opn}</div>` : ''}</div>` }).join('')}</div>
  <section class="g" style="gap:6px"><h3>PDFs que eu vinculei a esta aula</h3>${vinc(key)}${guia(k, n).some(([i]) => { const q = rolePg(k, n, i); return q && HAVE.f.has(byRole(q[0])) }) ? '' : '<p class="mut sm">Para abrir as partes acima aqui dentro, toque em "Adicionar o PDF do livro", no alto desta lição. Ele se liga às lições sozinho.</p>'}</section>
  <div class="row"><button class="b p" data-a="lvE" data-k="${key}">Anotar erro ou palavra nova</button>${E.length ? `<button class="b" data-a="rev" data-l="ja" data-d="dk-livro-${k}">Revisar meus erros</button>` : ''}</div>
  ${E.length ? `<section><h3>Anotados nesta lição</h3>${E.map(c => `<div class="gl"><b class="jp" lang="ja">${h(c.f)}</b><span>${h(c.m)}</span></div>`).join('')}</section>` : ''}</div>` };
PTS.push(['liv', 'No livro']);
Object.assign(A, {
  lvN: e => { const r = lvD(e.k)['n' + e.i]; open(`<h2>Resultado no livro</h2><label>Quantas questões você fez<input name="q" type="number" min="1" max="500" required value="${r?.[0] || ''}"></label><label>Quantas acertou<input name="o" type="number" min="0" max="500" required value="${r?.[1] ?? ''}"></label>${foot('Salvar resultado')}`, o => { const q = +o.q, a = Math.min(q, +o.o); put('livro', { m: { [e.k]: { ...lvD(e.k), ['n' + e.i]: [q, a], [e.i]: 1 } } }) }); return 1 },
  lvE: e => { const k = e.k[0]; open(`<h2>Anotar erro ou palavra nova</h2><label>Em japonês<input name="f" required maxlength="200" lang="ja"></label><label>Leitura em kana, se precisar<input name="y" maxlength="200" lang="ja"></label><label>Significado ou resposta certa<input name="m" required maxlength="300"></label>${foot('Mandar para a revisão')}`, o => { const D = S['dk-livro-' + k]; put('dk-livro-' + k, { l: 'ja', n: 'Meus erros: ' + CRS[k][0], t: D?.t || Date.now(), m: { [uid()]: { f: o.f.trim(), y: (o.y || '').trim(), m: o.m.trim(), o: e.k } } }); toast('Entrou na sua revisão.') }); return 1 }
});
C.lvc = (d, x) => { const v = { ...lvD(d.k) }; if (x.checked) v[d.i] = 1; else delete v[d.i]; put('livro', { m: { [d.k]: v } }) };
