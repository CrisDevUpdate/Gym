// tracking.js: Entrenamiento guiado del día, series en vivo, errores a evitar, gráficas, medidas extendidas y fotos Antes/Después
var wkSess=null,photoBeforeId='',photoAfterId='';
const hist=(u,k)=>((db.logs[u]||{})[k])||[];
const best=h=>h.length?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w))):0;
const sessionVol=e=>(e.sets||[]).reduce((a,s)=>a+s.w*s.r,0);

function guidedBannerHtml(){
 if(!wkSess||!me||wkSess.userId!==me.id)return '';
 const done=Object.keys(wkSess.doneMap).length,total=wkSess.exercises.length;
 const mins=Math.max(1,Math.round((Date.now()-wkSess.startedAt)/60000));
 return `<div class="banner"><div><small>Entrenamiento en curso · ${mins} min</small><br><b>${done} de ${total} ejercicios completados</b></div><span style="display:flex;gap:6px"><button type="button" class="ghost sm" data-a="wkresume">Continuar</button><button type="button" class="ghost sm red" data-a="wkcancel" aria-label="Cancelar sesión">✕</button></span></div>`;
}

function startGuidedWorkout(dayIndex){
 const dIdx=dayIndex!=null?+dayIndex:today();
 const r=db.routines[me.id];
 const list=(r&&r.d[dIdx])||[];
 if(!list.length)return toast('No hay ejercicios en '+DN[dIdx]+'. Agrega algunos primero.');
 wkSess={
  userId:me.id,
  dayIdx:dIdx,
  label:(r&&r.l[dIdx])||DN[dIdx],
  exercises:list.map(x=>({n:x.n,s:x.s,r:x.r,t:x.t})),
  idx:0,
  startedAt:Date.now(),
  doneMap:{},
  totalVolKg:0,
  totalSets:0,
  newPRs:[]
 };
 openGuidedExercise(0);
}

function openGuidedExercise(idx){
 if(!wkSess||!wkSess.exercises.length)return;
 const clamped=Math.max(0,Math.min(wkSess.exercises.length-1,idx));
 wkSess.idx=clamped;
 const ex=wkSess.exercises[clamped];
 openLog(ex.n,ex.s,ex.t,false,true);
}

function showWorkoutSummary(){
 if(!wkSess)return;
 const s=wkSess,u=me.unit||'kg';
 const mins=Math.max(1,Math.round((Date.now()-s.startedAt)/60000));
 const doneCount=Object.keys(s.doneMap).length;
 const volDisp=Math.round(cvt(s.totalVolKg,u)).toLocaleString('es');
 const prsHtml=s.newPRs.length
  ?`<div class="card"><small style="color:var(--ok);font-weight:700">Nuevos récords personales</small><div style="margin-top:6px;display:flex;flex-direction:column;gap:4px">${s.newPRs.map(p=>`<div class="row"><span>${esc(p.name)}</span><b class="num" style="color:var(--ac)">${cvt(p.kg,u)} ${u}</b></div>`).join('')}</div></div>`
  :'';
 const checkedToday=cks(me.id).includes(td());
 const ckHint=checkedToday
  ?'<small class="mut" style="text-align:center;display:block">Tu asistencia de hoy ya está registrada ✓</small>'
  :(!isCloud()?`<button type="button" class="ghost" data-a="quickck">Registrar asistencia de hoy</button>`:`<small class="mut" style="text-align:center;display:block">Recuerda hacer check-in con el código de recepción.</small>`);
 const areasSet=new Set();
 s.exercises.forEach((ex,idx)=>{if(s.doneMap[idx])areasSet.add((AREA_MAP[detectArea(ex.n)]||FOCUS_AREAS[0]).label)});
 const summaryObj={
  date:td(),
  userName:me.name,
  label:s.label||DN[s.dayIdx],
  volText:volDisp+' '+u,
  mins,
  doneCount,
  totalSets:s.totalSets,
  areas:[...areasSet],
  newPRs:s.newPRs.map(p=>({name:p.name,disp:cvt(p.kg,u)+' '+u}))
 };
 saveLastWorkoutSummary(me.id,summaryObj);
 wkSess=null;
 modal('Entrenamiento completado',`
  <div class="card stats">
   <div><b class="num">${doneCount}/${s.exercises.length}</b><small>ejercicios</small></div>
   <div><b class="num">${mins} min</b><small>duración</small></div>
   <div><b class="num">${s.totalSets}</b><small>series</small></div>
  </div>
  <div class="card row"><small>Volumen total movido</small><b class="num" style="font-size:22px;color:var(--ac)">${volDisp} ${u}</b></div>
  ${prsHtml}
  <button type="button" class="ghost" data-a="sharewk">Generar tarjeta compartible (PNG)</button>
  ${ckHint}
 `,'Listo',()=>{closeM();render()});
}

