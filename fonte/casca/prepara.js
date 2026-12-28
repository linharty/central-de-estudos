// Copia os arquivos do app (os da lista arquivos.json) para dentro da casca. Uso: node prepara.js origem destino
const fs = require('fs'), path = require('path'), [, , de, para] = process.argv, m = JSON.parse(fs.readFileSync(path.join(de, 'arquivos.json')));
fs.rmSync(para, { recursive: true, force: true }); for (const p of [...Object.keys(m.arquivos), 'arquivos.json']) { fs.mkdirSync(path.dirname(path.join(para, p)), { recursive: true }); fs.copyFileSync(path.join(de, p), path.join(para, p)) } console.log(m.versao, Object.keys(m.arquivos).length);
