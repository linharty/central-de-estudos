# Só pergunta: não cria conta nem grava nada no projeto real.
import subprocess,time,os,sys
from playwright.sync_api import sync_playwright
W=sys.argv[1]; pr=subprocess.Popen(['xvfb-run','-a',W+'/node_modules/electron/dist/electron',W,'--no-sandbox','--remote-debugging-port=9333'],env={**os.environ,'CENTRAL_BASE':'http://localhost:1/','CENTRAL_DADOS':'/tmp/d','CENTRAL_SITE':sys.argv[2]})
with sync_playwright() as p:
    for _ in range(60):
        try: g=p.chromium.connect_over_cdp('http://localhost:9333').contexts[0].pages[0]; break
        except Exception: time.sleep(1)
    g.wait_for_function('ready&&JD'); print('origem',g.evaluate('location.origin'))
    print('login pelo programa do PC:',g.evaluate("auth('signInWithPassword',{email:'ninguem@exemplo.invalid',password:'nao-existe-1',returnSecureToken:true}).then(()=>'entrou',e=>e.rede?'REDE':e.http+' '+e.message)"))
    print('renovar sessao:',g.evaluate("pede(FBT+'?key='+FB.k,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token=x'}).then(()=>'ok',e=>e.rede?'REDE':e.http+' '+e.message)"))
    for c in ('/usuarios/x/progresso/mat','/outra/x'): print('ler sem login',c,g.evaluate("c=>pede(FBF+c).then(()=>'LEU',e=>e.rede?'REDE':e.http+' '+e.message)",c))
os.system('pkill electron')