function vProg(){
 const L=db.logs[me.id]||{},ks=Object.keys(L).filter(k=>L[k].length),u=me.unit||'kg';
 const hasShare=Boolean(getShareableSummary(me.id));
 const sub=getSub('prog','strength');
 const wk=ks.reduce((n,k)=>n+L[k].filter(e=>diff(e.d,td())<7).length,0);
 const totSes=ks.reduce((n,k)=>n+L[k].length,0);
 const head=`<div class="pg-head"><h2>Mi progreso</h2><span style="display:flex;gap:6px">${hasShare?'<button class="ghost sm" data-a="sharewk">Compartir</button>':''}<button class="ghost sm" data-a="progunit">${u.toUpperCase()}</button></span></div>
 ${subTabsHtml('prog',[['strength','Fuerza'],['history','Historial'],['body','Cuerpo']])}`;

 if(sub==='history'){
  const histCard=vWorkoutHistoryCard(me.id)||'<div class="card"><b>Historial de sesiones</b><br><small>Todavía no tienes sesiones guardadas. Inicia tu rutina para verlas aquí por fecha.</small></div>';
  return head+histCard+vBadges();
 }

 if(sub==='body'){
  return head+vBody()+vPhotos();
 }

 // Default sub-tab: 'strength'
 const prCards=ks.map(k=>{
  const h=L[k],lastVol=Math.round(cvt(sessionVol(h[h.length-1]),u));
  return `<div class="card ex" data-a="logk" data-i="${esc(k)}" style="cursor:pointer">${guideThumbHtml(cap(k),false)}<div class="grow"><b>${esc(cap(k))}</b><small>${h.length} sesiones · ${fmtShort(h[h.length-1].d)} · vol. ${lastVol.toLocaleString('es')} ${u}</small></div><div style="text-align:right"><small>Récord</small><br><b class="num" style="color:var(--ac)">${cvt(best(h),u)} ${u}</b></div></div>`;
 }).join('')||'<div class="card"><small>Todavía no hay registros. Abre un ejercicio en Rutina y guarda tu primera serie.</small></div>';

 return head+`<div class="card stats"><div><b class="num">${wk}</b><small>esta semana</small></div><div><b class="num">${ks.length}</b><small>récords</small></div><div><b class="num">${totSes}</b><small>sesiones</small></div></div>`+vMuscleHeatmap(me.id,false)+vStrengthStandards(me.id)+`<div class="blk-title">Récords por ejercicio</div>`+prCards;
}

function syncLgDraft(){
 if(!lg||!lg.rows)return;
 lg.rows.forEach((row,i)=>{
  const wi=$('#w'+i),ri=$('#r'+i);
  if(wi)row.w=wi.value;
  if(ri)row.r=ri.value;
 });
 const rp=$('#rp'),nt=$('#nt');
 if(rp)lg.rpe=rp.value;
 if(nt)lg.note=nt.value;
}

