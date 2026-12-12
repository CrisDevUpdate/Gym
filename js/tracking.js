// tracking.js: Registro de pesos, récord personal, gráfica y progreso
const hist=(u,k)=>((db.logs[u]||{})[k])||[];
const best=h=>h.length?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w))):0;
function vProg(){
 const L=db.logs[me.id]||{},ks=Object.keys(L).filter(k=>L[k].length),u=me.unit||'kg';
 return `<h2>Mi progreso</h2>`+vBody()+vPhotos()+(ks.map(k=>{const h=L[k];return `<div class="card ex" data-a="logk" data-i="${esc(k)}"><div class="grow"><b>${esc(cap(k))}</b><small>${h.length} sesiones, última ${fmt(h[h.length-1].d)}</small></div><div style="text-align:right"><small>Récord</small><br><b style="color:var(--ac)">${cvt(best(h),u)} ${u}</b></div></div>`}).join('')||'<p class="mut">Todavía no hay registros. Abre un ejercicio en Mi rutina y guarda tu primera serie.</p>');
}
function openLog(name,sets,rest){
 lg={name,sets,rest};const lb=db.lib.find(l=>l.name.toLowerCase().trim()===name.toLowerCase().trim());const k=name.toLowerCase().trim(),h=hist(me.id,k),last=h[h.length-1],u=me.unit||'kg',pr=best(h),t3=h.slice(-3).map(e=>Math.max(...e.sets.map(s=>s.w))),hint=t3.length===3&&t3[0]===t3[1]&&t3[1]===t3[2]?`<div class="hint">Llevas 3 sesiones con ${cvt(t3[0],u)} ${u}. Prueba subir ${u==='kg'?'2.5 kg':'5 lb'} en tu próxima sesión.</div>`:'',e1=best(h)?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w*(1+s.r/30)))):0,calc=best(h)?`<small>1RM estimado: <b>${cvt(e1,u)} ${u}</b>. Discos por lado para ${cvt(best(h),u)} ${u}: ${plates(cvt(best(h),u),u)}</small>`:'',tech=lb?`<div class="card"><small>${esc(lb.tip||'Técnica')}</small>${lb.vid?`<video src="${lb.vid}" controls playsinline preload="metadata" style="width:100%;border-radius:10px;margin-top:6px"></video>`:''}</div>`:'';
 const rows=Array.from({length:sets},(_,i)=>{const s=last&&(last.sets[i]||last.sets[last.sets.length-1]);return `<div class="set"><small>S${i+1}</small><input id="w${i}" type="number" step="any" inputmode="decimal" placeholder="Peso (${u})" value="${s?cvt(s.w,u):''}"><input id="r${i}" type="number" inputmode="numeric" placeholder="Reps" value="${s?s.r:''}"></div>`}).join('');
 modal(esc(name),`<div class="row"><small>Récord personal: <b style="color:var(--ac)">${pr?cvt(pr,u)+' '+u:'sin registro'}</b></small><span style="display:flex;gap:6px"><button class="ghost" data-a="rest" data-i="${rest||60}">⏱ ${rest||60} s</button><button class="ghost" data-a="unit">Cambiar a ${u==='kg'?'lb':'kg'}</button></span></div>${hint}${rows}<div class="set" style="grid-template-columns:1fr 2fr"><select id="rp"><option value="">RPE</option>${[6,7,8,9,10].map(n=>`<option>${n}</option>`).join('')}</select><input id="nt" placeholder="Nota de la sesión"></div>${calc}${tech}${chart(h,u)}
 ${h.length?`<table><tr><th>Fecha</th><th>Series (peso × reps)</th><th>RPE y nota</th></tr>${h.slice(-6).reverse().map(e=>`<tr><td>${fmt(e.d)}</td><td>${e.sets.map(s=>cvt(s.w,u)+'×'+s.r).join(', ')}</td><td>${e.rpe||'—'}${e.note?' · '+esc(e.note):''}</td></tr>`).join('')}</table>`:''}`,'Guardar sesión',()=>{
  const ss_=[];for(let i=0;i<sets;i++){const w=parseFloat(v('w'+i)),r=parseInt(v('r'+i));if(w>=0&&r>0)ss_.push({w:u==='lb'?w/2.2046:w,r})}
  if(!ss_.length)return toast('Registra al menos una serie');
  const all=db.logs[me.id]=db.logs[me.id]||{},a=all[k]=all[k]||[],e={d:td(),sets:ss_,rpe:+v('rp')||0,note:v('nt').trim()};
  const nw=Math.max(...ss_.map(s=>s.w))>pr&&pr>0;
  if(a.length&&a[a.length-1].d===e.d)a[a.length-1]=e;else a.push(e);
  save();closeM();render();toast(nw?'¡Nuevo récord personal!':'Sesión guardada')});
}
function chart(h,u){
 const p=h.slice(-12).map(e=>Math.max(...e.sets.map(s=>s.w)));
 if(p.length<2)return '<small>Guarda 2 sesiones o más para ver la gráfica de progreso.</small>';
 const y=p.map(w=>cvt(w,u)),mn=Math.min(...y),mx=Math.max(...y),rg=(mx-mn)||1;
 const xy=y.map((a,i)=>[+(14+i*(272/(y.length-1))).toFixed(1),+(95-(a-mn)/rg*70).toFixed(1)]);
 return `<svg class="ch" viewBox="0 0 300 120" role="img" aria-label="Evolución de carga"><polyline fill="none" stroke="#F97316" stroke-width="2.5" points="${xy.map(a=>a.join(',')).join(' ')}"/>${xy.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="3.5" fill="#F97316"/>`).join('')}<text x="14" y="114" fill="#8d8a84" font-size="11">${y[0]} ${u}</text><text x="286" y="114" fill="#F97316" font-size="11" text-anchor="end">${y[y.length-1]} ${u}</text></svg>`;
}
function spark(y,u){if(y.length<2)return'';const mn=Math.min(...y),mx=Math.max(...y),rg=(mx-mn)||1,xy=y.map((a,i)=>[+(14+i*(272/(y.length-1))).toFixed(1),+(95-(a-mn)/rg*70).toFixed(1)]);
 return `<svg class="ch" viewBox="0 0 300 120" role="img" aria-label="Evolución"><polyline fill="none" stroke="#F97316" stroke-width="2.5" points="${xy.map(a=>a.join(',')).join(' ')}"/>${xy.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="3.5" fill="#F97316"/>`).join('')}<text x="14" y="114" fill="#8d8a84" font-size="11">${y[0]} ${u}</text><text x="286" y="114" fill="#F97316" font-size="11" text-anchor="end">${y[y.length-1]} ${u}</text></svg>`}
