const { app, BrowserWindow, protocol, net, ipcMain, shell, session, Notification } = require('electron'), path = require('path'), fs = require('fs'), Nucleo = require('./nucleo'), Lembrete = require('./lembrete'), google = require('./google');
const BASE = process.env.CENTRAL_BASE || 'https://raw.githubusercontent.com/linharty/central-de-estudos/main/', APP = 'estudos://app/';
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', wasm: 'application/wasm', webmanifest: 'application/manifest+json' };
protocol.registerSchemesAsPrivileged([{ scheme: 'estudos', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
const prog = global.CENTRAL_PROGRAMA; let win, nuc, lem; const SO = process.argv.includes('--lembrete'); const nossa = e => e.senderFrame?.url.startsWith(APP);
const get = async u => { const r = await net.fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(120000) }); if (!r.ok) throw Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()) };
const jan = path.join(app.getPath('userData'), 'janela.json'), lerJ = () => { try { return JSON.parse(fs.readFileSync(jan, 'utf8')) } catch { return {} } };
function abre() { const j = lerJ(); win = new BrowserWindow({ width: j.width || 1280, height: j.height || 820, x: j.x, y: j.y, minWidth: 360, minHeight: 500, backgroundColor: '#0e0f12', autoHideMenuBar: true, title: 'Central de estudos', icon: path.join(__dirname, 'icone.png'), show: false, webPreferences: { preload: path.join(__dirname, 'ponte.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.removeMenu(); if (j.max) win.maximize(); win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null });
  win.on('close', () => { try { fs.writeFileSync(jan, JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })) } catch { } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(APP)) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url) } });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') win.setFullScreen(!win.isFullScreen()) });
  win.loadURL(APP + 'index.html'); }
const procura = async () => { if (await nuc.procurar() === 'nova') win?.webContents.send('nova') };
if (!app.requestSingleInstanceLock()) app.quit(); else {
  const mostra = () => { if (!win) return abre(); if (win.isMinimized()) win.restore(); win.show(); win.focus() };
  // O Agendador do Windows abre o programa com --lembrete: só o aviso aparece, sem janela.
  const avisa = () => { const t = lem.texto(); if (!t || !Notification.isSupported()) return false; const n = new Notification({ title: 'Central de estudos', body: t, icon: path.join(__dirname, 'icone.png') }); n.on('click', mostra); n.show(); avisa.n = n; return true };
  app.on('second-instance', (e, a) => { if (a.includes('--lembrete')) { if (lem) avisa() } else mostra() });
  app.whenReady().then(() => {
    app.setAppUserModelId('br.linharty.centraldeestudos');
    nuc = new Nucleo(process.env.CENTRAL_SITE || path.join(process.resourcesPath, 'site'), app.getPath('userData'), BASE, get);
    protocol.handle('estudos', async r => { const p = decodeURIComponent(new URL(r.url).pathname.slice(1)) || 'index.html', f = nuc.arquivo(p); if (!f) return new Response('', { status: 404 }); try { return new Response(await fs.promises.readFile(f), { headers: { 'content-type': TIPO[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' } }) } catch { return new Response('', { status: 404 }) } });
    // Do microfone, só o som, só para as telas do app. A câmera nunca.
    const pode = (p, u, t) => ['persistent-storage', 'fullscreen', 'clipboard-sanitized-write'].includes(p) || p === 'media' && String(u || '').startsWith(APP.slice(0, -1)) && t.length > 0 && t.every(x => x === 'audio');
    session.defaultSession.setPermissionRequestHandler((w, p, ok, d) => ok(pode(p, d.requestingUrl, d.mediaTypes || []))); session.defaultSession.setPermissionCheckHandler((w, p, o, d) => pode(p, o, d.mediaType ? [d.mediaType] : []));
    ipcMain.handle('procurar', e => nossa(e) ? nuc.procurar() : 'erro'); ipcMain.handle('pronto', e => { if (nossa(e)) { nuc.pronto(); prog.pronto() } });
    ipcMain.handle('programa', e => nossa(e) ? prog.procurar(BASE, get) : 'erro'); ipcMain.handle('programaV', () => prog.v); ipcMain.handle('programaTroca', e => { if (nossa(e) && prog.e.nova) { app.relaunch({ args: process.argv.slice(1).filter(x => x !== '--lembrete') }); app.quit() } });
    ipcMain.handle('trocar', e => { if (nossa(e) && nuc.trocar()) win.loadURL(APP + 'index.html') });
    lem = new Lembrete(app.getPath('userData'), app.isPackaged ? process.execPath : null);
    ipcMain.handle('lembrete', (e, d) => nossa(e) ? lem.define(d) : 'erro');
    ipcMain.handle('google', async (e, d) => { if (!nossa(e)) return { erro: 'erro' }; const r = await google(String(d.cliente), String(d.nonce), u => process.env.CENTRAL_ABRE ? fs.writeFileSync(process.env.CENTRAL_ABRE, u) : shell.openExternal(u)); if (r.token) mostra(); return r });
    if (SO) { const v = avisa(); console.log('lembrete', v); setTimeout(() => { if (!win) app.quit() }, v ? 600000 : 500) } else abre(); setTimeout(procura, 4000); setInterval(procura, 6 * 3600e3);
  });
  app.on('window-all-closed', () => app.quit());
}
