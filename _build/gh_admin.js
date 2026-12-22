// ===== Modo organizador en el sitio (guarda en GitHub) =====
// Activar: abrir /americano/#organizador y pegar la clave (token de GitHub, solo con permiso a este repositorio).
// La clave queda SOLO en este navegador (localStorage). Salir: /americano/#salir
const GH={repo:'padelrocas/padelrocas.github.io',br:'main',tok:null,api:'https://api.github.com/repos/padelrocas/padelrocas.github.io'};
async function ghF(path,opt){opt=opt||{};const r=await fetch(GH.api+path,{method:opt.method||'GET',cache:'no-store',headers:Object.assign({'Authorization':'Bearer '+GH.tok,'Accept':opt.raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},opt.body?{'Content-Type':'application/json'}:{}),body:opt.body?JSON.stringify(opt.body):undefined});
  if(!r.ok){const t=await r.text().catch(()=>'');const e=new Error('GitHub '+r.status+' '+t.slice(0,120));e.status=r.status;throw e;}return opt.raw?r.text():r.json();}
// Formulario (no prompt) para que el llavero de Apple / Chrome ofrezca guardar la clave y la rellene solo.
function ghAsk(msg){return new Promise(done=>{
  const d=document.createElement('dialog');d.id='ghDlg';
  d.style.cssText='border:0;border-radius:16px;padding:22px;width:min(420px,92vw);background:var(--surface);color:var(--ink);font-family:var(--body)';
  d.innerHTML='<form method="post" action="/americano/"><h2 style="margin:0 0 6px">Modo organizador</h2><p id="ghMsg" style="margin:0 0 12px;color:var(--muted)"></p>'+
    '<input type="text" name="username" value="organizador" autocomplete="username" readonly tabindex="-1" aria-hidden="true" style="position:absolute;opacity:0;height:1px;width:1px;padding:0;border:0">'+
    '<label for="ghKey" style="font-weight:600">Clave</label><input id="ghKey" type="password" name="password" autocomplete="current-password" required style="width:100%;box-sizing:border-box;font-size:16px;padding:12px;margin:6px 0 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<div style="display:flex;gap:10px"><button type="submit" class="btn primary" style="flex:1">Entrar</button><button type="button" class="btn" id="ghNo">Cancelar</button></div></form>';
  d.querySelector('#ghMsg').textContent=msg||'Pégala una vez. Queda guardada en este equipo.';
  let ok=false;const end=v=>{if(ok)return;ok=true;d.close();d.remove();done(v);};
  d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const v=d.querySelector('#ghKey').value.trim();if(v)end(v);});
  d.querySelector('#ghNo').addEventListener('click',()=>end(null));d.addEventListener('cancel',e=>{e.preventDefault();end(null);});
  document.body.appendChild(d);d.showModal();});}
async function ghState(){for(let i=0;;i++){try{return JSON.parse(await ghF('/contents/_build/state.json?ref='+GH.br,{raw:true}));}
  catch(e){if(i>=1||(e.status>=400&&e.status<500))throw e;await new Promise(r=>setTimeout(r,1200));}}}
// Abierta como ícono en el celular no hay barra de direcciones: ahí se muestra un acceso discreto.
function ghLink(){if(!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)||document.getElementById('ghGo'))return;
  const b=document.createElement('button');b.id='ghGo';b.type='button';b.textContent='Acceso organizador';
  b.style.cssText='display:block;margin:28px auto calc(28px + env(safe-area-inset-bottom,0px));padding:12px;border:0;background:none;color:var(--muted);font:500 14px var(--body);text-decoration:underline';
  b.addEventListener('click',()=>{try{history.replaceState(null,'',location.pathname+'#organizador');}catch(_){}location.reload();});document.body.appendChild(b);}
