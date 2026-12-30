# Gera a versão instalável a partir do mesmo app. Uso: python3 build.py [saida]
import os,sys,shutil,hashlib,json,re,datetime
from playwright.sync_api import sync_playwright
A='/home/claude/app'; W='/home/claude/web'; O=sys.argv[1] if len(sys.argv)>1 else W+'/site'; N=W+'/src'
shutil.rmtree(O,ignore_errors=True); shutil.copytree(A,O)
def sub(f,a,b,n=1):
    p=f'{O}/{f}'; s=open(p).read(); assert s.count(a)==n,(f,a[:60],s.count(a)); open(p,'w').write(s.replace(a,b))
# fontes locais
os.makedirs(O+'/fontes'); css=''; FS='/home/claude/fnt/node_modules/@fontsource/'
for fam,d,ws in (('DM Sans','dm-sans',(400,500,600,700)),('Outfit','outfit',(400,500,600,700)),('Zen Maru Gothic','zen-maru-gothic',(500,700))):
    for w in ws:
        for sb,ur in (('latin-ext','U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'),('latin','U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2212'))+((('japanese','U+3000-30FF,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF'),) if 'Zen' in fam else ()):
            n=f'{d}-{sb}-{w}-normal.woff2'; shutil.copy(FS+d+'/files/'+n,O+'/fontes/'+n); css+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(fontes/{n}) format('woff2');unicode-range:{ur}}}\n"
    lic=[x for x in os.listdir(FS+d) if x.upper().startswith('LICENSE')]
    if lic: shutil.copy(f'{FS}{d}/{lic[0]}',f'{O}/fontes/LICENCA-{d}.txt')
