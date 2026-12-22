import re,json,sys,os
D=os.path.dirname(os.path.abspath(__file__))
tpl=open(os.path.join(D,'template.html')).read()
st=json.load(open(sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'state.json')))
st.pop('ui',None)
import subprocess
try:
    _old=json.loads(subprocess.check_output(['git','-C',D,'show','HEAD:_build/state.json'],stderr=subprocess.DEVNULL))
    if (st.get('savedAt') or 0)<(_old.get('savedAt') or 0) and os.environ.get('FORZAR')!='1':
        sys.exit('ALTO: este estado es MAS VIEJO que el del repo (savedAt %s < %s). No se publica.'%(st.get('savedAt'),_old.get('savedAt')))
except subprocess.CalledProcessError: pass
for p in st['players']:
    if not p.get('deleted'): p['active']=True
js=json.dumps(st,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
m=re.search(r'<script id="state" type="application/json">(.*?)</script>',tpl,re.S)
s=tpl[:m.start(1)]+js+tpl[m.end(1):]
def R(a,b):
    global s; assert a in s,a[:60]; s=s.replace(a,b,1)
R("let isAdmin=!(window.claude&&window.claude.use), realAdmin=false;","let isAdmin=false, realAdmin=false;")
R("realAdmin=isAdmin;","isAdmin=false;realAdmin=false;await ghInit();")
R("if(artifactApi){storageMode='pagina';}","if(GH.tok){storageMode='github';}else if(artifactApi){storageMode='pagina';}")
R("  if(artifactApi){\n    try{await artifactApi.publish(buildDoc())","  if(GH.tok){await ghSave(msg);render();return;}\n  if(artifactApi){\n    try{await artifactApi.publish(buildDoc())")
R("storageMode==='pagina'?'<span class=\"chip ok\">Modo organizador</span>'","(storageMode==='pagina'||storageMode==='github')?'<span class=\"chip ok\">Modo organizador</span>'")
R("// ---------- Parejas del día ----------",open(os.path.join(D,'gh_admin.js')).read()+"\n// ---------- Parejas del día ----------")
R("const PAGE_URL='https://claude.ai/artifact/6NDSNK1KhPGcbTnoj3XBfS';","const PAGE_URL='https://clubpadelrocas.cl/';")
# no localStorage override
s=s.replace("try{const l=JSON.parse(localStorage.getItem('americanos4ta')||'null');if(l&&(l.savedAt||0)>(state.savedAt||0))state=migrate(l);}catch(e){}","",1)
meta='<meta name="description" content="Rankings, resultados y próximas fechas de los americanos del Club Pádel Rocas, Santo Domingo.">\n<meta property="og:type" content="website">\n<meta property="og:url" content="https://clubpadelrocas.cl/">\n<meta property="og:title" content="Club Pádel Rocas · Rankings de americanos">\n<meta property="og:description" content="Rankings, resultados y próximas fechas. Santo Domingo.">\n<meta property="og:image" content="https://clubpadelrocas.cl/og.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" type="image/png" href="/favicon.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/americano/manifest.webmanifest">\n<meta name="theme-color" content="#2f6b1f">\n<meta name="apple-mobile-web-app-title" content="Americanos">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
s=s.replace('<title>',meta+'<title>',1)
open(os.path.join(D,'..','americano','index.html'),'w').write(s)
print('ok',len(s))
