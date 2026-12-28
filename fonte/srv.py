import http.server,socketserver,sys,os
R=sys.argv[1]; LOG='/tmp/req.log'
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0].split('#')[0]
        return R+p[len('/estudos'):] if p.startswith('/estudos/') else '/nao-existe'
    def log_message(s,*a): open(LOG,'a').write(s.path+'\n')
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json'}
class T(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
T(('127.0.0.1',8200),H).serve_forever()