function openLog(name,sets,rest,preserveDraft,inGuided){
 const guided=Boolean(inGuided||(preserveDraft&&lg&&lg.guided&&wkSess));
 const k=name.toLowerCase().trim(),h=hist(me.id,k),last=h[h.length-1],u=me.unit||'kg';
 if(!preserveDraft||!lg||lg.name!==name){
  const savedTypes=last?getSetTypesFor(me.id,k,last.d):[];
  const rows=Array.from({length:Math.max(1,sets||3)},(_,i)=>{
   const s=last&&(last.sets[i]||last.sets[last.sets.length-1]);
   return{w:s?String(cvt(s.w,u)):'',r:s?String(s.r):'',done:false,type:savedTypes[i]||'E'};
  });
  lg={name,sets:rows.length,rest:rest||60,rows,rpe:'',note:'',guideOpen:h.length===0,guided};
 }
 const g=getExerciseGuide(name);
 const lb=db.lib.find(l=>norm(l.name)===norm(name));
 const pr=best(h);
 const ov=getOverloadSuggestion(name,h,u);
 lg.overload=ov;
 const hint=ov?`<div class="ov-box"><div class="row"><small style="color:var(--ac);font-weight:700">Objetivo sugerido · ${esc(ov.title)}</small><button type="button" class="ghost sm" data-a="applyov">Aplicar</button></div><small style="color:var(--tx)">${esc(ov.detail)}</small></div>`:'';
 const e1=best(h)?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w*(1+s.r/30)))):0;
 const calc=best(h)?`<small>1RM estimado: <b class="num">${cvt(e1,u)} ${u}</b> · Discos por lado (${cvt(best(h),u)} ${u}): ${plates(cvt(best(h),u),u)}</small>`:'';

 let guidedBar='';
 let okLabel='Guardar sesión';
 if(guided&&wkSess){
  const cur=wkSess.idx,tot=wkSess.exercises.length,doneN=Object.keys(wkSess.doneMap).length;
  const pct=Math.round(((cur+1)/tot)*100);
  const mins=Math.max(1,Math.round((Date.now()-wkSess.startedAt)/60000));
  const isLast=cur>=tot-1;
  okLabel=isLast?'Guardar y finalizar sesión ✓':'Guardar y siguiente →';
  guidedBar=`<div class="wk-bar">
   <div class="row"><small><b>Ejercicio ${cur+1} de ${tot}</b> · ${doneN} hechos · ${mins} min</small><span style="display:flex;gap:4px">
    <button type="button" class="ghost sm" data-a="wkprev" ${cur<=0?'disabled style="opacity:.35"':''}>←</button>
    <button type="button" class="ghost sm" data-a="wknext">${isLast?'Resumen':'Saltar →'}</button>
   </span></div>
   <div class="bar"><i style="width:${pct}%"></i></div>
  </div>`;
 }

 const guideBox=`<div class="log-guide">
  <div class="row">
   <div style="display:flex;align-items:center;gap:10px;min-width:0">
    ${guideThumbHtml(name,false)}
    <div style="min-width:0"><small style="color:var(--ac);font-weight:700">${esc(g.areaLabel)}</small><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g.muscles)}</div></div>
   </div>
   <button type="button" class="ghost sm" data-a="toggleguide" style="flex-shrink:0">${lg.guideOpen?'Ocultar ▲':'Cómo hacerlo ▾'}</button>
  </div>
  ${lg.guideOpen?`<div class="guide-hero"><img src="${g.img}" alt="${esc(g.name)}" referrerpolicy="no-referrer"><span class="guide-area-tag">${esc(g.areaLabel)}</span></div><div class="guide-steps">${g.steps.map((s,idx)=>`<div class="guide-step"><span>${idx+1}</span><p>${esc(s)}</p></div>`).join('')}</div><div class="guide-breath">Respiración: ${esc(g.breath)}</div>${guideAvoidHtml(g.avoid)}`:''}
 </div>`;

 const tech=lb?`<div class="card"><small style="color:var(--ac);font-weight:700">Consejo del coach</small><p style="margin:4px 0 0;font-size:13px">${esc(lb.tip||'')}</p>${lb.vid?`<div style="margin-top:6px"><a class="ghost sm" target="_blank" rel="noopener noreferrer" href="${esc(lb.vid)}">Ver video de técnica ↗</a></div>`:''}</div>`:'';
 const doneCnt=lg.rows.filter(r=>r.done).length;
 const rowsHtml=lg.rows.map((row,i)=>{
  const prevSet=last&&last.sets[i];
  const prevTxt=prevSet?`<div class="prev-ref">Sesión anterior: ${cvt(prevSet.w,u)} ${u} × ${prevSet.r}</div>`:'';
  const tp=row.type||'E';
  const tpTitle=(SET_TYPES.find(t=>t.code===tp)||SET_TYPES[0]).label;
  return `<div class="set-live ${row.done?'done':''}"><button type="button" class="stype st-${tp}" data-a="settype" data-i="${i}" title="${tpTitle}" aria-label="Tipo serie ${i+1}: ${tpTitle}">${tp==='E'?'S'+(i+1):tp}</button><input id="w${i}" type="number" step="any" inputmode="decimal" placeholder="Peso (${u})" value="${esc(row.w)}"><input id="r${i}" type="number" inputmode="numeric" placeholder="Reps" value="${esc(row.r)}"><button type="button" class="chk ${row.done?'on':''}" data-a="setdone" data-i="${i}" aria-label="Completar serie ${i+1}">${row.done?'✓':'○'}</button><button type="button" class="rmset" data-a="rmset" data-i="${i}" aria-label="Quitar serie" ${lg.rows.length<=1?'disabled style="opacity:.3"':''}>−</button></div>${prevTxt}`;
 }).join('');
 const seg=`<div class="seg"><button type="button" class="${chartMode==='weight'?'on':''}" data-a="chmode" data-i="weight">Peso máx (${u})</button><button type="button" class="${chartMode==='volume'?'on':''}" data-a="chmode" data-i="volume">Volumen total (${u})</button></div>`;
 const isTimed=/plancha|burpee|swing|isometr/.test(norm(name));
 const timedBtn=isTimed?`<button type="button" class="ghost sm" data-a="hiit" data-i="${norm(name).includes('plancha')?'plank':'tabata'}">⏱ HIIT</button>`:'';
 modal(esc(name),`${guidedBar}${guideBox}<div class="row"><small>Récord: <b class="num" style="color:var(--ac)">${pr?cvt(pr,u)+' '+u:'sin registro'}</b> · ${doneCnt}/${lg.rows.length} hechas</small><span style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="ghost sm" data-a="plates" title="Calculadora de discos y calentamiento">Discos</button><button type="button" class="ghost sm" data-a="swapex" title="Cambiar ejercicio solo hoy">⇄ Cambiar</button>${timedBtn}<button type="button" class="ghost sm" data-a="rest" data-i="${lg.rest}">⏱ ${lg.rest}s</button><button type="button" class="ghost sm" data-a="unit">${u.toUpperCase()}</button></span></div>${hint}${rowsHtml}
 <small style="font-size:11px">Toca S1/S2 para cambiar tipo: <b>W</b> Calentamiento · <b>D</b> Drop-set · <b>F</b> Al fallo</small>
 <button type="button" class="ghost sm" data-a="addset">+ Agregar serie</button>
 <div class="set" style="grid-template-columns:1fr 2fr"><select id="rp"><option value="">RPE</option>${[6,7,8,9,10].map(n=>`<option ${String(lg.rpe)===String(n)?'selected':''}>${n}</option>`).join('')}</select><input id="nt" maxlength="300" placeholder="Nota de la sesión" value="${esc(lg.note||'')}"></div>${calc}${tech}${h.length>=2?seg:''}${chart(h,u,chartMode)}
 ${h.length?`<table><tr><th>Fecha</th><th>Series (${u})</th><th>Vol.</th><th>RPE</th></tr>${h.slice(-6).reverse().map(e=>`<tr><td>${fmtShort(e.d)}</td><td class="num">${e.sets.map(s=>cvt(s.w,u)+'×'+s.r).join(', ')}${e.note?`<br><small>${esc(e.note)}</small>`:''}</td><td class="num">${Math.round(cvt(sessionVol(e),u))}</td><td class="num">${e.rpe||'—'}</td></tr>`).join('')}</table>`:''}`,okLabel,async()=>{
  syncLgDraft();
  const ss_=[],typesUsed=[];
  for(let i=0;i<lg.rows.length;i++){
   const w=parseFloat(lg.rows[i].w),r=parseInt(lg.rows[i].r);
   if(w>=0&&r>0){
    ss_.push({w:+(u==='lb'?w/2.2046:w).toFixed(2),r:Math.min(500,r)});
    typesUsed.push(lg.rows[i].type||'E');
   }
  }
  if(!ss_.length)return toast('Registra al menos una serie con peso y reps');
  const rpe=parseInt(lg.rpe)||0,note=(lg.note||'').trim().slice(0,300);
  const all=db.logs[me.id]=db.logs[me.id]||{},a=all[k]=all[k]||[],e={d:td(),sets:ss_,rpe,note};
  saveSetTypesFor(me.id,k,td(),typesUsed);
  const maxW=Math.max(...ss_.map(s=>s.w));
  const nw=maxW>pr&&pr>0;
  if(a.length&&a[a.length-1].d===e.d)a[a.length-1]=e;else a.push(e);
  const isGuidedSave=Boolean(lg.guided&&wkSess);
  if(isCloud())FB.saveWorkoutLog(me.id,name,ss_,rpe,note).catch(()=>{});else saveLocal();
  if(isGuidedSave&&wkSess){
   const wasDone=wkSess.doneMap[wkSess.idx];
   if(!wasDone){
    wkSess.totalVolKg+=sessionVol(e);
    wkSess.totalSets+=ss_.length;
    if(nw&&!wkSess.newPRs.some(p=>norm(p.name)===norm(name)))wkSess.newPRs.push({name,kg:maxW});
   }
   wkSess.doneMap[wkSess.idx]=true;
   render();
   toast(nw?'¡Nuevo récord personal!':'Ejercicio guardado ✓');
   const nextIdx=wkSess.exercises.findIndex((_,j)=>j>wkSess.idx&&!wkSess.doneMap[j]);
   if(nextIdx>=0)openGuidedExercise(nextIdx);
   else showWorkoutSummary();
  }else{
   closeM();render();toast(nw?'¡Nuevo récord personal!':'Sesión guardada');
  }
 });
}

