// tracking.js: Entrenamiento guiado persistente, registro en 2 pestañas (Series / Técnica e historial), gráficas, medidas y fotos Antes/Después
const WKSESS_KEY='forja_wksess_v1';
var wkSess=null,photoBeforeId='',photoAfterId='',logTab='sets',wkWakeLock=null;
const hist=(u,k)=>((db.logs[u]||{})[k])||[];
const best=h=>h.length?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w))):0;
const sessionVol=e=>(e.sets||[]).reduce((a,s)=>a+s.w*s.r,0);

async function requestWakeLock(){
 try{
  if(!('wakeLock' in navigator)||!navigator.wakeLock||wkWakeLock)return;
  wkWakeLock=await navigator.wakeLock.request('screen');
  wkWakeLock.addEventListener('release',()=>{wkWakeLock=null});
 }catch(e){wkWakeLock=null}
}
function releaseWakeLock(){
 try{if(wkWakeLock){wkWakeLock.release().catch(()=>{});wkWakeLock=null}}catch(e){wkWakeLock=null}
}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&wkSess)requestWakeLock();
 });
}

function saveWkSess(){
 try{
  if(wkSess)localStorage.setItem(WKSESS_KEY,JSON.stringify(Object.assign({date:td()},wkSess)));
  else localStorage.removeItem(WKSESS_KEY);
 }catch(e){}
}
function restoreWkSess(){
 try{
  const raw=localStorage.getItem(WKSESS_KEY);
  if(!raw){wkSess=null;return}
  const parsed=JSON.parse(raw);
  if(parsed&&me&&parsed.userId===me.id&&parsed.date===td()&&Array.isArray(parsed.exercises)&&parsed.exercises.length){
   wkSess=parsed;
   requestWakeLock();
  }else{
   wkSess=null;
  }
 }catch(e){wkSess=null}
}

function guidedBannerHtml(){
 if(!wkSess||!me||wkSess.userId!==me.id)return '';
 const done=Object.keys(wkSess.doneMap).length,total=wkSess.exercises.length;
 const mins=Math.max(1,Math.round((Date.now()-wkSess.startedAt)/60000));
 return `<div class="banner"><div><small>Entrenamiento en curso · ${mins} min${wkWakeLock?' · Pantalla activa':''}</small><br><b>${done} de ${total} ejercicios completados</b></div><span style="display:flex;gap:6px"><button type="button" class="ghost sm" data-a="wkresume">Continuar</button><button type="button" class="ghost sm red" data-a="wkcancel" aria-label="Cancelar sesión">✕</button></span></div>`;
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
 saveWkSess();
 requestWakeLock();
 openGuidedExercise(0);
}

function openGuidedExercise(idx){
 if(!wkSess||!wkSess.exercises.length)return;
 const clamped=Math.max(0,Math.min(wkSess.exercises.length-1,idx));
 wkSess.idx=clamped;
 saveWkSess();
 requestWakeLock();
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
  ?`<article class="card-box"><div class="card-head"><h2 class="card-head-title">Nuevos récords personales</h2><span class="card-tag">PR</span></div><div class="card-body" style="gap:6px">${s.newPRs.map(p=>`<div class="row"><span>${esc(p.name)}</span><b class="num" style="color:var(--ac)">${cvt(p.kg,u)} ${u}</b></div>`).join('')}</div></article>`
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
 saveWkSess();
 releaseWakeLock();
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
  const histCard=vWorkoutHistoryCard(me.id)||'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Historial de sesiones</h2></div><div class="card-body"><small>Todavía no tienes sesiones guardadas. Inicia tu rutina para verlas aquí por fecha.</small></div></article>';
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

 return head+`<article class="card-box"><div class="card-head"><h2 class="card-head-title">Resumen de fuerza</h2><span class="card-tag">${u.toUpperCase()}</span></div><div class="card-body"><div class="stats"><div><b class="num">${wk}</b><small>esta semana</small></div><div><b class="num" style="color:var(--ac)">${ks.length}</b><small>récords</small></div><div><b class="num">${totSes}</b><small>sesiones</small></div></div></div></article>`+vWeeklyVolumeCard(me.id,u)+vMuscleHeatmap(me.id,false)+vStrengthStandards(me.id)+`<div class="blk-title">Récords por ejercicio</div>`+prCards;
}