async function ghInit(){
  const h=location.hash||'';
  if(h==='#salir'){try{localStorage.removeItem('padelrocas_gh');}catch(_){}try{history.replaceState(null,'',location.pathname);}catch(_){}toast('Saliste del modo organizador');}
  try{GH.tok=localStorage.getItem('padelrocas_gh')||null;}catch(_){}
  if(h==='#organizador'){try{history.replaceState(null,'',location.pathname);}catch(_){}}
  let ask=h==='#organizador',msg='';
  for(;;){
    let fresh=false;
    if(!GH.tok){if(ask)GH.tok=await ghAsk(msg);if(!GH.tok){ghLink();return;}fresh=true;}
    try{const st=await ghState();
      try{localStorage.setItem('padelrocas_gh',GH.tok);}catch(_){}
      try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(_){}
      if((st.savedAt||0)>=(state.savedAt||0))state=migrate(st);
      GH.base=Math.max(st.savedAt||0,state.savedAt||0);
      isAdmin=true;realAdmin=true;return;
    }catch(e){
      GH.tok=null;
      // Solo se borra la clave si GitHub dice que no es válida (401). Un corte de internet no la borra.
      if(e.status===401){try{localStorage.removeItem('padelrocas_gh');}catch(_){}ask=true;msg='Esa clave no sirve o venció. Pega una nueva.';continue;}
      if(fresh&&(e.status===403||e.status===404)){msg='Esa clave no tiene permiso para la página del club. Revisa que sea la correcta.';continue;}
      toast('Sin conexión con GitHub'+(e.status?' ('+e.status+')':'')+'. '+(fresh?'Prueba de nuevo.':'Tu clave sigue guardada: recarga en un rato.'));ghLink();return;
    }
  }
}
function detX(id){const intl=isIntl(),cfgAll=defPts();const ev=[];const nmx=x=>P(x).name;
  SR().fechas.filter(played).forEach(f=>{const i=f.pairs.findIndex(p=>p.includes(id));const L=[];let sub;
    const extras=()=>{if(!intl)return;if((f.asado||[]).includes(id))L.push(['Se quedó al asado',10]);if((f.parrilla||[]).includes(id))L.push(['Parrillero',5]);if((f.compra||[]).includes(id))L.push(['Fue a comprar',5]);};
    if(i<0){extras();if(!L.length)return;sub='No jugó';}
    else{const rk=ranking(f),pos=rk.findIndex(r=>r.i===i),r=rk[pos];const w=dayWinner(f);const k=f.pairs.length,cfg=cfgAll[fechaType(f)]||{};
      const lp=w===null?0:(intl?placePts(f,pos):k-pos);L.push([(pos+1)+'° lugar del día',lp]);
      if(!intl){const wv=+cfg.win||0;L.push([r.pg+' partido'+(r.pg===1?'':'s')+' ganado'+(r.pg===1?'':'s')+' × '+wv,r.pg*wv]);}
      extras();sub='con '+nmx(f.pairs[i].find(x=>x!==id));}
    ev.push({d:f.date,s:sub,L});});
  if(intl)(SR().amistosos||[]).filter(a=>a.players.includes(id)).forEach(a=>{const sub='Amistoso'+(a.pairs?' con '+nmx(a.pairs.find(p=>p.includes(id)).find(x=>x!==id)):'');ev.push({d:a.date,s:sub,L:[[amPts(a,id)===10?'Amistoso ganado':'Amistoso perdido',amPts(a,id)]]});});
  return ev.sort((x,y)=>x.d<y.d?-1:1);}
