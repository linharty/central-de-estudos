const { app, BrowserWindow, protocol, net, ipcMain, shell, session } = require('electron'), path = require('path'), fs = require('fs'), Nucleo = require('./nucleo');
const BASE = process.env.CENTRAL_BASE || 'https://raw.githubusercontent.com/linharty/central-de-estudos/main/', APP = 'estudos://app/';
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', wasm: 'application/wasm', webmanifest: 'application/manifest+json' };
protocol.registerSchemesAsPrivileged([{ scheme: 'estudos', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
if (process.env.CENTRAL_DADOS) app.setPath('userData', process.env.CENTRAL_DADOS);
let win, nuc; const nossa = e => e.senderFrame?.url.startsWith(APP);
const get = async u => { const r = await net.fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(120000) }); if (!r.ok) throw Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()) };
const jan = path.join(app.getPath('userData'), 'janela.json'), lerJ = () => { try { return JSON.parse(fs.readFileSync(jan, 'utf8')) } catch { return {} } };
function abre() { const j = lerJ(); win = new BrowserWindow({ width: j.width || 1280, height: j.height || 820, x: j.x, y: j.y, minWidth: 360, minHeight: 500, backgroundColor: '#0e0f12', autoHideMenuBar: true, title: 'Central de estudos', icon: path.join(__dirname, 'icone.png'), show: false, webPreferences: { preload: path.join(__dirname, 'ponte.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.removeMenu(); if (j.max) win.maximize(); win.once('ready-to-show', () => win.show());
  win.on('close', () => { try { fs.writeFileSync(jan, JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })) } catch { } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(APP)) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url) } });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') win.setFullScreen(!win.isFullScreen()) });
  win.loadURL(APP + 'index.html'); }
const procura = async () => { if (await nuc.procurar() === 'nova') win?.webContents.send('nova') };
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } });
  app.whenReady().then(() => {
    app.setAppUserModelId('br.linharty.centraldeestudos');
    nuc = new Nucleo(process.env.CENTRAL_SITE || path.join(process.resourcesPath, 'site'), app.getPath('userData'), BASE, get);
    protocol.handle('estudos', async r => { const p = decodeURIComponent(new URL(r.url).pathname.slice(1)) || 'index.html', f = nuc.arquivo(p); if (!f) return new Response('', { status: 404 }); try { return new Response(await fs.promises.readFile(f), { headers: { 'content-type': TIPO[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' } }) } catch { return new Response('', { status: 404 }) } });
    session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(['persistent-storage', 'fullscreen', 'clipboard-sanitized-write'].includes(p)));
    ipcMain.handle('procurar', e => nossa(e) ? nuc.procurar() : 'erro'); ipcMain.handle('pronto', e => { if (nossa(e)) nuc.pronto() }); ipcMain.handle('trocar', e => { if (nossa(e) && nuc.trocar()) win.loadURL(APP + 'index.html') });
    abre(); setTimeout(procura, 4000); setInterval(procura, 6 * 3600e3);
  });
  app.on('window-all-closed', () => app.quit());
}
