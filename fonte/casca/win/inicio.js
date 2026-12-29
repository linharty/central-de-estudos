// Porta de entrada. Se houver uma versão mais nova do programa, já baixada e com assinatura válida, é ela que abre;
// se ela não ficar pronta na primeira vez, volta para a que veio no instalador.
const { app } = require('electron'), path = require('path');
if (process.env.CENTRAL_DADOS) app.setPath('userData', process.env.CENTRAL_DADOS);
// Só uma janela por vez, decidido antes de tudo: um clique duplo no ícone não pode parecer uma abertura que falhou.
if (!app.requestSingleInstanceLock()) app.quit(); else {
  const P = global.CENTRAL_PROGRAMA = new (require('./programa'))(path.join(app.getPath('userData'), 'programa'), app.getVersion());
  const novo = P.escolhe(process.argv.includes('--lembrete'));
  try { require(novo || './main.js') } catch (e) { if (!novo) throw e; console.error('programa novo falhou', e); P.falhou(); app.relaunch(); app.exit(0) }
}