function webData(st){const old=cur;const N=id=>P(id).name;const res=[];
  for(const s of st.series){cur=s.id;
    const pr=playerRanking().filter(r=>r.fechas>0||r.amis>0);
    const fechas=s.fechas.slice().sort((a,b)=>a.date<b.date?1:-1).map(f=>{
      const ok=played(f);const anyR=Object.values(f.results||{}).some(sc=>sc&&sc[0]!==''&&sc[0]!=null);const rk=anyR?ranking(f):[];const dw=dayWinner(f),intl=isIntl(),cfg=(defPts()[fechaType(f)]||{}),wv=+cfg.win||0,kk=f.pairs.length;
      const rounds=fixtureFor(f).map((r,ri)=>r.matches.map((m,mi)=>{const sc=(f.results||{})[ri+'-'+mi]||null;return [m[0],m[1],sc&&sc[0]!==''&&sc[0]!=null?[+sc[0],+sc[1]]:null];}));
      return {id:f.id,date:f.date,courts:f.courts||courtsFor(f.pairs.length*2),played:ok,pairs:f.pairs.map(p=>p.map(N)),
        table:rk.map((r,pos)=>({i:r.i,pj:r.pj,pg:r.pg,gf:r.gf,gc:r.gc,pts:(dw===null?0:(intl?placePts(f,pos):kk-pos))+(intl?0:r.pg*wv)})),complete:ok,winner:ok&&rk.length?rk[0].i:null,rounds,asado:(f.asado||[]).map(N)};});
    const today=isoToday();let next=null;const up=fechas.filter(f=>!f.played&&f.date>=today).sort((a,b)=>a.date<b.date?-1:1)[0];
    if(up)next={date:up.date,fecha:up.id};else if(s.next&&s.next.date>=today)next={date:s.next.date,players:(s.next.players||[]).map(N)};
    const _pf=playedFechas();const _mv={};if(_pf.length>=2){const _prev=playerRanking(_pf[0].id);const _pp={};_prev.forEach((r,i)=>{if(r.fechas)_pp[r.id]=i;});pr.forEach((r,i)=>{if(!r.fechas)return;_mv[r.id]=(r.id in _pp)?_pp[r.id]-i:'new';});}
    res.push({id:s.id,name:s.name,mode:s.mode||'',intl:s.scoring==='intl',
      ranking:pr.map(r=>({n:N(r.id),pts:r.pts,f:r.fechas,pj:r.pj,pg:r.pg,dg:r.gf-r.gc,first:r.first,asado:r.asado||0,det:detX(r.id),mv:_mv[r.id]})),fechas,next});}
  cur=old;return {updated:isoToday(),savedAt:st.savedAt,series:res};}
let ghBusy=false;
async function ghSave(msg){
  if(ghBusy){toast('Guardando… espera un segundo');return;}ghBusy=true;
  const st=JSON.parse(JSON.stringify(state));delete st.ui;for(const p of st.players){if(!p.deleted)p.active=true;}
  const sj=JSON.stringify(st).replace(/<\//g,'<\\/');
  const wd=JSON.stringify(webData(state)).replace(/</g,'\\u003c');
  for(let attempt=0;attempt<2;attempt++){
    try{
      const ref=await ghF('/git/ref/heads/'+GH.br);const base=ref.object.sha;const com=await ghF('/git/commits/'+base);
      {let rs=null;try{rs=JSON.parse(await ghF('/contents/_build/state.json?ref='+base,{raw:true}));}catch(_){}
       if(rs&&GH.base&&(rs.savedAt||0)>GH.base){ghBusy=false;try{localStorage.setItem('americanos4ta',JSON.stringify(state));}catch(_){}toast('Hay una versión más nueva en la web. Recarga la página antes de guardar.');return;}
       if(rs){const ids=new Set((st.series||[]).flatMap(x=>(x.fechas||[]).map(f=>f.id)));const lost=(rs.series||[]).flatMap(x=>(x.fechas||[])).filter(f=>!ids.has(f.id)).length;if(lost>1&&!/borrad/i.test(msg||'')){ghBusy=false;toast('No guardé: se perderían '+lost+' fechas. Recarga la página.');return;}}}
      let am=await ghF('/contents/americano/index.html?ref='+base,{raw:true});
      let web=await ghF('/contents/index.html?ref='+base,{raw:true});
      am=am.replace(/(<script id="state" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+sj+b);
      web=web.replace(/(<script id="am-data" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+wd+b);
      const tree=await ghF('/git/trees',{method:'POST',body:{base_tree:com.tree.sha,tree:[
        {path:'_build/state.json',mode:'100644',type:'blob',content:JSON.stringify(st,null,1)+'\n'},
        {path:'americano/index.html',mode:'100644',type:'blob',content:am},
        {path:'index.html',mode:'100644',type:'blob',content:web}]}});
      const c=await ghF('/git/commits',{method:'POST',body:{message:'Americanos: '+(msg||'cambios')+' (desde la app)',tree:tree.sha,parents:[base]}});
      await ghF('/git/refs/heads/'+GH.br,{method:'PATCH',body:{sha:c.sha}});
      GH.base=st.savedAt||Date.now();
      ghBusy=false;toast((msg||'Guardado')+' · en la web en 1-2 min');return;
    }catch(e){if(attempt===0&&(e.status===409||e.status===422))continue;ghBusy=false;
      try{localStorage.setItem('americanos4ta',JSON.stringify(state));}catch(_){}
      toast('No se pudo guardar en la web ('+(e.status||'sin conexión')+'). Quedó en este celular; vuelve a guardar.');return;}
  }
}
