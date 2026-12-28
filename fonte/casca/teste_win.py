import subprocess,time,shutil,os,json,hashlib,sys
from playwright.sync_api import sync_playwright
V='/tmp/novo'; D='/tmp/dados'; S='/home/claude/web/site'; W='/home/claude/casca/win'
for x in (V,D): shutil.rmtree(x,ignore_errors=True)
shutil.copytree(S,V)
srv=subprocess.Popen(['python3','-m','http.server','8300','-d',V],stderr=open('/tmp/srv.log','w'))
errs=[]
def publica(edit,n):
    p=V+'/telas.js'; s=open(S+'/telas.js').read(); open(p,'w').write(edit(s)); m=json.load(open(V+'/arquivos.json')); m['n']=n; m['arquivos']['telas.js']=hashlib.sha256(open(p,'rb').read()).hexdigest(); json.dump(m,open(V+'/arquivos.json','w'))
class Ap:
    def __init__(s,p,base='http://localhost:8300/'):
        env={**os.environ,'CENTRAL_BASE':base,'CENTRAL_DADOS':D,'CENTRAL_SITE':S}
        s.pr=subprocess.Popen(['xvfb-run','-a',W+'/node_modules/electron/dist/electron',W,'--no-sandbox','--remote-debugging-port=9333'],env=env,stdout=open('/tmp/el.log','a'),stderr=subprocess.STDOUT)
        for _ in range(60):
            try: s.b=p.chromium.connect_over_cdp('http://localhost:9333'); s.g=s.b.contexts[0].pages[0]; break
            except Exception: time.sleep(.5)
        s.g.on('pageerror',lambda e:errs.append(str(e)[:200])); s.g.set_default_timeout(15000)
    def ok(s): s.g.wait_for_function("ready&&JD"); return s.g
    def fim(s):
        try: s.g.evaluate("window.close()")
        except Exception: pass
        try: s.pr.wait(8)
        except Exception: subprocess.run(['pkill','-f','remote-debugging-port=9333']); s.pr.wait()
        time.sleep(1)
n0=json.load(open(S+'/arquivos.json'))['n']
with sync_playwright() as p:
    a=Ap(p,'http://localhost:1/'); g=a.ok(); print('1 sem internet, primeira abertura:',g.url,g.inner_text('main h1'),'| casca',g.evaluate("!!window.casca"),'| node exposto',g.evaluate("typeof require+typeof process"))
    g.evaluate("put('mat',{m:{'g-1':1}})"); g.wait_for_timeout(800)
    g.evaluate("location.hash='idiomas/ja/genki/3/dialogo'"); g.wait_for_timeout(700); g.evaluate("window.__n=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){__n++;return o.apply(this,arguments)};0"); g.locator('.ln [data-a=clip]').first.click(); g.wait_for_timeout(900); print('  audio',g.evaluate('__n'),'| pdf',g.evaluate("loadS('pdf.min.js','pdfjsLib').then(x=>!!x.getDocument)"),'| fonte',g.evaluate("document.fonts.check('500 16px Outfit')"))
    g.evaluate("location.hash='historico'"); g.wait_for_timeout(300); g.click('[data-a=verN]'); g.wait_for_timeout(1500); print('  procurar sem rede:',g.inner_text('#toast')); g.locator('text=Sobre o app').scroll_into_view_if_needed(); g.screenshot(path='/tmp/el1.png'); a.fim()
    a=Ap(p); g=a.ok(); print('2 dado continua',g.evaluate("S.mat.m['g-1']")); g.evaluate("location.hash='historico'"); g.wait_for_timeout(300); g.click('[data-a=verN]'); g.wait_for_timeout(1500); print('  mesma versao:',g.inner_text('#toast'))
    publica(lambda s:s.replace('<h1>Hoje</h1>','<h1>Hoje novo</h1>'),n0+10); open('/tmp/srv.log','w').close(); g.click('[data-a=verN]'); g.wait_for_selector('#nova'); g.screenshot(path='/tmp/el2.png'); print('3 baixou so:',[l.split('"')[1].split('?')[0] for l in open('/tmp/srv.log') if 'GET' in l]); g.click('#nova button'); g.wait_for_timeout(2500); g=a.ok(); g.evaluate("location.hash='hoje'"); g.wait_for_timeout(400); print('  atualizado:',g.inner_text('main h1'),'| dado',g.evaluate("S.mat.m['g-1']")); a.fim()
    # versao que nao abre: volta sozinha
    publica(lambda s:'throw Error("quebrado");',n0+20); a=Ap(p); g=a.ok(); g.wait_for_selector('#nova',timeout=20000); g.click('#nova button'); time.sleep(4); print('4 versao quebrada: pronta?',g.evaluate("(()=>{try{return !!document.querySelector('main h1')}catch{return 0}})()")); a.fim()
    a=Ap(p); g=a.ok(); g.evaluate("location.hash='hoje'"); g.wait_for_timeout(400); print('  reabriu na anterior:',g.inner_text('main h1'),'| dado',g.evaluate("S.mat.m['g-1']")); g.wait_for_timeout(5000); print('  insiste na quebrada?',g.locator('#nova').count()); a.fim()
    # avisou mas nao clicou: entra na proxima abertura
    publica(lambda s:s.replace('<h1>Hoje</h1>','<h1>Hoje 3</h1>'),n0+30); a=Ap(p); g=a.ok(); g.wait_for_selector('#nova',timeout=20000); a.fim(); a=Ap(p); g=a.ok(); g.evaluate("location.hash='hoje'"); g.wait_for_timeout(500); print('5 entrou ao reabrir:',g.inner_text('main h1')); a.fim()
    # arquivo adulterado
    m=json.load(open(V+'/arquivos.json')); m['n']=n0+40; m['arquivos']['jp.js']='0'*64; json.dump(m,open(V+'/arquivos.json','w')); a=Ap(p); g=a.ok(); print('6 conteudo errado:',g.evaluate("casca.procurar()")); a.fim()
srv.kill(); print('ERR',errs)
