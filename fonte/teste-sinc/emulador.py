# Dois aparelhos contra o emulador oficial do Firebase, com as regras do projeto.
import json,re,subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8301','-d',sys.argv[1]],stdout=-3,stderr=-3); time.sleep(1); F=0
def ck(n,c,x=''):
    global F; F+=not c; print('ok   ' if c else 'FALHA',n,'' if c else x)
def rota(r):
    q=r.request; H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
    if q.method=='OPTIONS': return r.fulfill(status=200,headers=H)
    u=q.url.replace('https://firestore.googleapis.com','http://127.0.0.1:8080'); u=re.sub(r'https://(identitytoolkit|securetoken)\.',r'http://127.0.0.1:9099/\1.',u)
    x=r.fetch(url=u); t=x.text()
    if x.status>=400: print('   ',x.status,u.split('?')[0][-60:],t[:160].replace('\n',' '))
    r.fulfill(status=x.status,headers={**H,'content-type':'application/json'},body=t)
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(cria,e='a@teste.com'):
        c=b.new_context(service_workers='block'); c.route(re.compile('googleapis'),rota); g=c.new_page(); g.goto('http://localhost:8301/index.html'); g.wait_for_function('ready&&JD&&chefe'); g.evaluate("addTime('l-ja',%d);put"%(60 if cria else 61)+"('mat',{m:{['g-'+Math.floor(Math.random()*1e6)]:1}})")
        g.evaluate("location.hash='historico'"); g.click('[data-a=%s]'%('sCria' if cria else 'sEntra')); g.fill('dialog [name=e]',e); g.fill('dialog [name=s]','senha-boa-1')
        if cria: g.fill('dialog [name=r]','senha-boa-1')
        g.click('dialog .b.p'); g.wait_for_function("document.querySelector('#toast').textContent.includes('sincronizado')",timeout=30000); return g
    si=lambda *G:[g.evaluate("(async()=>{await sP;await sinc();await sP;await sinc()})()") for g in G]
    A=ap(1); ck('cria conta e envia',not A.evaluate('sE'),A.evaluate('sE')); B=ap(0); si(B,A,B)
    ck('dois aparelhos juntos',A.evaluate("logs(today())['l-ja'].s")==121==B.evaluate("logs(today())['l-ja'].s") and A.evaluate("Object.keys(S.mat.m).length")==2)
    A.evaluate("addTime('l-ja',5);put('mat',{m:{x1:1}})"); B.evaluate("addTime('l-ja',7);put('mat',{m:{x2:1}})"); A.evaluate("void sinc()"); B.evaluate("void sinc()"); si(A,B,A,B); ck('gravando ao mesmo tempo',A.evaluate("logs(today())['l-ja'].s")==133==B.evaluate("logs(today())['l-ja'].s") and B.evaluate("!!S.mat.m.x1&&!!S.mat.m.x2"),B.evaluate("sE"))
    B.evaluate("put('mat',{m:{x1:null}})"); si(B,A); ck('exclusao',A.evaluate("!S.mat.m.x1"))
    A.evaluate("conta1.exp=0"); si(A); ck('renova a sessao',not A.evaluate('sE') and A.evaluate('conta1.exp>Date.now()'),A.evaluate('sE'))
    C=ap(1,'b@teste.com'); ck('outra conta nao le a primeira',C.evaluate("(async()=>{try{await fs1('/usuarios/'+%s+'/progresso/mat');return 'leu'}catch(e){return e.http}})()"%json.dumps(A.evaluate('conta1.uid')))==403)
    ck('sem login nao le',C.evaluate("pede(FBF+'/usuarios/x/progresso/mat').then(()=>'leu',e=>e.http)")==403)
srv.kill(); sys.exit(F)
