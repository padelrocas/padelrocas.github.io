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