s=open(O+'/index.html').read()
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>\n?','',s); s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
s=s.replace('width=device-width,initial-scale=1"','width=device-width,initial-scale=1,viewport-fit=cover"')
s=s.replace('<title>Central de estudos</title>','''<title>Central de estudos</title>
<meta name="robots" content="noindex"><meta name="theme-color" content="#0e0f12"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Estudos"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="app.webmanifest"><link rel="icon" href="icones/192.png"><link rel="apple-touch-icon" href="icones/180.png">
<style>
'''+css+'''</style>''')
s=s.replace('</style>\n<div id="app"><aside>','''/* app instalado: respeita câmera, cantos e barra do aparelho */
.eu{display:flex;align-items:center;background:none;color:var(--ink);position:relative}.av{width:36px;height:36px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-content:center;font:500 17px/1 Outfit,sans-serif;overflow:hidden;flex:none}.av img{width:100%;height:100%;object-fit:cover;display:block}.av.g{width:48px;height:48px;font-size:21px}.avb{position:relative;flex:none;border-radius:50%;padding:0;min-height:0}.avb i{position:absolute;inset-inline-end:-4px;bottom:-4px;width:24px;height:24px;border-radius:50%;background:#2a2f39;border:2px solid var(--bg);color:#fff;display:grid;place-items:center}.avb i svg{width:13px;height:13px}.avb:hover .av{filter:brightness(1.15)}.avb:hover i{background:var(--blue)}.eup .av.g{width:72px;height:72px;font-size:30px}.eup .avb i{width:28px;height:28px}.eup .avb i svg{width:15px;height:15px}.euh.eup{gap:20px;overflow:visible}.eup>div{justify-items:start;flex:1}.eup h2{width:100%}#eum .euh{overflow:visible}#eum button.avb{display:block;width:48px;height:48px;min-height:0;padding:0;border-radius:50%;background:none;flex:none}#eum .avb i svg{width:13px;height:13px;color:#fff}.av svg.i{width:20px;height:20px}aside .eu{margin-top:auto;flex-direction:column;gap:6px;padding:10px 4px;border-radius:12px;width:100%;font-size:15px;color:#c6cbd4}aside .eu:hover,aside .eu[aria-expanded=true]{background:#1e2229}.eun{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eua{position:absolute;width:12px;height:12px;border-radius:50%;background:#f0b429;border:2px solid var(--side,#0b0c0e);top:8px;left:calc(50% + 10px)}#top .eu{display:none}
#eum{position:fixed;z-index:8;left:12px;bottom:92px;width:304px;background:#1e2229;border:1px solid #3a4150;border-radius:16px;padding:8px;box-shadow:0 18px 48px rgba(0,0,0,.6);max-height:calc(100vh - 110px);overflow:auto;animation:eu .14s ease-out}@keyframes eu{from{opacity:0;transform:translateY(6px)}}.euh{display:flex;align-items:center;gap:14px;min-width:0}#eum .euh{padding:10px}.euh>div{min-width:0;display:grid;gap:2px}.euh b{font-size:17px;font-weight:600}.euh b,.euh span:not(.av){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#eum .euh span.mut{font-size:14.5px}#eum hr{border:0;border-top:1px solid #343a46;margin:6px 4px}#eum button{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:8px 10px;border-radius:10px;background:none;color:var(--ink);font-size:16px;text-align:start}#eum button:hover,#eum button:focus-visible{background:#2b303a}#eum button span{flex:1}#eum small{font-size:14.5px;color:var(--mut)}#eum svg.i{width:20px;height:20px;color:var(--mut)}.aj{display:grid;gap:36px;padding-top:8px;max-width:760px}.aj>section+section{border-top:1px solid var(--line);padding-top:32px}.aj h2{scroll-margin-top:80px}#euc{width:min(256px,100%);aspect-ratio:1;border-radius:50%;justify-self:center;margin-inline:auto;display:block;touch-action:none;cursor:grab;border:1px solid #3a4150}#euc:active{cursor:grabbing}#euz{accent-color:var(--blue);padding:0;border:0;background:none;min-height:44px;width:100%}.lk{background:none;padding:0;color:#7ba4ff;text-decoration:underline;font:inherit;min-height:32px}
@media(max-width:820px){aside .eu{display:none}#top .eu{display:flex;flex:none;width:44px;height:44px;justify-content:center;margin-inline-end:-4px}#top .eun{display:none}#top .av{width:32px;height:32px;font-size:15px}#top .eua{top:4px;left:auto;right:4px}#top #timer{flex:1;width:auto;min-width:0}#eum{left:auto;right:12px;top:calc(54px + env(safe-area-inset-top,0px));bottom:auto;width:min(304px,calc(100vw - 24px));max-height:calc(100vh - 140px)}.aj{gap:28px}.aj>section+section{padding-top:24px}}@media(prefers-reduced-motion:reduce){#eum{animation:none}}.nova{position:fixed;z-index:9;top:76px;right:24px;width:372px;display:grid;gap:16px;background:#1e2229;border:1px solid #3a4150;border-radius:18px;padding:18px;box-shadow:0 18px 48px rgba(0,0,0,.6);animation:nv .32s cubic-bezier(.2,.8,.2,1)}.nova .nt{display:grid;gap:4px}.nova .nt b{font:500 18px/1.3 Outfit,sans-serif}.nova .nt span{color:var(--mut)}.nova .nb{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.nova .b:not(.p){background:#2b303a}@keyframes nv{from{opacity:0;transform:translateY(-16px)}}@media(max-width:720px){.nova{top:calc(56px + env(safe-area-inset-top,0px));left:12px;right:12px;width:auto;padding:16px}}@media(prefers-reduced-motion:reduce){.nova{animation:none}}
@media(max-width:820px){#pg{padding-top:env(safe-area-inset-top,0px)}}body{padding-inline:env(safe-area-inset-left,0px) env(safe-area-inset-right,0px)}
</style>
<div id="app"><aside>''')
s=s.replace('<script src="start.js">','<script src="versao.js"></script><script src="guarda.js"></script><script src="sinc.js"></script><script src="lembrete.js"></script><script src="conta.js"></script><script src="start.js">'); assert 'guarda.js' in s and 'webmanifest' in s and '.nova{' in s and 'googleapis' not in s
open(O+'/index.html','w').write(s)
sub('biblioteca.js','Marcadores, anotações e progresso acompanham sua conta.','Marcadores, anotações e progresso acompanham sua conta e vão no backup; os PDFs, não.')
shutil.copy(N+'/guarda.js',O); shutil.copy(N+'/sinc.js',O); shutil.copy(N+'/lembrete.js',O); shutil.copy(N+'/conta.js',O)
os.makedirs(O+'/icones')
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,z,full,pad in (('192',192,0,0),('512',512,0,0),('180',180,1,0),('512-mascara',512,1,1)):
        g=b.new_page(viewport={'width':z,'height':z}); g.goto('file://'+N+'/icone.html'); g.evaluate(f"s.setAttribute('width',{z});s.setAttribute('height',{z});{'a.setAttribute(`rx`,0);b.setAttribute(`rx`,0);' if full else ''}{'s.querySelector(`g`).setAttribute(`transform`,`translate(41 41) scale(.84)`);' if pad else ''}"); g.screenshot(path=f'{O}/icones/{n}.png',omit_background=True)
