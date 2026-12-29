/* ---------- sincronização entre aparelhos (Firebase: login por e-mail e Firestore) ----------
   Cada item (um cartão, um assunto, uma lição) leva a hora da última mudança: vale a mais recente.
   Horas e questões de estudo são somadas: cada aparelho guarda só a parte dele.
   Os códigos abaixo identificam o projeto e são públicos por natureza; quem protege os dados são o login e as regras do Firestore. */
const FB = { k: 'AIzaSyDNsC9QNifZjs0Cam8lKWZI4O6LN4RXhl0', p: 'central-de-estudos-deecf', g: '11457285154-red5lcv5c9ecdfd77c2bjr4979ba3764.apps.googleusercontent.com' };
const FBA = 'https://identitytoolkit.googleapis.com/v1/accounts:', FBT = 'https://securetoken.googleapis.com/v1/token', FBD = `projects/${FB.p}/databases/(default)/documents`, FBF = 'https://firestore.googleapis.com/v1/' + FBD;
const SEP = '\u0001', FORA = { cfg: ['timer', 'bk'] }, INTEIRO = { cfg: ['last'] }, ehLog = n => n.startsWith('log-');
let conta1 = null, Z = null, sP = null, sE = '', sT, chefe = false, sMud = 0;
const lerC = () => { try { return JSON.parse(localStorage.getItem('central-conta') || 'null') } catch { return null } };
const gravaC = c => { conta1 = c; try { c ? localStorage.setItem('central-conta', JSON.stringify(c)) : localStorage.removeItem('central-conta') } catch { } };
const novoZ = uid => ({ uid, dev: uid4(), clk: 0, cur: '', ini: 1, U: {}, rv: {}, sujo: {}, j: null, t: 0 });
const uid4 = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
const salvaZ = () => IDBG.set('sinc', clone(Z));

/* itens de um documento: { chave: valor } */
const itens = (n, d) => { const o = {}; for (const k in d) { if (FORA[n]?.includes(k)) continue; const v = d[k]; if (isO(v) && !INTEIRO[n]?.includes(k)) for (const i in v) o[k + SEP + i] = v[i]; else o[k] = v } return o };
const poe = (n, key, v) => { const [k, i] = key.split(SEP); const d = S[n] ||= {}; if (i === undefined) { if (v === undefined) delete d[k]; else d[k] = v } else if (v === undefined) { if (isO(d[k])) delete d[k][i] } else { if (!isO(d[k])) d[k] = {}; d[k][i] = v } if (v === undefined && !Object.keys(d).length) delete S[n] };
const nums1 = v => { const o = {}; if (isO(v)) for (const k in v) if (typeof v[k] === 'number' && v[k]) o[k] = v[k]; return o };
const soma = u => { const o = {}; for (const d in u) for (const k in u[d][1]) o[k] = (o[k] || 0) + u[d][1][k]; for (const k in o) if (!o[k]) delete o[k]; return o };
const mesmos = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => (a[k] || 0) === (b[k] || 0));
const hora = () => Z.clk = Math.max(Date.now(), Z.clk + 1);
// Soma à parte deste aparelho a diferença entre o que está na tela e o total conhecido.
const difLog = (n, key, v, soMais) => { const u = (Z.U[n] ||= {})[key] ||= {}, a = nums1(v), b = soma(u); if (mesmos(a, b)) return 0; const m = u[Z.dev] || [0, {}], x = { ...m[1] }; let ch = 0; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { let d = (a[k] || 0) - (b[k] || 0); if (soMais && d < 0) d = 0; if (d) { x[k] = (x[k] || 0) + d; ch = 1 } } if (ch) { u[Z.dev] = [hora(), x]; Z.sujo[n] = 1 } return ch };

