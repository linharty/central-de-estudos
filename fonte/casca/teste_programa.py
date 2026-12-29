import subprocess,time,shutil,os,json
from playwright.sync_api import sync_playwright
W='/home/claude/casca/win'; D='/tmp/dados_p'; S='/tmp/srv_p'; K='/home/claude/chave/programa.pem'
shutil.rmtree(D,ignore_errors=True); shutil.rmtree(S,ignore_errors=True); shutil.copytree('/home/claude/web/site',S)
def ck(n,c,x=''): print('ok   ' if c else 'FALHA',n,'' if c else x)
srv=subprocess.Popen(['python3','-m','http.server','8300','-d',S],stdout=-3,stderr=-3)
def lanca(ex=()): return subprocess.Popen([W+'/node_modules/electron/dist/electron',W,'--no-sandbox','--remote-debugging-port=9333','--use-fake-device-for-media-stream',*ex],env={**os.environ,'DISPLAY':':77','CENTRAL_BASE':'http://localhost:8300/','CENTRAL_DADOS':D,'CENTRAL_SITE':'/home/claude/web/site'},stdout=open('/tmp/el.log','a'),stderr=-2)
def pega(p,n=60):
    for _ in range(n):
        try: g=p.chromium.connect_over_cdp('http://localhost:9333').contexts[0].pages[0]; g.wait_for_function("ready&&JD",timeout=20000); return g
        except Exception: time.sleep(.5)
    raise SystemExit('nao abriu')
def mata(): subprocess.run(['pkill','-f','remote-debugging-port=9333']); time.sleep(2)
def pub(d,v): subprocess.run(['node','/home/claude/casca/faz-programa.js',d,S,v,K],check=True,stdout=-3)
est=lambda: json.load(open(D+'/programa/estado.json')) if os.path.exists(D+'/programa/estado.json') else {}
v=lambda g: g.evaluate("CA.programaV()")
with sync_playwright() as p:
    lanca(); g=pega(p); ck('abre a 1.2.0',v(g)=='1.2.0'); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.evaluate("put('mat',{m:{'g-1':1}})")
    ck('sem programa novo',g.evaluate("CA.programa()") in('igual','erro'),g.evaluate("CA.programa()"))
    pub('/tmp/w2','1.2.1'); m=json.load(open(S+'/programa.json'))
    x=json.loads(json.dumps(m)); x['win']['ass']='A'*86+'=='; json.dump(x,open(S+'/programa.json','w')); ck('assinatura falsa recusada',g.evaluate("CA.programa()")=='erro')
    x=json.loads(json.dumps(m)); x['win']['v']='1.9.9'; json.dump(x,open(S+'/programa.json','w')); ck('versao trocada recusada',g.evaluate("CA.programa()")=='erro')
    f=S+'/'+m['win']['arq']; b=open(f,'rb').read(); open(f,'wb').write(b+b'x'); json.dump(m,open(S+'/programa.json','w')); ck('arquivo adulterado recusado',g.evaluate("CA.programa()")=='erro'); open(f,'wb').write(b)
    g.evaluate("location.hash='historico'"); g.wait_for_timeout(300); g.click('[data-a=verN]'); g.wait_for_selector('#nova',timeout=15000); ck('cartao de sempre',1); g.click('[data-a=novaV]'); time.sleep(4)
    g=pega(p); ck('reabriu na 1.2.1',v(g)=='1.2.1',(v(g),est().get('prova'))); g.wait_for_timeout(1500); ck('confirmada',est()['prova'] is False); ck('progresso igual',g.evaluate("S.mat.m['g-1']")==1)
    mata(); lanca(); g=pega(p); ck('continua na 1.2.1',v(g)=='1.2.1')
    # versao quebrada
    pub('/tmp/w3','1.2.2'); ck('acha a quebrada',g.evaluate("CA.programa()")=='nova'); g.evaluate("void CA.programaTroca()"); time.sleep(5); g=pega(p); ck('quebrada volta para a 1.2.1',v(g)=='1.2.1',v(g)); ck('nao insiste na quebrada',g.evaluate("CA.programa()")=='igual' and est().get('ruim')=='1.2.2',est().get('ruim'))
    # microfone
    ck('microfone liberado, camera nao',g.evaluate("navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{s.getTracks().forEach(t=>t.stop());return 1},e=>e.name)")==1 and g.evaluate("navigator.mediaDevices.getUserMedia({video:true}).then(()=>1,e=>e.name)")=='NotAllowedError')
    er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_viewport_size({'width':1366,'height':860}) if 0 else None
    g.evaluate("A.info({i:'w5-5'})"); g.wait_for_timeout(500); g.click('dialog [data-a=vzA]'); g.wait_for_function("VZ.tA?.length>5",timeout=10000); g.click('#vzr'); g.wait_for_timeout(2500); ck('gravando',g.inner_text('#vzr')=='Parar',g.inner_text('#vzs')); g.click('#vzr'); g.wait_for_function("!VZ.rec&&VZ.my",timeout=8000); ck('gravou e decodificou',g.evaluate("VZ.my.duration")>1.5); g.wait_for_timeout(300); g.screenshot(path='/tmp/o_voz.png'); g.keyboard.press('Escape')
    # sequencia
    g.evaluate("location.hash='idiomas/ja/treinos';0"); g.evaluate("U.v='idiomas';U.lang='ja';U.lt='treino';U.ql=5;render()"); g.wait_for_timeout(500); g.locator('[data-a=ovA]').first.scroll_into_view_if_needed(); g.screenshot(path='/tmp/o_tre.png'); g.locator('[data-a=ovA]').first.click(); g.wait_for_timeout(300); g.screenshot(path='/tmp/o_dlg.png'); g.select_option('dialog [name=vz]','1'); g.select_option('dialog [name=ps]','900'); g.click('dialog .b.p'); g.wait_for_timeout(700); ck('tocando',g.evaluate('OV.on&&OV.L.length>50'),g.evaluate('[OV.on,OV.L.length]')); g.screenshot(path='/tmp/o_bar.png'); t=time.time(); g.wait_for_function('OV.i>=2',timeout=30000); ck('avanca sozinho',1); print('   %.1fs por palavra'%((time.time()-t)/2))
    g.click('[data-a=ovPP]'); i=g.evaluate('OV.i'); g.wait_for_timeout(4000); ck('pausa',g.evaluate('OV.i')==i and not g.evaluate('OV.on')); g.click('[data-a=ovPP]'); g.click('[data-a=ovPr]'); g.wait_for_timeout(200); ck('proxima',g.evaluate('OV.i')>=i+1); g.click('[data-a=ovF]'); ck('fecha',g.locator('#ov').count()==0); print('ERR',er)
mata(); srv.kill()
