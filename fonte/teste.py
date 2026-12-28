import json,subprocess,time,os,shutil
from playwright.sync_api import sync_playwright
src=open('/home/claude/shots/shot2.py').read().split("H1=")[1]; exec("H1="+src.split("S={}\n")[0])
U='http://localhost:8200/estudos/'; W='/home/claude/web'; V='/tmp/site-v'; errs=[]; ext=[]
shutil.rmtree(V,ignore_errors=True); shutil.copytree(W+'/site',V); shutil.rmtree('/tmp/pw',ignore_errors=True); open('/tmp/req.log','w').close()
def sv(): return subprocess.Popen(['python3',W+'/srv.py',V])
s=sv(); time.sleep(1); req=lambda:[x for x in open('/tmp/req.log').read().split('\n') if x]
N="(()=>{const s=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,s(o[k])])):o;const d=s(JSON.parse(JSON.stringify(S)));delete d.cfg?.bk;delete d.cfg?.timer;delete d.cfg?.last;delete d.cfg?.lasts;for(const k in d)if(!Object.keys(d[k]).length)delete d[k];return JSON.stringify(d)})()"
def ligar(p,**k):
    c=p.chromium.launch_persistent_context('/tmp/pw',viewport={'width':1366,'height':860},accept_downloads=True,args=['--autoplay-policy=no-user-gesture-required'],**k); g=c.pages[0]; g.set_default_timeout(8000)
    g.on('pageerror',lambda e:errs.append(str(e)[:200])); g.on('request',lambda r:ext.append(r.url) if not r.url.startswith(('http://localhost:8200','blob:','data:')) else None); return c,g
