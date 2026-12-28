/* ---------- trilha pelos livros, conjugação e tabelas ---------- */
const CRS = { g: ['Genki', 23, 'N5 e N4'], m: ['Minna no Nihongo', 50, 'N5 e N4'], t: ['Tobira', 15, 'N3'], c: ['Minna intermediário', 24, 'N3 e N2'] };
const bookDecks = () => !JD?.lv ? [] : Object.keys(CRS).flatMap(k => JD.lv[k].map(([t, w, c, g], i) => ({ id: 'B' + k + '-' + (i + 1), lvl: -1, k: 'b', crs: k, no: i + 1, w, c, g, theme: `${CRS[k][0]}, lição ${i + 1}`, title: t, ids: [...w, ...c, ...g] })));
// Mistura palavras, kanji e gramática dentro da lição.
const mixL = d => { const w = [...d.w], c = [...d.c], g = [...d.g], o = []; while (w.length || c.length || g.length) o.push(...w.splice(0, 5), ...c.splice(0, 2), ...g.splice(0, 1)); return o };
// Lição atual do curso: a primeira ainda não concluída. A mesma regra vale em Hoje, no curso e no progresso.
const lsOk = (k, n) => !!map('mat')[k + '-' + n];
const crsNow = () => { const k = cfg().crs; if (!k || !JD) return null; return jaDecks().find(d => d.crs === k && d.no >= (cfg().crsL || 1) && !lsOk(k, d.no)) || null };

/* página do curso */
const bookV = k => { const D = jaDecks().filter(d => d.crs === k), m = map('mat'), n = U.bl, on = cfg().crs === k;
  if (n) return lesV(D[n - 1], k, n);
  const cur = on && crsNow()?.no;
  return `${crumb([['Japonês', 'idiomas/ja/aprender'], [CRS[k][0]]])}<div class="row sp"><h1>${CRS[k][0]}</h1>${on ? '<span class="tag B">Seu curso</span>' : `<button class="b p" data-a="follow" data-i="${k}" data-n="1">Seguir este curso</button>`}</div><div><p class="mut">${on ? 'Os cartões novos vêm na ordem deste curso.' : `Você pode abrir qualquer lição. Seu curso hoje é ${h(trilho().n)}, e é dele que vêm os cartões novos.`}</p></div>
  <div class="lst cl2">${D.map(d => { const p = prog('ja', d); return `<button class="gl" data-a="bl" data-i="${d.no}"><span class="num" style="width:34px;font-size:22px;font-weight:600;color:${m[k + '-' + d.no] ? 'var(--good)' : 'var(--idi)'}">${d.no}</span><span style="flex:1;min-width:150px"><b>${h(d.title)}</b><span class="mut sm" style="display:block">${d.w.length} palavras, ${d.c.length} kanji${d.g.length ? ', ' + pl(d.g.length, 'ponto de gramática', 'pontos de gramática') : ''}${(([a, b]) => a ? `, livro ${a} de ${b}` : '')(lvN(k, d.no))}</span></span>${m[k + '-' + d.no] ? '<span class="tag B">Concluída</span>' : cur === d.no ? '<span class="tag" style="--c:var(--idi)">Lição atual</span>' : p.n ? `<span class="tag">${Math.round(p.p)}%</span>` : ''}</button>` }).join('')}</div>` };
