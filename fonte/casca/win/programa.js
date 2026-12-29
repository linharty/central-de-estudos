// Atualiza o próprio programa (só o código dele, poucos KB). O motor (Electron) vem no instalador.
const fs = require('original-fs'), path = require('path'), crypto = require('crypto');
const PUB = crypto.createPublicKey({ key: Buffer.from(require('./chave'), 'base64'), format: 'der', type: 'spki' });
const partes = v => String(v).split('.').map(Number), maior = (a, b) => { const x = partes(a), y = partes(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const vale = m => { try { return !!m && /^\d+\.\d+\.\d+$/.test(m.v) && /^[0-9a-f]{64}$/.test(m.sha256) && /^programa\/[\w.-]+\.asar$/.test(m.arq) && crypto.verify(null, Buffer.from(`central-win\n${m.v}\n${m.sha256}\n${m.motor || ''}`), PUB, Buffer.from(m.ass, 'base64')) } catch { return false } };
module.exports = class {
  constructor(dir, deFabrica) { this.dir = dir; this.v = this.fab = deFabrica; this.est = path.join(dir, 'estado.json'); try { this.e = JSON.parse(fs.readFileSync(this.est, 'utf8')) } catch { this.e = {} } }
  salva() { fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(this.est + '.tmp', JSON.stringify(this.e)); fs.renameSync(this.est + '.tmp', this.est) }
  onde(m) { return path.join(this.dir, m.sha256 + '.asar') }
  inteiro(m) { try { return vale(m) && sha(fs.readFileSync(this.onde(m))) === m.sha256 } catch { return false } }
  serve(m) { return !m.motor || !maior(m.motor, process.versions.electron) }
  escolhe(soAviso) { const e = this.e; if (soAviso && e.prova) return null; if (e.prova) { e.ruim = e.atual?.v; e.atual = e.antes || null; e.antes = null; e.prova = false; this.salva() }
    if (e.nova && !soAviso) { if (maior(e.nova.v, e.atual?.v || this.fab) && this.inteiro(e.nova)) { e.antes = e.atual || null; e.atual = e.nova; e.prova = true } e.nova = null; this.salva() }
    if (e.atual && maior(e.atual.v, this.fab) && this.serve(e.atual) && this.inteiro(e.atual)) { this.v = e.atual.v; return path.join(this.onde(e.atual), 'main.js') } return null }
  falhou() { this.e.ruim = this.e.atual?.v; this.e.atual = this.e.antes || null; this.e.antes = null; this.e.prova = false; this.salva() }
  pronto() { if (!this.e.prova) return; this.e.prova = false; this.e.antes = null; this.salva(); const usa = new Set([this.e.atual, this.e.nova].filter(Boolean).map(m => m.sha256 + '.asar')); for (const f of fs.readdirSync(this.dir)) if (f.endsWith('.asar') && !usa.has(f)) try { fs.rmSync(path.join(this.dir, f), { force: true }) } catch { } }
  procurar(base, get) { return this.busca ||= this.procura(base, get).catch(() => 'erro').finally(() => { this.busca = null }) }
  async procura(base, get) { const m = JSON.parse((await get(base + 'programa.json?t=' + Date.now())).toString('utf8')).win; if (!m) return 'igual'; if (!vale(m)) return 'erro'; if (this.e.nova && !maior(m.v, this.e.nova.v)) return 'nova'; if (!maior(m.v, this.v) || m.v === this.e.ruim) return 'igual'; if (!this.serve(m)) return 'instalador';
    if (!this.inteiro(m)) { const b = await get(base + m.arq + '?h=' + m.sha256.slice(0, 10)); if (sha(b) !== m.sha256) return 'erro'; fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(this.onde(m) + '.tmp', b); fs.renameSync(this.onde(m) + '.tmp', this.onde(m)) }
    this.e.nova = m; this.salva(); return 'nova' }
};
