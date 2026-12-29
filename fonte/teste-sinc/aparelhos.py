import json,re,time,random,subprocess,sys
from playwright.sync_api import sync_playwright
BASE='http://localhost:8301/index.html'
class FB:
    def __init__(s): s.docs={}; s.us={}; s.tk={}; s.n=0; s.off=set(); s.log=[]; s.antes=None; s.fail=None
    def ts(s): s.n+=1; return '2026-12-28T22:%02d:%02d.%06dZ'%(s.n//60%60,s.n%60,s.n)
    def rota(s,ap):
        def f(r):
            q=r.request; u=q.url
            if ap in s.off: return r.abort()
            H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
            if q.method=='OPTIONS': return r.fulfill(status=200,headers=H)
            def ok(j,c=200): r.fulfill(status=c,headers=H,content_type='application/json',body=json.dumps(j))
            def er(c,m,st=''): ok({'error':{'code':c,'message':m,'status':st}},c)
            if 'identitytoolkit' in u:
                b=json.loads(q.post_data)
                if 'sendOob' in u: return ok({})
                if ':lookup' in u: return ok({'users':[{}]})
                e=b['email']
                if 'signUp' in u:
                    if e in s.us: return er(400,'EMAIL_EXISTS')
                    s.us[e]=b['password']
                elif s.us.get(e)!=b['password']: return er(400,'INVALID_LOGIN_CREDENTIALS')
                uid='u'+re.sub(r'\W','',e); return ok({'email':e,'localId':uid,'idToken':'I'+uid,'refreshToken':'R'+uid,'expiresIn':'3600'})
            if 'securetoken' in u:
                t=re.search(r'refresh_token=R(\w+)',q.post_data); return ok({'id_token':'I'+t[1],'refresh_token':'R'+t[1],'expires_in':'3600'}) if t and 'R'+t[1] not in s.tk else er(400,'TOKEN_EXPIRED')
            uid=q.headers['authorization'][8:]; s.log.append((ap,u.split('documents')[-1]))
            if s.fail: return er(*s.fail)
            if u.endswith(':commit'):
                w=json.loads(q.post_data)['writes'][0]; n=w['update']['name']; assert '/usuarios/'+uid+'/' in n
                if s.antes: h=s.antes; s.antes=None; h()
                d=s.docs.get(n); c=w['currentDocument']
                if 'exists' in c and d: return er(409,'exists','ALREADY_EXISTS')
                if 'updateTime' in c and not d: return er(404,'nf','NOT_FOUND')
                if 'updateTime' in c and d['updateTime']!=c['updateTime']: return er(400,'stale','FAILED_PRECONDITION')
                t=s.ts(); s.docs[n]={'name':n,'fields':{**w['update']['fields'],'u':{'timestampValue':t}},'updateTime':t}; return ok({'writeResults':[{'updateTime':t}]})
            if ':runQuery' in u:
                b=json.loads(q.post_data)['structuredQuery']; c=b.get('where',{}).get('fieldFilter',{}).get('value',{}).get('timestampValue','')
                L=sorted((d for n,d in s.docs.items() if '/usuarios/'+uid+'/' in n and d['updateTime']>c),key=lambda d:d['updateTime']); return ok([{'document':d} for d in L] or [{'readTime':'x'}])
            d=[d for n,d in s.docs.items() if u.endswith(n)]; return ok(d[0]) if d else er(404,'nf','NOT_FOUND')
        return f
T=0; F=0
def ck(n,c,x=''):
    global T,F; T+=1; F+=not c; print(('ok   ' if c else 'FALHA'),n,x if not c else '')
srv=subprocess.Popen(['python3','-m','http.server','8301','-d','/home/claude/web/site'],stdout=-3,stderr=-3); time.sleep(1); E=[]
with sync_playwright() as p:
    b=p.chromium.launch(); fb=FB()
    def ap(nome,S=None,w=1280,h=860,f=None):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block'); c.route(re.compile('googleapis'),(f or fb).rota(nome)); g=c.new_page(); g.on('pageerror',lambda e:E.append(nome+': '+str(e)[:250])); g.goto(BASE)
        if S is not None: g.evaluate("s=>{localStorage.setItem('central-estudos',JSON.stringify(s));localStorage.setItem('central-estudos-t',Date.now())}",S); g.reload()
        g.wait_for_function("ready&&JD&&chefe"); return g
    def conta(g,cria,e='f@x.com',s='senha-boa-1'):
        g.evaluate("location.hash='ajustes'"); g.click('[data-a=%s]'%('sCria' if cria else 'sEntra')); g.fill('dialog [name=e]',e); g.fill('dialog [name=s]',s)
        if cria: g.fill('dialog [name=r]',s)
        g.click('dialog .b.p')
    def si(*gs):
        for g in gs: g.evaluate("(async()=>{await sP;await sinc();await sP;await sinc()})()")
    def dados(g): return g.evaluate("(()=>{const o={};for(const n in S){const I=itens(n,S[n]);for(const k in I)if(!ehLog(n)||Object.keys(nums1(I[k])).length)o[n+'|'+k.replace(SEP,'|')]=ehLog(n)?JSON.stringify(Object.entries(nums1(I[k])).sort()):JSON.stringify(I[k])}return o})()")
    dif=lambda a,b:{k:(a.get(k),b.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)}
    c=lambda r:{'q':1,'k':0,'i':5,'e':2.5,'r':r,'l':0,'g':1,'n':'2026-12-28','d':1798900000000}
    PC={'srs-ja':{'s':{'h-1':c(3),'h-2':c(1),'h-3':c(5)}},'log-2026-12':{'m':{'2026-12-28_l-ja':{'s':180,'q':10,'e':2}}},'mat':{'m':{'g-1':1}},'cfg':{'goal':20,'lvl':5,'timer':{'t0':0}}}
    CEL={'srs-ja':{'s':{'h-2':c(4),'h-3':c(2),'h-9':c(1)}},'log-2026-12':{'m':{'2026-12-28_l-ja':{'s':60},'2026-12-27_l-ja':{'s':300}}},'mat':{'m':{'g-2':1}},'cfg':{'goal':9}}
    A=ap('pc',PC); conta(A,1); A.wait_for_function("document.querySelector('#toast').textContent.includes('sincronizado')"); ck('cria conta e envia',len(fb.docs)==4,list(fb.docs)); ck('texto da tela','Tudo sincronizado' in A.inner_text('#sinc') and 'f@x.com' in A.inner_text('#sinc')); A.wait_for_timeout(500)
    ck('senha nao fica guardada','senha-boa' not in A.evaluate("JSON.stringify(localStorage)"))
    B=ap('cel',CEL,390,844); conta(B,0,s='senha-errada'); B.wait_for_function("document.querySelector('#ser')?.textContent.includes('conferem')"); ck('senha errada avisa',1); B.fill('dialog [name=s]','senha-boa-1'); B.click('dialog .b.p'); B.wait_for_function("document.querySelector('#toast').textContent.includes('sincronizado')"); si(A,B,A)
    a,bb=dados(A),dados(B); a.pop('cfg|bk',0); d={k:v for k,v in dif(a,bb).items() if 'timer' not in k}; ck('iguais depois do 1o login',not d,d)
    S=A.evaluate('S'); L=S['log-2026-12']['m']; ck('cartoes juntos, vale o mais estudado',[S['srs-ja']['s'][k]['r'] for k in('h-1','h-2','h-3','h-9')]==[3,4,5,1]); ck('horas somam',L['2026-12-28_l-ja']=={'s':240,'q':10,'e':2} and L['2026-12-27_l-ja']['s']==300,L); ck('licoes juntas',S['mat']['m']=={'g-1':1,'g-2':1})
    A.evaluate("put('est',{m:{e1:{n:'Curso',s:1,m:[['a',0]]}}});addTime('l-ja',100)"); A.wait_for_timeout(3600); B.evaluate('sinc()'); B.wait_for_timeout(400); ck('muda no PC, aparece no celular',B.evaluate("S.est?.m.e1?.n=='Curso'&&S['log-2026-12'].m['2026-12-28_l-ja']?.s>=240"))
    B.evaluate("put('est',{m:{e1:null}})"); si(B,A); ck('exclusao chega',A.evaluate("!S.est?.m?.e1"))
    # sem internet nos dois
    k=A.evaluate("today()"); t0=A.evaluate("logs(today())['l-ja']?.s||0"); fb.off={'pc','cel'}
    A.evaluate("addTime('l-ja',50);putS('ja',{'h-5':%s})"%json.dumps(c(1))); B.evaluate("addTime('l-ja',70);putS('ja',{'h-6':%s})"%json.dumps(c(1))); si(A,B); A.evaluate("location.hash='ajustes'"); A.wait_for_timeout(200); ck('avisa sem internet','Sem internet' in A.inner_text('#sinc'),A.inner_text('#sinc'))
    A.reload(); A.wait_for_function("ready&&chefe"); fb.off=set(); si(A,B,A); ck('offline nos dois: soma e junta',A.evaluate("logs(today())['l-ja'].s")==t0+120 and B.evaluate("logs(today())['l-ja'].s")==t0+120 and A.evaluate("!!S['srs-ja'].s['h-6']") and B.evaluate("!!S['srs-ja'].s['h-5']"),(t0,A.evaluate("logs(today())")))
    # disputa no meio do envio
    def meio():
        n=[x for x in fb.docs if x.endswith('/mat')][0]; d=fb.docs[n]; j=json.loads(d['fields']['j']['stringValue']); j['m\x01g-77']=[int(time.time()*1000),'1']; t=fb.ts(); fb.docs[n]={**d,'fields':{'j':{'stringValue':json.dumps(j)},'u':{'timestampValue':t}},'updateTime':t}
    si(A); A.evaluate("put('mat',{m:{'g-50':1}})"); fb.antes=meio; si(A); si(B); ck('disputa no envio nao perde nada',B.evaluate("!!S.mat.m['g-50']&&!!S.mat.m['g-77']") and A.evaluate("!!S.mat.m['g-77']"))
    # fecha no meio de aplicar
    B.evaluate("addTime('l-ja',33);put('mat',{m:{'g-60':1}})"); si(B); t=A.evaluate("logs(today())['l-ja'].s")
    A.evaluate("(async()=>{await sP;const g=gravaS;const m0=salvaZ;let x=0;window.__p=1;IDBG.set=(o=>async function(k,v){await o(k,v);if(k==='sinc'&&v.j){await new Promise(()=>{})}})(IDBG.set);sinc()})()"); A.wait_for_timeout(500); ck('travou antes de aplicar',A.evaluate("!S.mat.m['g-60']")); A.reload(); A.wait_for_function("ready&&chefe"); si(A,B,A); ck('retoma sem dobrar',A.evaluate("logs(today())['l-ja'].s")==t+33 and B.evaluate("logs(today())['l-ja'].s")==t+33 and A.evaluate("!!S.mat.m['g-60']"),(t,A.evaluate("logs(today())")))
    # dados sumiram
    n=len(dados(A)); A.evaluate("(async()=>{localStorage.removeItem('central-estudos');localStorage.removeItem('central-estudos-t');S={};memo={};await IDBG.set('dados',{t:1,S:{}})})()"); si(A,B); ck('sumico nao apaga os outros',len(dados(B))>=n-2 and A.evaluate("!!S.mat.m['g-60']"),(n,len(dados(B))))
    # copia vinda de backup
    C=ap('tab',A.evaluate('S')); t9=A.evaluate("logs(today())['l-ja'].s"); C.evaluate("addTime('l-ja',40)"); conta(C,0); C.wait_for_function("document.querySelector('#toast').textContent.includes('sincronizado')"); si(C,A,B); t=A.evaluate("logs(today())['l-ja'].s"); ck('copia de backup nao dobra',t==C.evaluate("logs(today())['l-ja'].s")==t9+40,(t9,t))
    # restaurar backup
    A.evaluate("bkPut({mat:{m:{'g-1':1}},'log-2026-12':{m:{'2026-12-27_l-ja':{s:300}}}})"); si(A,B,C); ck('restaurar backup vale em todos',B.evaluate("JSON.stringify(S.mat.m)")=='{"g-1":1}' and B.evaluate("allLogs().reduce((a,x)=>a+(x.s||0),0)")==300,B.evaluate("[S.mat,S['log-2026-12']]"))
    # aleatorio
    random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 7); G={'pc':A,'cel':B,'tab':C}; tot=B.evaluate("allLogs().reduce((a,x)=>a+(x.s||0),0)")
    for i in range(140):
        nm=random.choice(list(G)); g=G[nm]; r=random.random()
        if r<.2: fb.off^={nm}
        elif r<.45: s=random.randint(1,99); tot+=s; g.evaluate("s=>addTime('l-ja',s,'2026-12-%02d')"%random.randint(1,28),s)
        elif r<.6: g.evaluate("i=>putS('ja',{['h-'+i]:{r:%d,g:1}})"%random.randint(1,9),random.randint(1,12))
        elif r<.7: g.evaluate("i=>put('mat',{m:{['g-'+i]:null}})",random.randint(1,12))
        elif r<.8: g.evaluate("i=>put('mat',{m:{['g-'+i]:1}})",random.randint(1,12))
        elif r<.85: g.reload(); g.wait_for_function("ready&&chefe")
        else: g.evaluate("void sinc()")
    fb.off=set(); si(A,B,C,A,B,C); x,y,z=map(dados,(A,B,C)); 
    for o in(x,y,z): [o.pop(k) for k in list(o) if 'timer' in k or k=='cfg|bk']
    ck('140 acoes ao acaso: 3 aparelhos iguais',not dif(x,y) and not dif(y,z),(dif(x,y),dif(y,z))); q=A.evaluate("allLogs().reduce((a,x)=>a+(x.s||0),0)"); ck('horas exatas',q==tot,(q,tot))
    fb.log.clear(); si(A); ck('parado gasta pouco',len(fb.log)==2,fb.log)
    # sessao vencida, erro de regra, sair
    fb.fail=(403,'Missing or insufficient permissions.','PERMISSION_DENIED'); si(B); B.evaluate("location.hash='ajustes'"); B.wait_for_timeout(200); ck('avisa regra','regras' in B.inner_text('#sinc')); fb.fail=None
    fb.tk={'Rufxcom':1}; B.evaluate("conta1.exp=0"); si(B); B.wait_for_timeout(300); ck('sessao vencida pede login','sessão terminou' in B.inner_text('#sinc')); B.screenshot(path='/tmp/s_cel.png'); fb.tk={}
    B.click('[data-a=sEntra]'); B.wait_for_timeout(200); ck('login cabe no celular',B.evaluate("document.documentElement.scrollWidth<=innerWidth&&dlg.getBoundingClientRect().right<=innerWidth")); B.screenshot(path='/tmp/s_login.png'); B.keyboard.press('Escape')
    A.evaluate("location.hash='ajustes'"); A.locator('#sinc').scroll_into_view_if_needed(); A.wait_for_timeout(300); A.screenshot(path='/tmp/s_pc.png'); n=len(dados(A)); A.click('[data-a=sSair]'); A.click('dialog .b.p'); A.wait_for_timeout(300); ck('sair guarda o progresso',len(dados(A))==n and 'Entrar' in A.inner_text('#sinc'))
    b.close()
srv.kill(); print('ERROS',E); print(T-F,'de',T)