/* conjugação */
const KR = { う: 'わいえおって', く: 'かきけこいて', ぐ: 'がぎげごいで', す: 'さしせそして', つ: 'たちてとって', ぬ: 'なにねのんで', ぶ: 'ばびべぼんで', む: 'まみめもんで', る: 'られっ' };
const FM = ['Educado', 'Negativo', 'Forma て', 'Passado', 'Potencial', 'Passiva', 'Causativa', 'Condicional', 'Volitiva', 'Imperativo'];
function conj(f, y, v) {
  const go = w => {
    if (v === 's' || /する$/.test(w)) { const s = w.replace(/する$/, ''); return ['します', 'しない', 'して', 'した', 'できる', 'される', 'させる', 'すれば', 'しよう', 'しろ'].map(x => s + x) }
    if (v === 'k') { const K = /来/.test(w), s = w.replace(/(来|く)る$/, ''); return ['きます', 'こない', 'きて', 'きた', 'こられる', 'こられる', 'こさせる', 'くれば', 'こよう', 'こい'].map(x => s + (K ? '来' + x.slice(1) : x)) }
    const s = w.slice(0, -1), e = w.slice(-1);
    if (v === '1') return ['ます', 'ない', 'て', 'た', 'られる', 'られる', 'させる', 'れば', 'よう', 'ろ'].map(x => s + x);
    let [a, i, u, o, te] = e === 'る' ? ['ら', 'り', 'れ', 'ろ', 'って'] : [KR[e][0], KR[e][1], KR[e][2], KR[e][3], KR[e].slice(4)]; if (/(行|い)く$/.test(w) && /^(行く|いく)$/.test(w)) te = 'って'; if (/(いらっしゃ|おっしゃ|くださ|なさ|ござ)る$/.test(w)) i = 'い';
    return [s + i + 'ます', /^(ある|有る|在る)$/.test(w) ? 'ない' : s + a + 'ない', s + te, s + te.replace('て', 'た').replace('で', 'だ'), s + u + 'る', s + a + 'れる', s + a + 'せる', s + u + 'ば', s + o + 'う', s + u];
  };
  const A = go(f), B = y && y !== f ? go(y) : A; return A.map((x, i) => [x, B[i]]);
}
const vk = c => JD?.lv.v[c.id], stat = c => /^(ある|有る|在る|できる|出来る|分かる|要る|いらっしゃる|おっしゃる|くださる|下さる|なさる|見える|聞こえる)$/.test(c.f);
const conjT = c => { const L = conj(c.f, HI(c.y || c.f), vk(c)); return `<details><summary><b>Conjugação</b><span class="mut sm">${{ 1: 'grupo 2', 5: 'grupo 1', s: 'irregular', k: 'irregular' }[vk(c)]}</span></summary><div class="two2">${L.map(([a, b], i) => stat(c) && i > 3 && i !== 7 ? '' : `<div><span class="mut sm">${FM[i]}</span><br><b class="jp" lang="ja" style="font-size:18px">${h(a)}</b>${a !== b ? ` <span class="jp mut sm" lang="ja">${h(b)}</span>` : ''}</div>`).join('')}</div></details>` };
const makeQ0 = makeQ;
makeQ = (m, n, dk) => { if (m !== 'con') return makeQ0(m, n, dk); const s = srs('ja'), V = jaDecks().filter(d => dk ? d.id === dk : n ? d.lvl === n && d.k === 'w' : d.lvl === 0).flatMap(d => d.cards).filter(c => vk(c) && (U.qs !== 'meus' || dk || s[c.id]));
  return shuf([...V, ...V, ...V]).slice(0, 15).map(c => { const y = HI(c.y || c.f), v = vk(c), L = conj(c.f, y, v), I = stat(c) ? [0, 1, 2, 3, 7] : n === 5 || !n ? [0, 1, 2, 3] : [...Array(10).keys()], i = I[Math.floor(Math.random() * I.length)], r = L[i][0], alt = v === '5' || v === '1' ? (() => { try { return conj(c.f, y, v === '5' && c.f.endsWith('る') ? '1' : c.f.endsWith('る') ? '5' : v)[i][0] } catch { return r } })() : r, rest = shuf(L.map(x => x[0]).filter(x => x !== r && x !== alt)); return { c, f: c.f, sub: FM[i], jo: 1, r, o: shuf([...new Set([r, alt, ...rest])].slice(0, 4)) } }) };
