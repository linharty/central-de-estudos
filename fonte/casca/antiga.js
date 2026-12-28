// Só para teste: transforma a cópia embutida em uma versão mais velha, para conferir a atualização pelo repositório.
const fs = require('fs'), c = require('crypto'), d = process.argv[2], t = fs.readFileSync(d + '/telas.js', 'utf8').replace('<h1>Hoje</h1>', '<h1>Hoje antigo</h1>'); if (!t.includes('Hoje antigo')) throw Error('marca não encontrada');
fs.writeFileSync(d + '/telas.js', t); const m = JSON.parse(fs.readFileSync(d + '/arquivos.json')); m.n -= 1000; m.arquivos['telas.js'] = c.createHash('sha256').update(t).digest('hex'); fs.writeFileSync(d + '/arquivos.json', JSON.stringify(m));