/* o que mudou neste aparelho desde a última olhada */
function nota() {
  if (!Z || !ready) return 0; let ch = 0;
  // Se os dados sumiram do aparelho, isso não é uma exclusão: o que se sabe volta para a tela.
  if (!Object.keys(S).length && Object.keys(Z.U).length) { for (const n in Z.U) for (const key in Z.U[n]) mostra(n, key); gravaS(); return 0 }
  for (const n of new Set([...Object.keys(S), ...Object.keys(Z.U)])) {
    const I = itens(n, S[n] || {}), u = Z.U[n] ||= {};
    for (const key in I) { if (I[key] === undefined || I[key] === null) continue; if (ehLog(n) && key.startsWith('m' + SEP)) { if (!Z.ini) ch += difLog(n, key, I[key]); continue } const j = JSON.stringify(I[key]); if (u[key]?.[1] !== j) { u[key] = [Z.ini ? 1 : hora(), j]; Z.sujo[n] = 1; ch++ } }
    for (const key in u) if (!(key in I) || I[key] === null) { if (ehLog(n) && key.startsWith('m' + SEP)) ch += difLog(n, key, {}); else if (u[key][1] !== null) { u[key] = [hora(), null]; Z.sujo[n] = 1; ch++ } }
    if (!Object.keys(u).length) delete Z.U[n];
  }
  return ch;
}
const mostra = (n, key) => { const u = Z.U[n]?.[key]; if (!u) return; if (ehLog(n) && key.startsWith('m' + SEP)) { const t = soma(u), at = S[n]?.m?.[key.split(SEP)[1]]; poe(n, key, Object.keys(t).length ? { ...(isO(at) ? Object.fromEntries(Object.entries(at).filter(([, v]) => typeof v !== 'number')) : {}), ...t } : undefined) } else poe(n, key, u[1] === null ? undefined : JSON.parse(u[1])) };
const gravaS = () => { memo = {}; try { localStorage.setItem(LSK, JSON.stringify(S)); localStorage.setItem(LSK + '-t', Date.now()) } catch { try { localStorage.removeItem(LSK); localStorage.removeItem(LSK + '-t') } catch { } } espelho() };

/* junta o que veio da internet; devolve as chaves que mudaram aqui */
const melhor = (n, a, b) => { if (!n.startsWith('srs-') || !a || !b) return false; try { return (JSON.parse(a).r || 0) > (JSON.parse(b).r || 0) } catch { return false } };
function junta(n, R1) {
  const u = Z.U[n] ||= {}, ch = []; let falta = 0;
  for (const key in R1) { const r = R1[key], l = u[key];
    if (ehLog(n) && key.startsWith('m' + SEP)) { const x = u[key] ||= {}; let c = 0; for (const d in r) { Z.clk = Math.max(Z.clk, r[d][0]); if (!x[d] || r[d][0] > x[d][0]) { x[d] = r[d]; c = 1 } } for (const d in x) if (!r[d] || x[d][0] > r[d][0]) falta = 1; if (c) ch.push(key); continue }
    Z.clk = Math.max(Z.clk, r[0]);
    if (!l || r[0] > l[0] || (r[0] === l[0] && r[1] !== l[1] && !melhor(n, l[1], r[1]))) { if (!l || l[1] !== r[1]) ch.push(key); u[key] = r } else if (l[0] > r[0] || l[1] !== r[1]) falta = 1 }
  for (const key in u) if (!(key in R1)) falta = 1;
  if (falta) Z.sujo[n] = 1; else delete Z.sujo[n]; return ch;
}
// Guarda primeiro o combinado e só depois mexe na tela: se o app fechar no meio, a próxima abertura termina o serviço.
async function aplica(ch) {
  const L = ch.filter(([, k]) => k.length); if (!L.length) return salvaZ();
  const antes = {}; for (const [n, ks] of L) for (const k of ks) { const [a, i] = k.split(SEP), v = i === undefined ? S[n]?.[a] : S[n]?.[a]?.[i]; antes[n + SEP + SEP + k] = JSON.stringify(v) }
  Z.j = L; Z.ji = uid4(); await salvaZ();
  for (const [n, ks] of L) for (const k of ks) { const [a, i] = k.split(SEP), v = i === undefined ? S[n]?.[a] : S[n]?.[a]?.[i], w = antes[n + SEP + SEP + k], m = JSON.stringify(v) !== w;
    if (!m) mostra(n, k); else if (ehLog(n) && i !== undefined) { const x = nums1(v), y = nums1(w === undefined ? {} : JSON.parse(w)), t = soma(Z.U[n][k]), o = { ...t }; for (const q of new Set([...Object.keys(x), ...Object.keys(y)])) o[q] = (t[q] || 0) + (x[q] || 0) - (y[q] || 0); poe(n, k, o) } }
  gravaS(); try { localStorage.setItem('central-sinc-j', Z.ji) } catch { } Z.j = null; await salvaZ(); soft();
}