function vBody(){const b=db.body[me.id]||[],l=b[b.length-1];return `<div class="card"><div class="row"><b>Medidas corporales</b><button class="ghost" data-a="bnew">Registrar</button></div><small>${l?fmt(l.d)+': '+l.kg+' kg'+(l.w?', cintura '+l.w+' cm':''):'Aún sin medidas.'}</small>${spark(b.map(x=>x.kg),'kg')}</div>`}
function bodyModal(){modal('Medidas de hoy',`<label>Peso corporal (kg)<input id="bk" type="number" step="any" inputmode="decimal"></label><label>Cintura (cm, opcional)<input id="bw" type="number" step="any" inputmode="decimal"></label>`,'Guardar',()=>{const kg=parseFloat(v('bk'));if(!(kg>0))return toast('Escribe tu peso');const b=db.body[me.id]=db.body[me.id]||[],e={d:td(),kg,w:parseFloat(v('bw'))||0};if(b.length&&b[b.length-1].d===e.d)b[b.length-1]=e;else b.push(e);save();closeM();render()})}
function plates(w,u){const bar=u==='lb'?45:20,P=u==='lb'?[45,35,25,10,5,2.5]:[25,20,15,10,5,2.5,1.25];let r=(w-bar)/2;if(r<0)return 'solo la barra';const o=[];P.forEach(p=>{while(r+1e-9>=p){o.push(p);r-=p}});return 'barra '+bar+(o.length?' + '+o.join(' + '):'')+(r>.01?' (sobran '+r.toFixed(2)+')':'')}
