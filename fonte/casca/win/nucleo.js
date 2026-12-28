// Guarda e atualiza os arquivos do app. Cada arquivo é conferido pelo conteúdo (sha256) antes de valer.
// Uma versão nova só substitui a atual depois de baixada inteira; se ela não abrir direito, volta a anterior.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ler = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return null } };
const gravar = (p, d) => { fs.writeFileSync(p + '.tmp', d); fs.renameSync(p + '.tmp', p) };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const valida = m => m && Number.isInteger(m.n) && m.arquivos && m.arquivos['index.html'] && Object.entries(m.arquivos).every(([p, h]) => /^[\w][\w .\-\/]*$/.test(p) && !p.includes('..') && /^[0-9a-f]{64}$/.test(h));
module.exports = class {
  constructor(site, dados, base, get) { Object.assign(this, { site, base, get, dir: path.join(dados, 'versoes') }); this.blobs = path.join(this.dir, 'arquivos'); this.est = path.join(this.dir, 'estado.json'); fs.mkdirSync(this.blobs, { recursive: true });
    this.fab = ler(path.join(site, 'arquivos.json')); const e = ler(this.est) || {}; this.atual = valida(e.atual) ? e.atual : null; this.ant = valida(e.anterior) ? e.anterior : null; this.nova = valida(e.nova) ? e.nova : null; this.ruim = e.ruim || 0;
    if (e.prova && this.atual) { this.ruim = this.atual.n; this.atual = this.ant; this.ant = null }        // abriu uma vez e não ficou pronta
    if (this.atual && (this.atual.n <= this.fab.n || !this.inteira(this.atual))) this.atual = null; if (this.nova && (this.nova.n <= this.m.n || !this.inteira(this.nova))) this.nova = null; this.prova = false; if (this.nova) this.trocar(); else this.salva(); }
  get m() { return this.atual || this.fab }
  salva() { gravar(this.est, JSON.stringify({ atual: this.atual, anterior: this.ant, nova: this.nova, prova: this.prova, ruim: this.ruim })) }
  onde(p, h) { return this.fab.arquivos[p] === h ? path.join(this.site, p) : path.join(this.blobs, h) }
  inteira(m) { return Object.entries(m.arquivos).every(([p, h]) => fs.existsSync(this.onde(p, h))) }
  arquivo(p) { const h = this.m.arquivos[p]; return h ? this.onde(p, h) : null }
  pronto() { if (this.prova) { this.prova = false; this.ant = null; this.salva(); this.limpa() } }
  limpa() { const usa = new Set([this.atual, this.ant, this.nova].filter(Boolean).flatMap(m => Object.values(m.arquivos))); for (const f of fs.readdirSync(this.blobs)) if (!usa.has(f)) fs.rmSync(path.join(this.blobs, f), { force: true }) }
  trocar() { if (!this.nova) return false; this.ant = this.atual; this.atual = this.nova; this.nova = null; this.prova = true; this.salva(); return true }
  procurar() { return this.busca ||= this.procura().catch(() => 'erro').finally(() => { this.busca = null }) }
  async procura() { const m = JSON.parse((await this.get(this.base + 'arquivos.json?t=' + Date.now())).toString('utf8')); if (!valida(m)) return 'erro'; if (this.nova && this.nova.n >= m.n) return 'nova'; if (m.n <= this.m.n || m.n === this.ruim) return 'igual';
    const falta = Object.entries(m.arquivos).filter(([p, h]) => !fs.existsSync(this.onde(p, h))); for (let i = 0; i < falta.length; i += 4) await Promise.all(falta.slice(i, i + 4).map(async ([p, h]) => { const b = await this.get(this.base + p.split('/').map(encodeURIComponent).join('/') + '?h=' + h.slice(0, 10)); if (sha(b) !== h) throw Error('conteúdo diferente: ' + p); gravar(path.join(this.blobs, h), b) }));
    this.nova = m; this.salva(); return 'nova' }
};