function toggleSetDone(idx){
 if(!lg||!lg.rows[idx])return;
 syncLgDraft();
 const next=!lg.rows[idx].done;
 lg.rows[idx].done=next;
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
 if(next&&lg.rest>0){startRest(lg.rest);toast('Serie '+(idx+1)+' lista · descanso iniciado')}
}
function addLiveSet(){
 if(!lg)return;
 syncLgDraft();
 if(lg.rows.length>=20)return toast('Máximo 20 series por sesión');
 const prev=lg.rows[lg.rows.length-1]||{w:'',r:'',type:'E'};
 lg.rows.push({w:prev.w,r:prev.r,done:false,type:prev.type==='W'?'E':(prev.type||'E')});
 lg.sets=lg.rows.length;
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
}
function cycleSetType(idx){
 if(!lg||!lg.rows[idx])return;
 syncLgDraft();
 const order=['E','W','D','F'];
 const cur=lg.rows[idx].type||'E';
 const next=order[(order.indexOf(cur)+1)%order.length];
 lg.rows[idx].type=next;
 const lbl=(SET_TYPES.find(t=>t.code===next)||SET_TYPES[0]).label;
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
 toast('Serie '+(idx+1)+': '+lbl);
}
function applyOverloadToLog(){
 if(!lg||!lg.overload)return;
 syncLgDraft();
 const ov=lg.overload;
 lg.rows.forEach(r=>{
  if(!r.done&&r.type!=='W'){
   r.w=String(ov.targetW);
   r.r=String(ov.targetR);
  }
 });
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
 toast('Objetivo aplicado a tus series');
}
function removeLiveSet(idx){
 if(!lg||lg.rows.length<=1)return;
 syncLgDraft();
 lg.rows.splice(idx,1);
 lg.sets=lg.rows.length;
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
}
function switchUnitInLog(){
 if(!lg)return;
 syncLgDraft();
 const oldU=me.unit||'kg',newU=oldU==='lb'?'kg':'lb';
 lg.rows.forEach(row=>{
  const n=parseFloat(row.w);
  if(Number.isFinite(n)&&n>0){
   const kg=oldU==='lb'?n/2.2046:n;
   row.w=String(cvt(kg,newU));
  }
 });
 me.unit=newU;
 if(isCloud())FB.updateMyUnit(me.unit).catch(()=>{});else saveLocal();
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
 render();
}

