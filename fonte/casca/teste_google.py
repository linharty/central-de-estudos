import subprocess,time,shutil,os,json,re,base64,urllib.parse as U,sys
sys.path.insert(0,'/tmp')
from playwright.sync_api import sync_playwright
W='/home/claude/casca/win'; D='/tmp/dados_g'; AB='/tmp/abre.txt'; shutil.rmtree(D,ignore_errors=True)
src=open('/home/claude/web/teste_sinc.py').read(); exec(src[src.index('class FB'):src.index('T=0; F=0')]); fb=FB(); fb.us['eu@gmail.com']='x'
def ck(n,c,x=''): print('ok   ' if c else 'FALHA',n,'' if c else x)
def jwt(n,e='eu@gmail.com'): b=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('='); return b({})+'.'+b({'nonce':n,'email':e})+'.x'
pr=subprocess.Popen(['xvfb-run','-a',W+'/node_modules/electron/dist/electron',W,'--no-sandbox','--remote-debugging-port=9333'],env={**os.environ,'CENTRAL_BASE':'http://localhost:1/','CENTRAL_DADOS':D,'CENTRAL_SITE':'/home/claude/web/site','CENTRAL_ABRE':AB},stdout=-3,stderr=-3)
with sync_playwright() as p:
    for _ in range(60):
        try: c=p.chromium.connect_over_cdp('http://localhost:9333').contexts[0]; g=c.pages[0]; break
        except Exception: time.sleep(.5)
    ped=[]; base=fb.rota('pc')
    def rota(r):
        q=r.request
        if 'signInWithIdp' in q.url and q.method=='POST':
            b=json.loads(q.post_data); ped.append(b); t=U.parse_qs(b['postBody'])['id_token'][0]; e=json.loads(base64.urlsafe_b64decode(t.split('.')[1]+'==')) ['email']; uid='u'+re.sub(r'\W','',e)
            return r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps({'email':e,'localId':uid,'idToken':'I'+uid,'refreshToken':'R'+uid,'expiresIn':'3600'}))
        base(r)
    c.route(re.compile('identitytoolkit|securetoken|firestore'),rota); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.wait_for_function('ready&&JD&&chefe'); g.wait_for_timeout(2500); g.evaluate("$('#toast').textContent='';addTime('l-ja',90);location.hash='historico'"); nav=p.chromium.launch(); n=nav.new_page()
    def pede():
        if os.path.exists(AB): os.remove(AB)
        g.evaluate("A.sGoogle()")
        for _ in range(50):
            if os.path.exists(AB) and os.path.getsize(AB)>50: break
            time.sleep(.1)
        if not os.path.exists(AB): print('SEM ARQUIVO',repr(g.inner_text('#toast')),g.evaluate('gOn'),subprocess.run("ss -ltnp | grep 47813",shell=True,capture_output=True,text=True).stdout); os._exit(1)
        u=open(AB).read(); return u,{k:v[0] for k,v in U.parse_qs(U.urlparse(u).query).items()}
    ck('botoes',g.locator('#sinc button').all_inner_texts()==['Entrar com Google','Entrar com e-mail','Criar conta com e-mail'],g.locator('#sinc button').all_inner_texts())
    u,q=pede(); ck('abre o Google certo',u.startswith('https://accounts.google.com/o/oauth2/v2/auth?') and q['redirect_uri']=='http://localhost:47813/entrar' and q['client_id'].endswith('.apps.googleusercontent.com'),u)
    n.goto('http://localhost:47813/entrar#id_token='+jwt(q['nonce'])+'&state=errado'); n.wait_for_function("t.textContent!='Entrando'"); ck('estado errado recusado',n.inner_text('h1')=='Não deu certo' and not ped)
    ck('outro endereco recusado',subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','-H','Host: mau.com','http://127.0.0.1:47813/entrar'],capture_output=True,text=True).stdout=='403')
    n.goto('about:blank'); n.goto('http://localhost:47813/entrar#id_token='+jwt('outro')+'&state='+q['state']); time.sleep(1.5); ck('nonce trocado recusado',not ped and 'não concluiu' in g.inner_text('#toast'),g.inner_text('#toast'))
    for _ in range(12): u,q=pede()
    print('12 toques seguidos ok'); n.goto('about:blank'); n.goto('http://localhost:47813/entrar#error=access_denied&state='+q['state']); time.sleep(1); ck('cancelar nao mostra erro',not ped and not g.evaluate('gOn'),g.evaluate('gOn'))
    time.sleep(1.6); u,q=pede(); n.goto('about:blank'); n.goto('http://localhost:47813/entrar#id_token='+jwt(q['nonce'])+'&state='+q['state']); g.wait_for_function("document.querySelector('#toast').textContent.includes('sincronizado')",timeout=15000)
    ck('entra e sincroniza',ped and 'eu@gmail.com' in g.inner_text('#sinc') and len(fb.docs)>0); ck('some da barra do navegador','id_token' not in n.url); n.screenshot(path='/tmp/g_nav.png')
    time.sleep(2); ck('porta fecha',subprocess.run(['curl','-s','http://127.0.0.1:47813/entrar']).returncode==7)
    g.evaluate("(()=>{const c=jaDecks()[0].cards;putS('ja',{[c[0].id]:{g:1,r:1,q:1,d:Date.now()-1e6,n:today()},[c[1].id]:{g:1,r:1,q:1,d:inDays(3),n:today()}})})()")
    g.locator('#lem').scroll_into_view_if_needed(); g.click('#lem input'); g.wait_for_function("document.querySelector('#toast').textContent.includes('ligado')"); g.select_option('#lem select','07:30'); g.wait_for_timeout(1500); j=json.load(open(D+'/lembrete.json')); ck('lembrete guardado',j['on'] and j['h']=='07:30' and sorted(j['venc'].values())==[1,2],j); g.screenshot(path='/tmp/g_app.png')
    ck('continua marcado',g.is_checked('#lem input') and g.eval_on_selector('#lem select','e=>e.value')=='07:30'); print('ERR',er)
subprocess.run(['pkill','-f','remote-debugging-port=9333'])
print(subprocess.run(['node','-e',"""const L=require('/home/claude/casca/win/lembrete.js'),x=new L('%s',null);const d=(o,h)=>{x.d={on:true,...o};return x.texto(h)};console.log([d({venc:{'2026-12-28':3,'2026-12-31':9}},'2026-12-30'),d({venc:{'2026-12-28':1}},'2026-12-28'),d({venc:{'2026-12-28':0},ult:'2026-12-28'},'2026-12-28'),d({venc:{}},'2026-12-28'),(x.d.on=false,x.texto())])"""%D],capture_output=True,text=True).stdout)
