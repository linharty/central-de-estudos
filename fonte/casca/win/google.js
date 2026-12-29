// Login do Google pelo navegador da pessoa. O navegador devolve o resultado para um endereço que só existe neste computador, durante o login.
const http = require('http'), crypto = require('crypto'), PORTA = 47813, VOLTA = `http://localhost:${PORTA}/entrar`;
const pag = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Central de estudos</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#0e0f12;color:#f3f4f7;font:18px/1.5 system-ui}h1{font-size:28px;margin:0 0 8px}p{color:#a1a7b1;margin:0}</style><h1 id="t">Entrando</h1><p id="p">Um instante.</p><script>(async()=>{const d=location.hash.slice(1);history.replaceState(0,'','/entrar');let ok=0;try{ok=(await fetch('/pronto',{method:'POST',body:d})).ok}catch{}t.textContent=ok?'Pronto':'Não deu certo';p.textContent=ok?'Pode fechar esta aba e voltar ao app.':'Volte ao app e tente de novo.'})()</script></html>`;
let anterior = null;
module.exports = (cliente, nonce, abrir) => { anterior?.('cancelado'); return new Promise(fim => {
  const estado = crypto.randomBytes(24).toString('hex'); let ja = 0, tempo; const srvs = [];
  const acaba = r => { if (ja++) return; clearTimeout(tempo); anterior = null; setTimeout(() => srvs.forEach(s => { s.close(); s.closeAllConnections?.() }), r === 'cancelado' ? 300 : 1200); fim(typeof r === 'string' ? { erro: r } : r) }; anterior = acaba;
  const trata = (q, r) => { const manda = (c, b = '', t = 'text/plain') => { r.writeHead(c, { 'content-type': t + '; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', connection: 'close' }); r.end(b) };
    if (q.headers.host !== `localhost:${PORTA}`) return manda(403); if (q.method === 'GET' && q.url.split('?')[0] === '/entrar') return manda(200, pag, 'text/html');
    if (q.method !== 'POST' || q.url !== '/pronto' || q.headers.origin !== `http://localhost:${PORTA}`) return manda(404);
    let b = ''; q.on('data', x => { b += x; if (b.length > 2e4) q.destroy() }); q.on('end', () => { const p = new URLSearchParams(b); if (p.get('state') !== estado) return manda(400); const t = p.get('id_token'); manda(t ? 200 : 400); acaba(t ? { token: t } : p.get('error') === 'access_denied' ? 'cancelado' : 'erro') }) };
  const liga = h => new Promise((ok, no) => { const s = http.createServer(trata); s.once('error', no); s.listen(PORTA, h, () => { srvs.push(s); ok() }) });
  // Logo depois de uma tentativa, a porta leva um instante para ficar livre.
  const insiste = async () => { for (let i = 0; ; i++) try { return await liga('127.0.0.1') } catch (e) { if (i > 9 || ja) throw e; await new Promise(x => setTimeout(x, 300)) } };
  insiste().then(() => liga('::1').catch(() => { })).then(() => { if (ja) return srvs.forEach(s => s.close()); tempo = setTimeout(() => acaba('tempo'), 300000);
    return abrir('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: cliente, response_type: 'id_token', scope: 'openid email', redirect_uri: VOLTA, nonce, state: estado, prompt: 'select_account' })) }).catch(() => acaba('porta')) }) };
module.exports.VOLTA = VOLTA;
