// Servidor simples para os testes. Uso: node serve.js porta pasta
const http = require('http'), fs = require('fs'), path = require('path'); http.createServer((q, r) => { const f = path.join(process.argv[3], decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200); r.end(b) }) }).listen(+process.argv[2]);