/* conta */
const ERR = { EMAIL_EXISTS: 'Já existe uma conta com esse e-mail. Use Entrar.', EMAIL_NOT_FOUND: 'E-mail ou senha não conferem.', INVALID_PASSWORD: 'E-mail ou senha não conferem.', INVALID_LOGIN_CREDENTIALS: 'E-mail ou senha não conferem.', INVALID_EMAIL: 'Confira o e-mail digitado.', WEAK_PASSWORD: 'Use uma senha com pelo menos 8 caracteres.', PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'Essa senha é fraca demais. Tente uma mais longa.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Foram muitas tentativas. Espere alguns minutos.', OPERATION_NOT_ALLOWED: 'O login por e-mail ainda não está ligado no Firebase.', PASSWORD_LOGIN_DISABLED: 'O login por e-mail ainda não está ligado no Firebase.', CONFIGURATION_NOT_FOUND: 'O login por e-mail ainda não está ligado no Firebase.', ADMIN_ONLY_OPERATION: 'A criação de contas está desligada. Use Entrar.', USER_DISABLED: 'Esta conta foi desativada.' };
const pede = async (u, o = {}) => { let r; try { r = await fetch(u, { ...o, cache: 'no-store', signal: AbortSignal.timeout(30000) }) } catch { throw Object.assign(Error('rede'), { rede: 1 }) } let j = null; try { j = await r.json() } catch { } if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j)?.error || {}; throw Object.assign(Error(e.message || r.status), { http: r.status, cod: String(e.message || '').split(/[ :]/)[0], st: e.status }) } return j };
const auth = (q, b) => pede(FBA + q + '?key=' + FB.k, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
const frase = e => e.rede ? 'Sem internet agora. Tente de novo quando voltar.' : ERR[e.cod] || 'Não deu certo agora. Tente de novo em alguns minutos.';
async function ficha() { const c = conta1; if (c.id && c.exp > Date.now() + 6e4) return c.id; let j; try { j = await pede(FBT + '?key=' + FB.k, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(c.rt) }) } catch (e) { if (e.http === 400 || e.http === 403) { if (conta1 === c) gravaC({ email: c.email, uid: c.uid, fora: 1 }); throw Object.assign(Error('conta'), { conta: 1 }) } throw e } if (conta1 !== c) throw Object.assign(Error('conta'), { conta: 1 }); gravaC({ ...c, id: j.id_token, rt: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }); return conta1.id }

