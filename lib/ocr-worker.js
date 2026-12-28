// Os dados de idioma ficam em .json (base64) ao lado da página: aqui o pedido de *.traineddata vira a leitura desse arquivo.
const f0 = self.fetch.bind(self);
self.fetch = async (u, o) => { const m = String(u?.url || u).match(/(\w+)\.traineddata/); if (!m) return f0(u, o); const r = await f0(String(u).replace(/\.traineddata.*/, '.json')); if (!r.ok) return r; const s = atob((await r.json())[0]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Response(b) };
importScripts('worker.min.js');