const TAB = {
  'Partículas': [['は', 'assunto da frase', 'lê-se wa'], ['が', 'sujeito, o que existe ou de que se gosta', 'ねこがすき'], ['を', 'objeto da ação', 'みずをのむ'], ['に', 'hora, destino, onde algo está, para quem', '7じに、いえに'], ['で', 'onde a ação acontece, com que meio', 'いえで、でんしゃで'], ['へ', 'direção', 'lê-se e'], ['と', 'com, e (lista completa)', 'ともだちと'], ['や', 'e (lista parcial)', 'パンやたまご'], ['も', 'também', 'わたしも'], ['の', 'posse, ligação entre nomes', 'わたしのほん'], ['から', 'desde, porque', '9じから'], ['まで', 'até', '5じまで'], ['より', 'do que, na comparação', 'いぬよりねこ'], ['だけ', 'só', 'ひとつだけ'], ['しか + negativo', 'só, com sensação de pouco', '百円しかない'], ['ね', 'né, buscando concordância', 'いいですね'], ['よ', 'informação nova, ênfase', 'おいしいですよ'], ['か', 'pergunta', 'いいですか']],
  'Adjetivos': [['Tipo い, presente', 'terminam em い', '高い'], ['Tipo い, negativo', 'tira い, põe くない', '高くない'], ['Tipo い, passado', 'tira い, põe かった', '高かった'], ['Tipo い, passado negativo', 'tira い, põe くなかった', '高くなかった'], ['Tipo い, ligação', 'tira い, põe くて', '高くて'], ['Tipo い, advérbio', 'tira い, põe く', '高く'], ['いい, a exceção', 'usa よ em tudo, menos no presente', 'よくない、よかった'], ['Tipo な, antes de nome', 'põe な', '静かな町'], ['Tipo な, negativo', 'põe じゃない', '静かじゃない'], ['Tipo な, passado', 'põe だった', '静かだった'], ['Tipo な, ligação', 'põe で', '静かで'], ['Tipo な, advérbio', 'põe に', '静かに']],
  'Verbos especiais de respeito': [['行く、来る、いる', 'respeitoso: いらっしゃる', 'humilde: 参る、おる'], ['食べる、飲む', 'respeitoso: 召し上がる', 'humilde: いただく'], ['言う', 'respeitoso: おっしゃる', 'humilde: 申す'], ['する', 'respeitoso: なさる', 'humilde: 致す'], ['見る', 'respeitoso: ご覧になる', 'humilde: 拝見する'], ['知っている', 'respeitoso: ご存じだ', 'humilde: 存じている'], ['会う', 'respeitoso: お会いになる', 'humilde: お目にかかる'], ['聞く、訪ねる', 'respeitoso: お聞きになる', 'humilde: 伺う'], ['くれる', 'respeitoso: くださる', ''], ['もらう', '', 'humilde: いただく'], ['あげる', '', 'humilde: 差し上げる']]
};
LT.tab = () => `<div>${Object.entries(TAB).map(([t, L]) => `<details><summary><b>${t}</b><span class="mut sm">${L.length}</span></summary><div>${L.map(r => `<div class="hb" style="grid-template-columns:minmax(90px,1fr) minmax(0,1.6fr) minmax(0,1.2fr);border-top:1px solid var(--line)"><b class="jp">${r[0]}</b><span class="jp" style="font-family:inherit">${r[1]}</span><span class="jp">${r[2]}</span></div>`).join('')}</div></details>`).join('')}</div>`;

Object.assign(A, {
  book: e => { U.lt = 'linha'; U.ld = null; U.tb = e.i || null; U.bl = 0 }, bl: e => { U.bl = +e.i; U.pst = 'aula'; U.xq = null },
  follow: e => { put('cfg', { crs: e.i, crsL: +e.n || 1 }); toast('Seu curso agora é ' + CRS[e.i][0] + '. Os cartões novos seguem a ordem dele.') }
});
const setL0 = A.setLvl; A.setLvl = e => { put('cfg', { crs: '' }); setL0(e) };