/* Firestore */
const fs1 = async (cam, body) => pede(FBF + cam, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + await ficha(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
const lerD = d => { const n = d.name.split('/').pop(); let j = null; try { j = JSON.parse(d.fields.j.stringValue) } catch { } return { n, j: valido(n, j) ? j : null, rv: d.updateTime, u: d.fields.u?.timestampValue || '' } };
const valido = (n, j) => { if (!isO(j) || !/^[\w-]{1,80}$/.test(n)) return false; try { const d = {}; for (const key in j) { const [k, i, x] = key.split(SEP); if (x !== undefined) return false; let v = 0; if (ehLog(n) && k === 'm') { if (!isO(j[key]) || !Object.values(j[key]).every(q => Array.isArray(q) && typeof q[0] === 'number' && isO(q[1]) && Object.values(q[1]).every(Number.isFinite))) return false } else { if (!Array.isArray(j[key]) || typeof j[key][0] !== 'number') return false; v = j[key][1] === null ? 0 : JSON.parse(j[key][1]) } if (i === undefined) d[k] = v; else (d[k] ||= {})[i] = v } return bkOk({ app: BK, dados: { [n]: d } }) } catch { return false } };
const baixa = async () => { const q = { from: [{ collectionId: 'progresso' }], orderBy: [{ field: { fieldPath: 'u' } }] }; if (Z.cur) q.where = { fieldFilter: { field: { fieldPath: 'u' }, op: 'GREATER_THAN', value: { timestampValue: Z.cur } } }; return (await fs1('/usuarios/' + conta1.uid + ':runQuery', { structuredQuery: q })).filter(x => x.document).map(x => lerD(x.document)) };
async function envia(n) {
  for (let v = 0; v < 6; v++) {
    const mand = JSON.stringify(Z.U[n] || {}); if (mand.length > 9e5) throw Object.assign(Error('grande'), { grande: 1 });
    try { const r = await fs1(':commit', { writes: [{ update: { name: `${FBD}/usuarios/${conta1.uid}/progresso/${n}`, fields: { j: { stringValue: mand } } }, updateTransforms: [{ fieldPath: 'u', setToServerValue: 'REQUEST_TIME' }], currentDocument: Z.rv[n] ? { updateTime: Z.rv[n] } : { exists: false } }] }); Z.rv[n] = r.writeResults[0].updateTime; if (JSON.stringify(Z.U[n] || {}) === mand) delete Z.sujo[n]; return salvaZ() }
    catch (e) { if (!(e.http === 409 || e.http === 404 || e.st === 'FAILED_PRECONDITION' || e.st === 'ABORTED')) throw e; let d = null; try { d = lerD(await fs1(`/usuarios/${conta1.uid}/progresso/${n}`)) } catch (x) { if (x.http !== 404) throw x } if (!d) { delete Z.rv[n]; continue } if (!d.j) throw Object.assign(Error('formato'), { formato: 1 }); nota(); const ch = junta(n, d.j); Z.rv[n] = d.rv; await aplica([[n, ch]]); if (!Z.sujo[n]) return }
  }
  throw Error('disputa');
}

/* uma rodada: olha o que mudou aqui, busca o que mudou lá, junta e envia */
const sinc = () => sP ||= (async () => {
  if (!conta1?.rt || !Z || !ready || !chefe) return; const era = sE, uid = conta1.uid;
  try {
    if (Z.uid !== uid) Z = novoZ(uid);
    const novo = Z.ini, L = await baixa(); if (L.some(d => !d.j)) throw Object.assign(Error('formato'), { formato: 1 });
    if (novo) nota(); else if (nota()) await salvaZ();
    if (novo) { // primeira vez: horas iguais nos dois lados querem dizer cópia vinda de backup, e não estudo a mais
      const rem = {}; for (const d of L) if (ehLog(d.n)) for (const k in d.j) if (k.startsWith('m' + SEP)) rem[d.n + SEP + SEP + k] = soma(d.j[k]);
      const meus = []; for (const n in S) if (ehLog(n)) for (const i in S[n].m || {}) meus.push([n, 'm' + SEP + i, S[n].m[i]]);
      const copia = meus.some(([n, k, v]) => v?.s > 0 && rem[n + SEP + SEP + k]?.s === v.s);
      if (!copia) meus.forEach(([n, k, v]) => difLog(n, k, v));
      const ch = L.map(d => { Z.rv[d.n] = d.rv; return [d.n, junta(d.n, d.j)] });
      if (copia) meus.forEach(([n, k, v]) => { difLog(n, k, v, 1); (ch.find(x => x[0] === n) || ch[ch.push([n, []]) - 1])[1].push(k) });
      Z.ini = 0; await aplica(ch);
    } else { nota(); const ch = []; for (const d of L) { if (Z.rv[d.n] === d.rv) continue; ch.push([d.n, junta(d.n, d.j)]); Z.rv[d.n] = d.rv } if (ch.length) await aplica(ch) }
    for (const d of L) if (d.u > Z.cur) Z.cur = d.u;
    for (const n of Object.keys(Z.sujo)) await envia(n);
    Z.t = Date.now(); await salvaZ(); sE = '';
  } catch (e) { sE = e.rede ? 'rede' : e.conta ? 'conta' : e.http === 403 ? 'regra' : e.http === 429 ? 'limite' : e.grande ? 'grande' : 'erro'; console.warn('sincronização', e.message) }
  pinta(era !== sE);
})().finally(() => { sP = null; if (sMud && conta1?.rt && !sE) { sMud = 0; logo(1500) } });
const logo = ms => { clearTimeout(sT); sT = setTimeout(() => { sMud = 0; sinc() }, ms) };
const put1 = put; put = function (n, p) { put1(n, p); if (conta1?.rt) { if (sP) sMud = 1; else logo(2500) } };

/* tela */
const quando = t => { if (!t) return 'ainda não'; const d = new Date(t), H = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return iso(d) === today() ? 'hoje, ' + H : br(iso(d)) + ', ' + H };
const sTx = () => ({ rede: 'Sem internet agora. O que você fizer fica guardado aqui e é enviado quando ela voltar.', regra: 'O Firebase recusou o acesso. Confira se as regras do Firestore foram publicadas.', limite: 'O limite grátis de hoje acabou. A troca volta sozinha amanhã; seu progresso segue guardado aqui.', grande: 'Um dos seus baralhos ficou grande demais para enviar. O resto continua guardado aqui.', erro: 'Não consegui sincronizar agora. Tento de novo sozinho em instantes.' })[sE] || (Z?.t && Z.uid === conta1.uid ? 'Tudo sincronizado. Última vez: ' + quando(Z.t) + '.' : 'Juntando o progresso deste aparelho com o da sua conta.');
const sincV = () => `<section class="g" id="sinc" style="gap:12px"><div><h2>PC e celular juntos</h2>${conta1?.rt ? `<p class="mut" style="max-width:68ch;overflow-wrap:anywhere">Conectado como ${h(conta1.email)}. Entre com o mesmo e-mail nos outros aparelhos.</p><p id="sst" role="status" style="max-width:68ch">${sTx()}</p>` : `<p class="mut" style="max-width:68ch">${conta1?.fora ? 'Sua sessão terminou. Entre de novo para voltar a sincronizar.' : 'Entre com a mesma conta em cada aparelho e seu progresso passa a ser um só. O que já está aqui é somado, nada é apagado.'} Os PDFs continuam em cada aparelho.</p>`}</div><div class="row">${conta1?.rt ? '<button class="b" data-a="sAgora">Sincronizar agora</button><button class="b t" data-a="sSair">Sair da conta</button>' : CA?.google ? `<button class="b p" data-a="sGoogle">Entrar com Google</button><button class="b" data-a="sEntra">Entrar com e-mail</button><button class="b t" data-a="sCria">Criar conta com e-mail</button>` : '<button class="b p" data-a="sEntra">Entrar</button><button class="b" data-a="sCria">Criar conta</button>'}</div></section>`;
let pinta = tudo => { const x = $('#sst'); if (x) x.textContent = sTx(); if (tudo && U.v === 'ajustes') soft() };
const tempoS = V.tempo; V.tempo = () => { const t = tempoS(), i = t.indexOf('<section class="g" style="gap:12px"><div><h2>Guardar meu progresso'); let o = i < 0 ? t + sincV() : t.slice(0, i) + sincV() + t.slice(i); if (conta1?.rt) o = o.replace('Seu progresso fica só neste aparelho; para levar a outro, baixe o backup e restaure lá.', 'Seu progresso acompanha sua conta.').replace('Seu progresso fica só neste aparelho. Para levar a outro, baixe o backup e restaure lá.', 'Seu progresso acompanha sua conta.'); return o };
// Guarda a sessão e faz a primeira troca. Serve para qualquer forma de entrar.
const entrou = async j => { gravaC({ email: j.email, uid: j.localId, id: j.idToken, rt: j.refreshToken, exp: Date.now() + j.expiresIn * 1000 }); sE = ''; if (dlg.open) dlg.close(); render(); if (sP) await sP; await sinc(); render(); toast(sE ? sTx() : 'Pronto. Este aparelho está sincronizado.') };
// Redes: a casca devolve o comprovante e o Firebase confere. Outra rede entra aqui com o próprio provedor.
const comRede = async (prov, pega) => { const nonce = uid4() + uid4() + uid4(), r = await pega(nonce); if (!r?.token) throw Object.assign(Error('casca'), { casca: r?.erro || 'erro' }); let c = {}; try { c = JSON.parse(atob(r.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) } catch { } if (c.nonce !== nonce) throw Object.assign(Error('casca'), { casca: 'erro' }); return auth('signInWithIdp', { postBody: 'id_token=' + encodeURIComponent(r.token) + '&providerId=' + prov, requestUri: 'http://localhost', returnSecureToken: true, returnIdpCredential: false }) };
// No Android, uma recusa do Google depois de escolher a conta chega como se fosse cancelamento.
const CASCAE = { cancelado: window.CascaA ? 'O login não terminou. Se você escolheu a conta, o Google recusou este app: confira o cadastro do Android no Firebase.' : '', tempo: 'O tempo acabou. Toque em Entrar com Google de novo.', porta: 'Outro programa está ocupando a passagem do login. Reinicie o computador e tente de novo.', semconta: 'Nenhuma conta Google neste aparelho. Adicione uma nas configurações do Android.', erro: 'O Google não concluiu o login. Tente de novo ou entre com e-mail e senha.' };
let gOn = 0;
const formC = cria => { const er = t => { const x = dlg.querySelector('#ser'); if (x) x.textContent = t }; let vai = 0;
  open(`<h2>${cria ? 'Criar conta' : 'Entrar'}</h2><p>${cria ? 'Use um e-mail seu e invente uma senha só para este app.' : 'Use o mesmo e-mail e a mesma senha dos outros aparelhos.'}</p><label>E-mail<input name="e" type="email" required autocomplete="email" maxlength="120" value="${h(conta1?.email || '')}"></label><label>Senha<input name="s" type="password" required minlength="${cria ? 8 : 6}" maxlength="200" autocomplete="${cria ? 'new-password' : 'current-password'}"></label>${cria ? '<label>Repita a senha<input name="r" type="password" required maxlength="200" autocomplete="new-password"></label>' : '<div><button class="b t" type="button" data-a="sEsq">Esqueci a senha</button></div>'}<p id="ser" role="alert"></p>${foot(cria ? 'Criar conta' : 'Entrar')}`, o => { if (vai) return false; if (cria && o.s !== o.r) { er('As duas senhas estão diferentes.'); return false } vai = 1; er('Conectando.');
    auth(cria ? 'signUp' : 'signInWithPassword', { email: o.e.trim(), password: o.s, returnSecureToken: true }).then(entrou).catch(e => { vai = 0; er(frase(e)) }); return false }) };
Object.assign(A, {
  sGoogle: () => { if (gOn && window.CascaA) return 1; const vez = ++gOn; if (window.casca) toast('Abri seu navegador. Escolha sua conta Google lá.'); comRede('google.com', nonce => CA.google({ cliente: FB.g, nonce })).then(entrou).catch(e => { if (vez !== gOn && gOn) return; const t = 'casca' in e ? CASCAE[e.casca] ?? CASCAE.erro : e.cod === 'OPERATION_NOT_ALLOWED' ? 'O login com Google ainda não está ligado no Firebase.' : frase(e); if (t) toast(t) }).finally(() => { if (vez === gOn) gOn = 0 }); return 1 },
  sEntra: () => { formC(0); return 1 }, sCria: () => { formC(1); return 1 },
  sEsq: () => { const e = dlg.querySelector('[name=e]'), x = dlg.querySelector('#ser'); if (!e.value || !e.checkValidity()) { x.textContent = 'Escreva seu e-mail acima e toque de novo.'; e.focus(); return 1 } auth('sendOobCode', { requestType: 'PASSWORD_RESET', email: e.value.trim() }).then(() => x.textContent = 'Se existir uma conta com esse e-mail, chega uma mensagem para trocar a senha. Olhe também o spam.', q => x.textContent = q.cod === 'EMAIL_NOT_FOUND' ? 'Se existir uma conta com esse e-mail, chega uma mensagem para trocar a senha. Olhe também o spam.' : frase(q)); return 1 },
  sAgora: () => { const x = $('#sst'); if (x) x.textContent = 'Sincronizando.'; Promise.resolve(sP).then(sinc).then(() => toast(sE ? sTx() : 'Tudo sincronizado.')); return 1 },
  sSair: () => { open(`<h2>Sair da conta?</h2><p>Seu progresso continua guardado neste aparelho, mas para de acompanhar os outros até você entrar de novo.</p>${foot('Sair')}`, () => { gravaC(null); try { localStorage.removeItem('central-foto') } catch { } sE = ''; toast('Você saiu. O progresso continua neste aparelho.') }); return 1 }
});

/* começo: uma janela por vez cuida da troca */
conta1 = lerC();
const abreZ = async () => { while (!ready) await new Promise(r => setTimeout(r, 100)); try { Z = await IDBG.get('sinc') } catch { } Z ||= novoZ(''); if (Z.j) { let ja = 0; try { ja = localStorage.getItem('central-sinc-j') === Z.ji && localStorage.getItem(LSK) } catch { } if (!ja) for (const [n, ks] of Z.j) for (const k of ks) mostra(n, k); Z.j = null; gravaS(); await salvaZ().catch(() => { }); soft() } chefe = true; sinc() };
if (navigator.locks) navigator.locks.request('central-sinc', async () => { await abreZ(); await new Promise(() => { }) }); else abreZ();
addEventListener('storage', e => { if (e.key === LSK && chefe) logo(2500); if (e.key === 'central-conta') { conta1 = lerC(); if (ready) soft() } });
setInterval(() => { if (!document.hidden) sinc() }, 20000); addEventListener('online', () => sinc()); addEventListener('focus', () => { if (Date.now() - (Z?.t || 0) > 5000) sinc() }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (sT) logo(0) } else sinc() });