function vWeeklyVolumeCard(uid_,u){
 const L=db.logs[uid_]||{};
 const curMon=wkOf(td());
 const weeks=[];
 for(let i=5;i>=0;i--){
  const wStart=addD(curMon,-i*7);
  weeks.push({key:wStart,lbl:fmtShort(wStart),volKg:0});
 }
 const byKey=Object.fromEntries(weeks.map(w=>[w.key,w]));
 Object.values(L).forEach(entries=>{
  (entries||[]).forEach(e=>{
   if(!e||!e.d)return;
   const b=byKey[wkOf(e.d)];
   if(b)b.volKg+=sessionVol(e);
  });
 });
 const totalKg=weeks.reduce((a,w)=>a+w.volKg,0);
 if(totalKg<=0)return '';
 const vals=weeks.map(w=>Math.round(cvt(w.volKg,u)));
 const mx=Math.max(1,...vals);
 const curVal=vals[vals.length-1],prevVal=vals[vals.length-2];
 const delta=prevVal>0?Math.round(((curVal-prevVal)/prevVal)*100):0;
 const deltaTxt=prevVal>0?(delta>=0?'+':'')+delta+'% vs sem. ant.':'Semana actual';
 const bw=36,gap=10,startX=18;
 const fmtK=v=>v>=1000?(v/1000).toFixed(1)+'k':String(v);
 const svg=`<svg class="ch" viewBox="0 0 300 124" role="img" aria-label="Volumen semanal últimas 6 semanas">
  <line x1="12" y1="92" x2="288" y2="92" stroke="var(--line)"/>
  ${weeks.map((w,i)=>{
   const val=vals[i];
   const h=Math.max(4,Math.round((val/mx)*64));
   const bx=startX+i*(bw+gap),by=92-h,isLast=i===weeks.length-1;
   return `<rect x="${bx}" y="${by}" width="${bw}" height="${h}" rx="3" fill="${isLast?'var(--ac)':'var(--line)'}"/>
    <text x="${bx+bw/2}" y="${by-5}" fill="${isLast?'var(--ac)':'var(--mut)'}" font-size="9" font-weight="${isLast?'700':'600'}" text-anchor="middle">${val?fmtK(val):'0'}</text>
    <text x="${bx+bw/2}" y="110" fill="var(--mut)" font-size="9.5" text-anchor="middle">${esc(w.lbl)}</text>`;
  }).join('')}
 </svg>`;
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Volumen semanal (6 sem.)</h2><span class="card-tag">${curVal.toLocaleString('es')} ${u}</span></div>
  <div class="card-body">
   <div class="row"><small>Carga total movida por semana</small><small class="num" style="color:${delta>=0?'var(--ok)':'var(--mut)'}">${deltaTxt}</small></div>
   ${svg}
  </div>
 </article>`;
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
  lg={name,sets:rows.length,rest:rest||60,rows,rpe:'',note:'',guideOpen:true,guided};
  logTab='sets';
 }
 const g=getExerciseGuide(name);
 const lb=db.lib.find(l=>norm(l.name)===norm(name));
 const pr=best(h);
 const ov=getOverloadSuggestion(name,h,u);
 lg.overload=ov;
 const hint=ov?`<div class="ov-box"><div class="row"><small style="color:var(--ac);font-weight:700">Objetivo sugerido · ${esc(ov.title)}</small><button type="button" class="ghost sm" data-a="applyov">Aplicar</button></div><small style="color:var(--tx)">${esc(ov.detail)}</small></div>`:'';
 const e1=best(h)?Math.max(...h.flatMap(e=>e.sets.map(s=>s.w*(1+s.r/30)))):0;
 const calc=best(h)?`<div class="card"><div class="row"><small>1RM estimado</small><b class="num" style="color:var(--ac)">${cvt(e1,u)} ${u}</b></div><small style="display:block;margin-top:4px">Discos por lado (${cvt(best(h),u)} ${u}): ${plates(cvt(best(h),u),u)}</small></div>`:'';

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

 const doneCnt=lg.rows.filter(r=>r.done).length;
 const logTabsHtml=`<div class="subtabs" role="tablist">
  <button type="button" role="tab" aria-selected="${logTab==='sets'}" class="${logTab==='sets'?'on':''}" data-a="logtab" data-i="sets">Series <span class="sub-cnt">${doneCnt}/${lg.rows.length}</span></button>
  <button type="button" role="tab" aria-selected="${logTab==='info'}" class="${logTab==='info'?'on':''}" data-a="logtab" data-i="info">Técnica e historial${h.length?` <span class="sub-cnt">${h.length}</span>`:''}</button>
 </div>`;

 const isTimed=/plancha|burpee|swing|isometr/.test(norm(name));
 const timedBtn=isTimed?`<button type="button" class="ghost sm" data-a="hiit" data-i="${norm(name).includes('plancha')?'plank':'tabata'}">⏱ HIIT</button>`:'';

 const stepW=u==='lb'?5:2.5;
 const rowsHtml=lg.rows.map((row,i)=>{
  const prevSet=last&&last.sets[i];
  const prevTxt=prevSet?`<div class="prev-ref">Anterior: ${cvt(prevSet.w,u)} ${u} × ${prevSet.r}</div>`:'';
  const tp=row.type||'E';
  const tpTitle=(SET_TYPES.find(t=>t.code===tp)||SET_TYPES[0]).label;
  return `<div class="set-live ${row.done?'done':''}">
   <button type="button" class="stype st-${tp}" data-a="settype" data-i="${i}" title="${tpTitle}" aria-label="Tipo serie ${i+1}: ${tpTitle}">${tp==='E'?'S'+(i+1):tp}</button>
   <div class="step-inp"><button type="button" class="step-btn" data-a="stepw" data-i="${i}|-1" aria-label="Restar ${stepW} ${u}">−</button><input id="w${i}" type="number" step="any" inputmode="decimal" placeholder="${u}" value="${esc(row.w)}"><button type="button" class="step-btn" data-a="stepw" data-i="${i}|1" aria-label="Sumar ${stepW} ${u}">+</button></div>
   <div class="step-inp"><button type="button" class="step-btn" data-a="stepr" data-i="${i}|-1" aria-label="Restar 1 rep">−</button><input id="r${i}" type="number" inputmode="numeric" placeholder="Reps" value="${esc(row.r)}"><button type="button" class="step-btn" data-a="stepr" data-i="${i}|1" aria-label="Sumar 1 rep">+</button></div>
   <button type="button" class="chk ${row.done?'on':''}" data-a="setdone" data-i="${i}" aria-label="Completar serie ${i+1}">${row.done?'✓':'○'}</button>
   <button type="button" class="rmset" data-a="rmset" data-i="${i}" aria-label="Quitar serie" ${lg.rows.length<=1?'disabled style="opacity:.3"':''}>✕</button>
  </div>${prevTxt}`;
 }).join('');

 const setsPane=`<div class="row"><small>PR: <b class="num" style="color:var(--ac)">${pr?cvt(pr,u)+' '+u:'—'}</b> · ${esc(g.areaLabel)}</small><span style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="ghost sm" data-a="plates" title="Discos y calentamiento">Discos</button><button type="button" class="ghost sm" data-a="swapex" title="Cambiar ejercicio solo hoy">⇄</button>${timedBtn}<button type="button" class="ghost sm" data-a="rest" data-i="${lg.rest}">⏱ ${lg.rest}s</button><button type="button" class="ghost sm" data-a="unit">${u.toUpperCase()}</button></span></div>
  ${hint}${rowsHtml}
  <div class="row"><button type="button" class="ghost sm" data-a="addset">+ Agregar serie</button><small style="font-size:11px">Toca S1: <b>W</b> · <b>D</b> · <b>F</b></small></div>
  <div class="set" style="grid-template-columns:1fr 2fr"><select id="rp"><option value="">RPE</option>${[6,7,8,9,10].map(n=>`<option ${String(lg.rpe)===String(n)?'selected':''}>${n}</option>`).join('')}</select><input id="nt" maxlength="300" placeholder="Nota de la sesión" value="${esc(lg.note||'')}"></div>`;

 const tech=lb?`<div class="card"><small style="color:var(--ac);font-weight:700">Consejo del coach</small><p style="margin:4px 0 0;font-size:13px">${esc(lb.tip||'')}</p>${lb.vid?`<div style="margin-top:6px"><a class="ghost sm" target="_blank" rel="noopener noreferrer" href="${esc(lb.vid)}">Ver video de técnica ↗</a></div>`:''}</div>`:'';
 const seg=`<div class="seg"><button type="button" class="${chartMode==='weight'?'on':''}" data-a="chmode" data-i="weight">Peso máx (${u})</button><button type="button" class="${chartMode==='volume'?'on':''}" data-a="chmode" data-i="volume">Volumen total (${u})</button></div>`;
 const infoPane=`<div class="log-guide">
  <div class="guide-hero"><img src="${g.img}" alt="${esc(g.name)}" referrerpolicy="no-referrer"><span class="guide-area-tag">${esc(g.areaLabel)}</span></div>
  <small style="color:var(--tx);font-weight:600">${esc(g.muscles)}</small>
  <div class="guide-steps">${g.steps.map((s,idx)=>`<div class="guide-step"><span>${idx+1}</span><p>${esc(s)}</p></div>`).join('')}</div>
  <div class="guide-breath">Respiración: ${esc(g.breath)}</div>
  ${guideAvoidHtml(g.avoid)}
 </div>
 ${tech}${calc}${h.length>=2?seg:''}${chart(h,u,chartMode)}
 ${h.length?`<table><tr><th>Fecha</th><th>Series (${u})</th><th>Vol.</th><th>RPE</th></tr>${h.slice(-6).reverse().map(e=>`<tr><td>${fmtShort(e.d)}</td><td class="num">${e.sets.map(s=>cvt(s.w,u)+'×'+s.r).join(', ')}${e.note?`<br><small>${esc(e.note)}</small>`:''}</td><td class="num">${Math.round(cvt(sessionVol(e),u))}</td><td class="num">${e.rpe||'—'}</td></tr>`).join('')}</table>`:'<small>Guarda tu primera sesión para ver tu historial aquí.</small>'}`;

 modal(esc(name),`${guidedBar}${logTabsHtml}${logTab==='sets'?setsPane:infoPane}`,okLabel,async()=>{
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
   saveWkSess();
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
function stepLiveSet(idx,field,dir){
 if(!lg||!lg.rows[idx])return;
 syncLgDraft();
 const u=me.unit||'kg';
 const row=lg.rows[idx];
 if(field==='w'){
  const delta=(u==='lb'?5:2.5)*(dir>=0?1:-1);
  const cur=parseFloat(row.w);
  const base=Number.isFinite(cur)?cur:0;
  const next=Math.max(0,+(base+delta).toFixed(2));
  row.w=String(next);
  const inp=$('#w'+idx);if(inp)inp.value=row.w;
 }else{
  const cur=parseInt(row.r,10);
  const base=Number.isFinite(cur)?cur:(dir>=0?0:1);
  const next=Math.max(1,Math.min(500,base+(dir>=0?1:-1)));
  row.r=String(next);
  const inp=$('#r'+idx);if(inp)inp.value=row.r;
 }
}
function addLiveSet(){
 if(!lg)return;
 syncLgDraft();
 if(lg.rows.length>=20)return toast('Máximo 20 series por sesión');
 const lastFilled=[...lg.rows].reverse().find(r=>String(r.w).trim()!==''||String(r.r).trim()!=='')||lg.rows[lg.rows.length-1]||{w:'',r:'',type:'E'};
 lg.rows.push({w:lastFilled.w,r:lastFilled.r,done:false,type:lastFilled.type==='W'?'E':(lastFilled.type||'E')});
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
 const b=db.body[me.id]||[],l=b[b.length-1],first=b[0],p=b.length>=2?b[b.length-2]:null,u=me.unit||'kg';
 const ext=getBodyExt(me.id).extra||{};
 const exL=l?(ext[l.d]||{}):{},exP=p?(ext[p.d]||{}):{};
 const pts=b.slice(-12).map(x=>({d:x.d,v:cvt(x.kg,u)}));
 const goalKg=typeof getBodyWeightGoal==='function'?getBodyWeightGoal(me.id):0;
 let goalHtml='';
 if(goalKg>0){
  const goalDisp=cvt(goalKg,u);
  if(l){
   const curDisp=cvt(l.kg,u);
   const rem=+(goalDisp-curDisp).toFixed(1);
   const startKg=first?first.kg:l.kg;
   const span=Math.abs(goalKg-startKg);
   const moved=span>0.05?Math.max(0,Math.min(1,1-Math.abs(goalKg-l.kg)/span)):(Math.abs(goalKg-l.kg)<0.3?1:0);
   const pct=Math.round(moved*100);
   const remTxt=Math.abs(rem)<0.2?'¡Meta alcanzada! ✓':(rem>0?`Faltan +${rem} ${u}`:`Faltan ${rem} ${u}`);
   goalHtml=`<div class="stu-meta-bar" style="flex-direction:column;align-items:stretch;gap:5px">
    <div class="row"><small>Meta de peso: <b style="color:var(--ac)">${goalDisp} ${u}</b></small><small class="num" style="color:${Math.abs(rem)<0.2?'var(--ok)':'var(--tx)'}">${remTxt}</small></div>
    <div class="bar" style="margin-top:0"><i style="width:${pct}%"></i></div>
   </div>`;
  }else{
   goalHtml=`<div class="stu-meta-bar"><span>Meta de peso: <b>${goalDisp} ${u}</b></span><span>Registra tu peso hoy para ver el avance</span></div>`;
  }
 }
 const metrics=l?`<div class="kpi-grid">
  <div class="kpi-cell"><small>Peso</small><b class="num">${cvt(l.kg,u)} ${u}</b>${p?`<small>${deltaLabel(cvt(l.kg,u),cvt(p.kg,u),u)}</small>`:''}</div>
  <div class="kpi-cell"><small>Cintura</small><b class="num">${l.w?l.w+' cm':'—'}</b>${p&&l.w&&p.w?`<small>${deltaLabel(l.w,p.w,'cm')}</small>`:''}</div>
  <div class="kpi-cell"><small>Pecho</small><b class="num">${exL.chest?exL.chest+' cm':'—'}</b>${exL.chest&&exP.chest?`<small>${deltaLabel(exL.chest,exP.chest,'cm')}</small>`:''}</div>
  <div class="kpi-cell"><small>Brazo / Pierna</small><b class="num">${exL.arm||exL.leg?(exL.arm||'—')+' / '+(exL.leg||'—')+' cm':'—'}</b></div>
 </div>${exL.note?`<small>Nota (${fmtShort(l.d)}): ${esc(exL.note)}</small>`:''}`:'<small>Aún sin medidas registradas.</small>';
 return `<article class="card-box">
  <div class="card-head"><div><h2 class="card-head-title">Medidas corporales</h2>${l?`<small>Último registro: ${fmt(l.d)}</small>`:''}</div><span style="display:flex;gap:5px"><button type="button" class="card-tag neu" data-a="bwgoal">Meta</button><button type="button" class="card-tag" data-a="bnew">Registrar</button></span></div>
  <div class="card-body">${goalHtml}${metrics}${pts.length>=2?svgLineChart(pts,u,'Evolución peso corporal'):''}</div>
 </article>`;
}

function bodyGoalModal(){
 const u=me.unit||'kg';
 const curGoalKg=typeof getBodyWeightGoal==='function'?getBodyWeightGoal(me.id):0;
 modal('Meta de peso corporal',`
  <small>Fija tu peso objetivo para seguir tu avance automático en Progreso → Cuerpo.</small>
  <label>Peso objetivo (${u})<input id="bwg" type="number" step="any" min="0" max="${u==='lb'?1100:500}" inputmode="decimal" placeholder="Ej: ${u==='lb'?'165':'75'}" value="${curGoalKg?cvt(curGoalKg,u):''}"></label>
  <small class="mut">Déjalo vacío o en 0 para quitar la meta.</small>
 `,'Guardar meta',()=>{
  const raw=parseFloat(v('bwg'));
  const kg=raw>0?+(u==='lb'?raw/2.2046:raw).toFixed(1):0;
  setBodyWeightGoal(me.id,kg);
  closeM();render();
  toast(kg?'Meta actualizada a '+cvt(kg,u)+' '+u:'Meta de peso eliminada');
 });
}

function vPhotos(){
 const ext=getBodyExt(me.id);
 const photos=ext.photos||[];
 const u=me.unit||'kg';
 let body='';
 if(!photos.length){
  body='<small>Guarda fotos privadas de tu avance en este dispositivo para comparar tu Antes y Después por fecha.</small>';
 }else{
  let cmpHtml='';
  if(photos.length>=2){
   const aObj=photos.find(p=>p.id===photoBeforeId)||photos[0];
   const bObj=photos.find(p=>p.id===photoAfterId)||photos[photos.length-1];
   cmpHtml=`<div class="cmp-grid">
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
 return `<article class="card-box">
  <div class="card-head"><div><h2 class="card-head-title">Fotos de progreso</h2><small>Privadas en tu dispositivo · ${photos.length} guardadas</small></div><button type="button" class="card-tag neu" data-a="addphoto">+ Subir</button></div>
  <div class="card-body">${body}</div>
 </article>`;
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