function svgLineChart(points,u,ariaLabel){
 if(points.length<2)return '<small>Guarda 2 sesiones o más para ver la gráfica de progreso.</small>';
 const vals=points.map(p=>p.v),mn=Math.min(...vals),mx=Math.max(...vals),rg=(mx-mn)||1;
 const xy=vals.map((a,i)=>[+(18+i*(264/(vals.length-1))).toFixed(1),+(88-(a-mn)/rg*62).toFixed(1)]);
 const midIdx=points.length>=3?Math.floor((points.length-1)/2):-1;
 return `<svg class="ch" viewBox="0 0 300 132" role="img" aria-label="${esc(ariaLabel)}">
  <line x1="18" y1="26" x2="282" y2="26" stroke="var(--line)" stroke-dasharray="3 3"/>
  <line x1="18" y1="88" x2="282" y2="88" stroke="var(--line)" stroke-dasharray="3 3"/>
  <text x="18" y="18" fill="var(--mut)" font-size="10">Máx: ${mx} ${u}</text>
  <text x="282" y="18" fill="var(--mut)" font-size="10" text-anchor="end">Mín: ${mn} ${u}</text>
  <polyline fill="none" stroke="var(--ac)" stroke-width="2.5" points="${xy.map(a=>a.join(',')).join(' ')}"/>
  ${xy.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="3.5" fill="var(--ac)"/>`).join('')}
  <text x="18" y="108" fill="var(--mut)" font-size="10">${esc(fmtShort(points[0].d))}</text>
  ${midIdx>0?`<text x="150" y="108" fill="var(--mut)" font-size="10" text-anchor="middle">${esc(fmtShort(points[midIdx].d))}</text>`:''}
  <text x="282" y="108" fill="var(--mut)" font-size="10" text-anchor="end">${esc(fmtShort(points[points.length-1].d))}</text>
  <text x="18" y="124" fill="var(--tx)" font-size="10">${vals[0]} ${u}</text>
  <text x="282" y="124" fill="var(--ac)" font-size="10" font-weight="700" text-anchor="end">${vals[vals.length-1]} ${u}</text>
 </svg>`;
}
function chart(h,u,mode){
 const slice=h.slice(-12);
 const pts=slice.map(e=>({
  d:e.d,
  v:mode==='volume'?Math.round(cvt(sessionVol(e),u)):cvt(Math.max(...e.sets.map(s=>s.w)),u)
 }));
 return svgLineChart(pts,u,mode==='volume'?'Evolución de volumen':'Evolución de peso máximo');
}

function deltaLabel(cur,prev,unit){
 if(!(cur>0)||!(prev>0))return '';
 const d=+(cur-prev).toFixed(1);
 if(d===0)return ' (0)';
 return ` (${d>0?'+':''}${d} ${unit})`;
}

function vBody(){
 const b=db.body[me.id]||[],l=b[b.length-1],p=b.length>=2?b[b.length-2]:null,u=me.unit||'kg';
 const ext=getBodyExt(me.id).extra||{};
 const exL=l?(ext[l.d]||{}):{},exP=p?(ext[p.d]||{}):{};
 const pts=b.slice(-12).map(x=>({d:x.d,v:cvt(x.kg,u)}));
 const metrics=l?`<div class="kpi-grid" style="margin-top:10px">
  <div class="kpi-cell"><small>Peso</small><b class="num">${cvt(l.kg,u)} ${u}</b>${p?`<small>${deltaLabel(cvt(l.kg,u),cvt(p.kg,u),u)}</small>`:''}</div>
  <div class="kpi-cell"><small>Cintura</small><b class="num">${l.w?l.w+' cm':'—'}</b>${p&&l.w&&p.w?`<small>${deltaLabel(l.w,p.w,'cm')}</small>`:''}</div>
  <div class="kpi-cell"><small>Pecho</small><b class="num">${exL.chest?exL.chest+' cm':'—'}</b>${exL.chest&&exP.chest?`<small>${deltaLabel(exL.chest,exP.chest,'cm')}</small>`:''}</div>
  <div class="kpi-cell"><small>Brazo / Pierna</small><b class="num">${exL.arm||exL.leg?(exL.arm||'—')+' / '+(exL.leg||'—')+' cm':'—'}</b></div>
 </div>${exL.note?`<small style="display:block;margin-top:8px">Nota (${fmtShort(l.d)}): ${esc(exL.note)}</small>`:''}`:'<small>Aún sin medidas registradas.</small>';
 return `<div class="card"><div class="row"><div><b>Medidas corporales</b>${l?`<br><small>Último registro: ${fmt(l.d)}</small>`:''}</div><button class="ghost sm" data-a="bnew">Registrar</button></div>${metrics}${pts.length>=2?`<div style="margin-top:10px">${svgLineChart(pts,u,'Evolución peso corporal')}</div>`:''}</div>`;
}

function vPhotos(){
 const ext=getBodyExt(me.id);
 const photos=ext.photos||[];
 const u=me.unit||'kg';
 let body='';
 if(!photos.length){
  body='<small style="display:block;margin-top:6px">Guarda fotos privadas de tu avance en este dispositivo para comparar tu Antes y Después por fecha.</small>';
 }else{
  let cmpHtml='';
  if(photos.length>=2){
   const aObj=photos.find(p=>p.id===photoBeforeId)||photos[0];
   const bObj=photos.find(p=>p.id===photoAfterId)||photos[photos.length-1];
   cmpHtml=`<div class="cmp-grid" style="margin-top:10px">
    <div class="cmp-col">
     <select id="cmp-a" aria-label="Foto Antes">${photos.map(p=>`<option value="${esc(p.id)}" ${p.id===aObj.id?'selected':''}>Antes · ${fmtShort(p.d)}</option>`).join('')}</select>
     <button type="button" class="photo-tile" data-a="viewphoto" data-i="${esc(aObj.id)}"><img src="${aObj.data}" alt="Antes ${fmtShort(aObj.d)}" referrerpolicy="no-referrer"></button>
     <small>${fmt(aObj.d)}${aObj.kg?' · '+cvt(aObj.kg,u)+' '+u:''}</small>
    </div>
    <div class="cmp-col">
     <select id="cmp-b" aria-label="Foto Después">${photos.map(p=>`<option value="${esc(p.id)}" ${p.id===bObj.id?'selected':''}>Después · ${fmtShort(p.d)}</option>`).join('')}</select>
     <button type="button" class="photo-tile" data-a="viewphoto" data-i="${esc(bObj.id)}"><img src="${bObj.data}" alt="Después ${fmtShort(bObj.d)}" referrerpolicy="no-referrer"></button>
     <small>${fmt(bObj.d)}${bObj.kg?' · '+cvt(bObj.kg,u)+' '+u:''}</small>
    </div>
   </div>`;
  }
  const strip=`<div class="photo-strip">${photos.slice().reverse().map(p=>`<button type="button" class="photo-mini" data-a="viewphoto" data-i="${esc(p.id)}"><img src="${p.data}" alt="${fmtShort(p.d)}" referrerpolicy="no-referrer"><span>${fmtShort(p.d)}</span></button>`).join('')}</div>`;
  body=cmpHtml+strip;
 }
 return `<div class="card"><div class="row"><div><b>Fotos de progreso</b><br><small>Privadas en tu dispositivo · ${photos.length} guardadas</small></div><button class="ghost sm" data-a="addphoto">+ Subir foto</button></div>${body}</div>`;
}

function bodyModal(){
 const u=me.unit||'kg';
 const b=db.body[me.id]||[],l=b[b.length-1];
 const exL=l?(getBodyExt(me.id).extra[l.d]||{}):{};
 modal('Medidas de hoy',`<div class="set" style="grid-template-columns:1fr 1fr"><label>Peso corporal (${u})<input id="bk" type="number" step="any" min="1" max="${u==='lb'?1100:500}" inputmode="decimal" value="${l?cvt(l.kg,u):''}"></label><label>Cintura (cm)<input id="bw" type="number" step="any" min="0" max="300" inputmode="decimal" value="${l&&l.w?l.w:''}"></label></div>
 <div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Pecho (cm)<input id="bch" type="number" step="any" min="0" max="300" inputmode="decimal" value="${exL.chest||''}"></label><label>Brazo (cm)<input id="bar" type="number" step="any" min="0" max="150" inputmode="decimal" value="${exL.arm||''}"></label><label>Pierna (cm)<input id="blg" type="number" step="any" min="0" max="200" inputmode="decimal" value="${exL.leg||''}"></label></div>
 <label>Nota corporal (opcional)<input id="bnt" maxlength="200" placeholder="Ej: En ayunas, semana 4 de definición" value="${esc(exL.note||'')}"></label>`,'Guardar',async()=>{
  const raw=parseFloat(v('bk'));
  const kg=+(u==='lb'?raw/2.2046:raw).toFixed(2);
  if(!(kg>0&&kg<=500))return toast('Escribe un peso válido');
  const w=Math.max(0,Math.min(300,parseFloat(v('bw'))||0));
  const d=td();
  const b_=db.body[me.id]=db.body[me.id]||[],e={d,kg,w};
  if(b_.length&&b_[b_.length-1].d===e.d)b_[b_.length-1]=e;else b_.push(e);
  saveBodyExtraForDate(me.id,d,{chest:parseFloat(v('bch'))||0,arm:parseFloat(v('bar'))||0,leg:parseFloat(v('blg'))||0,note:v('bnt')});
  closeM();render();toast('Medidas guardadas');
  if(isCloud())await FB.saveBodyLog(me.id,kg,w).catch(()=>{});else saveLocal();
 });
}

function addPhotoModal(){
 const u=me.unit||'kg';
 const b=db.body[me.id]||[],l=b[b.length-1];
 let pendingData='';
 modal('Nueva foto de progreso',`
  <small>Se comprime automáticamente y se guarda solo en tu navegador.</small>
  <label>Foto<input id="ph-file" type="file" accept="image/*"></label>
  <div id="ph-prev" style="display:none"><img id="ph-img" style="width:100%;max-height:220px;object-fit:contain;border-radius:12px;background:#0e0e0e" alt="Vista previa" referrerpolicy="no-referrer"></div>
  <div class="set" style="grid-template-columns:1fr 1fr"><label>Fecha<input id="ph-d" type="date" value="${td()}"></label><label>Peso (${u}, opc.)<input id="ph-w" type="number" step="any" inputmode="decimal" value="${l?cvt(l.kg,u):''}"></label></div>
  <label>Nota (opcional)<input id="ph-n" maxlength="140" placeholder="Ej: Frente, mes 1"></label>
 `,'Guardar foto',()=>{
  if(!pendingData)return toast('Selecciona una foto primero');
  const d=v('ph-d')||td();
  const rawW=parseFloat(v('ph-w'));
  const kg=rawW>0?+(u==='lb'?rawW/2.2046:rawW).toFixed(1):0;
  const ok=addBodyPhoto(me.id,{id:'ph_'+uid(),d,kg,note:v('ph-n').trim().slice(0,140),data:pendingData});
  if(ok){closeM();render();toast('Foto guardada')}
 });
 const inp=$('#ph-file');
 if(inp)inp.addEventListener('change',async()=>{
  const f=inp.files&&inp.files[0];if(!f)return;
  try{
   pendingData=await compressImageFile(f,720,0.75);
   const pv=$('#ph-prev'),im=$('#ph-img');
   if(im)im.src=pendingData;
   if(pv)pv.style.display='block';
  }catch(err){toast('No se pudo procesar la imagen')}
 });
}

function viewPhotoModal(photoId){
 const p=(getBodyExt(me.id).photos||[]).find(x=>x.id===photoId);
 if(!p)return;
 const u=me.unit||'kg';
 modal('Progreso · '+fmt(p.d),`
  <img src="${p.data}" alt="Progreso ${fmt(p.d)}" style="width:100%;max-height:380px;object-fit:contain;border-radius:12px;background:#0e0e0e" referrerpolicy="no-referrer">
  <div class="row"><small>${p.kg?'Peso: '+cvt(p.kg,u)+' '+u:'Sin peso registrado'}</small><button type="button" class="ghost sm red" data-a="delphoto" data-i="${esc(p.id)}">Eliminar</button></div>
  ${p.note?`<p style="margin:0;font-size:14px">${esc(p.note)}</p>`:''}
 `);
}

function plates(w,u){const bar=u==='lb'?45:20,P=u==='lb'?[45,35,25,10,5,2.5]:[25,20,15,10,5,2.5,1.25];let r=(w-bar)/2;if(r<0)return 'solo la barra';const o=[];P.forEach(p=>{while(r+1e-9>=p){o.push(p);r-=p}});return 'barra '+bar+(o.length?' + '+o.join(' + '):'')+(r>.01?' (sobran '+r.toFixed(2)+')':'')}