with sync_playwright() as p:
    c,g=ligar(p); g.goto(U); g.wait_for_function("ready&&JD",timeout=30000); g.wait_for_function("navigator.serviceWorker.controller",timeout=60000); g.wait_for_timeout(1500)
    print('1 abre; dentro do Claude?',g.evaluate("!!window.claude"),'| externos',ext)
    cd=c.new_cdp_session(g); print('  instalavel, erros:',cd.send('Page.getInstallabilityErrors')['installabilityErrors'],'| manifesto',cd.send('Page.getAppManifest')['errors'])
    # traz o backup feito na versao do Claude
    open('/tmp/bkc.json','w').write(json.dumps({'app':'central-de-estudos','versao':1,'em':'2026-12-25T20:00:00Z','dados':{**SEED,'mat':{'m':{'g-1':1}},'est':{'m':{'a1':{'n':'Curso','k':'Curso','s':1,'t':1,'m':[['A',1],['B',0]]}}}}}))
    g.evaluate("location.hash='historico'"); g.wait_for_timeout(400); g.set_input_files('[data-c=bkIn]','/tmp/bkc.json'); g.wait_for_timeout(300); g.click('dialog >> text="Restaurar"'); g.wait_for_timeout(900); A=g.evaluate(N); print('2 backup do Claude entrou',"a1" in A and 'h1-0' in A)
    with g.expect_download() as d: g.click('text=Baixar backup')
    d.value.save_as('/tmp/bk2.json'); print('  backup sai daqui',d.value.suggested_filename); g.wait_for_timeout(300)
    with g.expect_download() as d: g.click('text=Baixar histórico em CSV')
    print('  csv',d.value.suggested_filename)
    g.locator('text=App neste aparelho').scroll_into_view_if_needed(); g.screenshot(path='/tmp/w1.png')
    g.reload(); g.wait_for_function("ready"); print('3 depois de recarregar igual',g.evaluate(N)==A)
    g.evaluate("localStorage.clear()"); g.wait_for_timeout(200)
    c.close(); c,g=ligar(p); g.goto(U); g.wait_for_function("ready"); g.wait_for_timeout(400); print('  sem a primeira copia, a segunda vale',g.evaluate(N)==A, '| voltou p/ duas', g.evaluate("!!localStorage.getItem('central-estudos')"))
    g.evaluate("put('mat',{m:{'g-2':1}})"); g.wait_for_timeout(700); A=g.evaluate(N)
    # duas janelas
    h=c.new_page(); h.goto(U+'#hoje'); h.wait_for_function("ready&&JD"); h.evaluate("put('mat',{m:{'g-3':1}})"); g.wait_for_timeout(500); print('  outra janela recebeu',g.evaluate("!!S.mat.m['g-3']")); h.close(); A=g.evaluate(N)
    # tudo offline
    g.evaluate("location.hash='historico'"); g.wait_for_timeout(1800); g.click('[data-a=offAll]'); g.wait_for_function("off.n>=off.z&&off.z",timeout=120000); print('4 baixado',g.evaluate("[off.n,off.z]"))
    s.kill(); s.wait(); c.close(); ext.clear(); c,g=ligar(p); g.goto(U+'#idiomas/ja/genki/3/dialogo'); g.wait_for_function("ready&&JD"); g.wait_for_timeout(500); print('  servidor desligado: abre',g.inner_text('h1'),'| dados',g.evaluate(N)==A)
    X=json.loads(A);Y=json.loads(g.evaluate(N)); [print('   DIF',k,str(X.get(k))[:200],'=>',str(Y.get(k))[:200]) for k in set(X)|set(Y) if X.get(k)!=Y.get(k)]
    g.evaluate("window.__n=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){__n++;return o.apply(this,arguments)};0"); g.locator('.ln [data-a=clip]').first.click(); g.wait_for_timeout(900); print('  audio toca offline',g.evaluate('__n')); print('  leitor de PDF offline',g.evaluate("loadS('pdf.min.js','pdfjsLib').then(x=>!!x.getDocument)"),'| fontes',g.evaluate("document.fonts.check('500 16px Outfit')&&document.fonts.check('16px \"Zen Maru Gothic\"','食')"))
    g.evaluate("document.querySelectorAll('.w')[0].click()"); g.evaluate("A.wrt({w:'食'})"); g.wait_for_timeout(1500); print('  tracos offline',g.evaluate("dlg.querySelectorAll('path').length>5")); g.evaluate("dlg.close()"); g.screenshot(path='/tmp/w2.png'); print('  externos',ext)
    # versao nova
    subprocess.run(['python3','-c',"""
import re,hashlib,json
V='/tmp/site-v'; s=open(V+'/telas.js').read(); s=s.replace("<h1>Hoje</h1>","<h1>Hoje novo</h1>"); open(V+'/telas.js','w').write(s)
w=open(V+'/sw.js').read(); h=hashlib.sha256(s.encode()).hexdigest()[:10]; w=re.sub(r'("telas.js": ")[0-9a-f]+',lambda m:m[1]+h,w); open(V+'/sw.js','w').write(w)"""]); s=sv(); time.sleep(1); open('/tmp/req.log','w').close()
    g.evaluate("location.hash='historico'"); g.wait_for_timeout(300); g.click('[data-a=verN]'); g.wait_for_selector('#nova'); g.screenshot(path='/tmp/w3.png'); print('5 baixou so',[x for x in req() if 'sw.js' not in x]); g.click('#nova button'); g.wait_for_timeout(2500); g.wait_for_function("ready"); g.evaluate("location.hash='hoje'"); g.wait_for_timeout(400); print('  versao nova',g.inner_text('h1'),'| dados iguais',g.evaluate(N)==A)
    g.set_viewport_size({'width':390,'height':844}); g.evaluate("location.hash='historico'"); g.wait_for_timeout(400); g.evaluate("scrollTo(0,1e6)"); g.wait_for_timeout(200); g.screenshot(path='/tmp/w4.png'); print('  sobra',g.evaluate('document.documentElement.scrollWidth-innerWidth'))
    print('Claude citado em botoes',g.evaluate("[...document.querySelectorAll('button')].filter(b=>/Claude/.test(b.textContent)).length")); c.close()
s.kill(); print('ERR',errs)