json.dump({'name':'Central de estudos','short_name':'Estudos','description':'Concurso, idiomas e estudos em um lugar.','lang':'pt-BR','id':'./','start_url':'./','scope':'./','display':'standalone','background_color':'#0e0f12','theme_color':'#0e0f12','icons':[{'src':'icones/192.png','sizes':'192x192','type':'image/png'},{'src':'icones/512.png','sizes':'512x512','type':'image/png'},{'src':'icones/512-mascara.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],'shortcuts':[{'name':'Idiomas','url':'./#idiomas'},{'name':'Concurso','url':'./#concurso'},{'name':'Histórico','url':'./#historico'}]},open(O+'/app.webmanifest','w'),ensure_ascii=False,indent=1)
agora=datetime.datetime.now(datetime.timezone.utc); v=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%d/%m/%Y, %H:%M'); open(O+'/versao.js','w').write(f"const VERSAO = '{v}';\n")
open(O+'/.nojekyll','w').write('')
F={}
for r,_,fs in os.walk(O):
    for f in fs:
        q=os.path.relpath(os.path.join(r,f),O)
        if f.startswith('.') or q in('sw.js','LEIA-ME.md') or 'LICENCA' in f: continue
        F[q]=hashlib.sha256(open(os.path.join(r,f),'rb').read()).hexdigest()[:10]
# lista usada pelo programa do Windows e pelo app do Android para se atualizar
G={q:hashlib.sha256(open(f'{O}/{q}','rb').read()).hexdigest() for q in F}
json.dump({'n':int(agora.timestamp()),'versao':v,'arquivos':G},open(O+'/arquivos.json','w'),ensure_ascii=False,sort_keys=True,indent=0)
base=[q for q in F if not q.startswith(('voz2/','lib/'))]
open(O+'/sw.js','w').write(open(N+'/sw.js').read().replace('__FILES__',json.dumps(F,sort_keys=True)).replace('__BASE__',json.dumps(sorted(base))))
open(O+'/LEIA-ME.md','w').write('# Central de estudos\n\nApp pessoal de estudos. Funciona no navegador e pode ser instalado.\nO progresso fica no aparelho de quem usa; nada é enviado para este repositório. Com login, o progresso é guardado também no Firebase do dono do app.\n\nCréditos e licenças do conteúdo de japonês: no app, em Idiomas, Materiais, Livros em PDF.\n')
import subprocess
J=re.findall(r'<script src="([^"]+)">',open(O+'/index.html').read()); open('/tmp/junto.js','w').write('\n'.join(open(O+'/'+j).read() for j in J)); subprocess.run(['node','--check','/tmp/junto.js'],check=True); subprocess.run(['node','--check',O+'/sw.js'],check=True)
print(v,len(F),'arquivos; base',sum(os.path.getsize(f'{O}/{q}') for q in base)//1024,'KB; total',sum(os.path.getsize(f'{O}/{q}') for q in F)//1048576,'MB')
