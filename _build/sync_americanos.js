// Uso: node sync_americanos.js <rankings.html> <web/index.html>
// Lee el estado del artifact Rankings (app de americanos) y lo copia como JSON dentro de la web
// (entre <script id="am-data"> ... </script>). No modifica la app de rankings.
const fs=require('fs');
const [,,src,dst]=process.argv;
const h=fs.readFileSync(src,'utf8');
const state=JSON.parse(h.match(/<script id="state"[^>]*>([\s\S]*?)<\/script>/)[1]);
const lines=h.split('\n');
const want=['function fixtureFor','function permsN','function rotCourts','function rotCourts2','function schedule','function dayFixture','function courtsFor','function played','function matchWinner','function ranking(','function defPts','function hasPts','function fechaType','function dayWinner','const INTL','function isIntl','function placePts','function xtra','function amPts','function playerRanking','function playedFechas','function sortedFechas','function P(','function SR','function isoToday'];
let code='';
for(const w of want){const i=lines.findIndex(l=>l.startsWith(w));if(i<0){console.error('falta',w);process.exit(1);}
 let j=i+1;while(j<lines.length&&!/^(function |const |let |var |\/\/|document|window|\(|render|async )/.test(lines[j]))j++;
 code+=lines.slice(i,j).join('\n')+'\n';}
let cur;
const DET=require('fs').readFileSync((require('fs').existsSync(require('path').join(__dirname,'det.js'))?require('path').join(__dirname,'det.js'):require('path').join(__dirname,'tools','det.js')),'utf8');
const out=eval(code+DET+`;(function(){
const N=id=>{const p=P(id);return p.name;};
const res=[];
for(const s of state.series){cur=s.id;
  const pr=playerRanking().filter(r=>r.fechas>0||r.amis>0);
  const fechas=s.fechas.slice().sort((a,b)=>a.date<b.date?1:-1).map(f=>{
    const ok=played(f);const anyR=Object.values(f.results||{}).some(sc=>sc&&sc[0]!==''&&sc[0]!=null);const rk=anyR?ranking(f):[];const dw=dayWinner(f),intl=isIntl(),cfg=(defPts()[fechaType(f)]||{}),wv=+cfg.win||0,kk=f.pairs.length;
    const rounds=fixtureFor(f).map((r,ri)=>r.matches.map((m,mi)=>{const sc=(f.results||{})[ri+'-'+mi]||null;return [m[0],m[1],sc&&sc[0]!==''&&sc[0]!=null?[+sc[0],+sc[1]]:null];}));
    return {id:f.id,date:f.date,courts:f.courts||courtsFor(f.pairs.length*2),played:ok,
      pairs:f.pairs.map(p=>p.map(N)),
      table:rk.map((r,pos)=>({i:r.i,pj:r.pj,pg:r.pg,gf:r.gf,gc:r.gc,pts:(dw===null?0:(intl?placePts(f,pos):kk-pos))+(intl?0:r.pg*wv)})),complete:ok,
      winner:ok&&rk.length?rk[0].i:null,rounds,asado:(f.asado||[]).map(N)};});
  const today=isoToday();
  let next=null;const up=fechas.filter(f=>!f.played&&f.date>=today).sort((a,b)=>a.date<b.date?-1:1)[0];
  if(up)next={date:up.date,fecha:up.id};else if(s.next&&s.next.date>=today)next={date:s.next.date,players:(s.next.players||[]).map(N)};
  const _pf=playedFechas();const _mv={};if(_pf.length>=2){const _prev=playerRanking(_pf[0].id);const _pp={};_prev.forEach((r,i)=>{if(r.fechas)_pp[r.id]=i;});pr.forEach((r,i)=>{if(!r.fechas)return;_mv[r.id]=(r.id in _pp)?_pp[r.id]-i:'new';});}
    res.push({id:s.id,name:s.name,mode:s.mode||'',intl:s.scoring==='intl',
    ranking:pr.map(r=>({n:N(r.id),pts:r.pts,f:r.fechas,pj:r.pj,pg:r.pg,dg:r.gf-r.gc,first:r.first,asado:r.asado||0,det:detX(r.id),mv:_mv[r.id]})),
    fechas,next});}
return {updated:new Date().toISOString().slice(0,10),savedAt:state.savedAt,series:res};})()`);
const json=JSON.stringify(out).replace(/</g,'\\u003c');
let d=fs.readFileSync(dst,'utf8');
const re=/<script id="am-data" type="application\/json">[\s\S]*?<\/script>/;
if(!re.test(d)){console.error('no encuentro <script id="am-data"> en la web');process.exit(1);}
d=d.replace(re,()=>'<script id="am-data" type="application/json">'+json+'</script>');
fs.writeFileSync(dst,d);
console.log('OK', out.series.map(s=>s.name+': '+s.fechas.length+' fechas, '+s.ranking.length+' jugadores').join(' | '));
