// wellness.js: Nutrición e hidratación diaria, cronómetro HIIT/Tabata/Plancha con sonido, biblioteca de planes por objetivo y buzón Coach-Alumno
const WELL_KEY='forja_well_v1',MSG_KEY='forja_msg_v1';

// =========================================================================
// 1. NUTRICIÓN E HIDRATACIÓN DIARIA
// =========================================================================
const QUICK_MEALS=[
 {n:'Batido de proteína',kcal:140,prot:26},
 {n:'Huevos con avena',kcal:410,prot:26},
 {n:'Pechuga con arroz y verdura',kcal:520,prot:44},
 {n:'Atún con galletas / pan',kcal:310,prot:28},
 {n:'Yogur griego con fruta',kcal:220,prot:16}
];

function getWellStore(){
 try{return JSON.parse(localStorage.getItem(WELL_KEY)||'{}')||{}}catch(e){return{}}
}
function saveWellStore(s){
 try{localStorage.setItem(WELL_KEY,JSON.stringify(s))}catch(e){}
}
function getUserWell(uid_){
 const all=getWellStore();
 const u=all[uid_]||{};
 return{
  goals:Object.assign({kcal:2200,prot:140,waterMl:2500},u.goals||{}),
  coachNote:u.coachNote||'',
  days:u.days||{}
 };
}
function getTodayWell(uid_){
 const w=getUserWell(uid_),d=td();
 const dayData=w.days[d]||{waterMl:0,meals:[]};
 const kcal=(dayData.meals||[]).reduce((a,m)=>a+(+m.kcal||0),0);
 const prot=(dayData.meals||[]).reduce((a,m)=>a+(+m.prot||0),0);
 return{goals:w.goals,coachNote:w.coachNote,waterMl:+dayData.waterMl||0,meals:dayData.meals||[],kcal,prot};
}
function syncUserWellnessCloud(uid_){
 if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.saveUserWellness){
  FB.saveUserWellness(uid_).catch(()=>{});
 }
}
function addWaterToday(uid_,deltaMl){
 const all=getWellStore(),w=getUserWell(uid_),d=td();
 const cur=w.days[d]||{waterMl:0,meals:[]};
 cur.waterMl=Math.max(0,Math.min(10000,(+cur.waterMl||0)+deltaMl));
 w.days[d]=cur;all[uid_]=w;saveWellStore(all);
 syncUserWellnessCloud(uid_);
}
function addMealToday(uid_,meal){
 const all=getWellStore(),w=getUserWell(uid_),d=td();
 const cur=w.days[d]||{waterMl:0,meals:[]};
 cur.meals=(cur.meals||[]).concat([{id:'ml_'+uid(),n:String(meal.n||'Comida').trim().slice(0,80),kcal:Math.max(0,Math.min(5000,+meal.kcal||0)),prot:Math.max(0,Math.min(300,+meal.prot||0))}]).slice(-20);
 w.days[d]=cur;all[uid_]=w;saveWellStore(all);
 syncUserWellnessCloud(uid_);
}
function removeMealToday(uid_,mealId){
 const all=getWellStore(),w=getUserWell(uid_),d=td();
 const cur=w.days[d];if(!cur)return;
 cur.meals=(cur.meals||[]).filter(m=>m.id!==mealId);
 w.days[d]=cur;all[uid_]=w;saveWellStore(all);
 syncUserWellnessCloud(uid_);
}
function saveNutGoals(uid_,goals){
 const all=getWellStore(),w=getUserWell(uid_);
 w.goals={
  kcal:Math.max(800,Math.min(8000,parseInt(goals.kcal)||2200)),
  prot:Math.max(30,Math.min(400,parseInt(goals.prot)||140)),
  waterMl:Math.max(500,Math.min(8000,parseInt(goals.waterMl)||2500))
 };
 all[uid_]=w;saveWellStore(all);
 syncUserWellnessCloud(uid_);
}
function saveCoachNutNote(studentId,note){
 const all=getWellStore(),w=getUserWell(studentId);
 w.coachNote=String(note||'').trim().slice(0,400);
 all[studentId]=w;saveWellStore(all);
 if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.saveCoachMeta){
  FB.saveCoachMeta(studentId).catch(()=>{});
 }
}

function vNutrition(){
 const t=getTodayWell(me.id);
 const wPct=Math.min(100,Math.round(t.waterMl/t.goals.waterMl*100));
 const kPct=Math.min(100,Math.round(t.kcal/t.goals.kcal*100));
 const pPct=Math.min(100,Math.round(t.prot/t.goals.prot*100));
 const mealsHtml=t.meals.length?`<div class="meal-list">${t.meals.map(m=>`<div class="alert-row"><div style="min-width:0"><b style="font-size:14px">${esc(m.n)}</b><br><small class="num">${m.kcal} kcal · ${m.prot} g proteína</small></div><button type="button" class="x" data-a="delmeal" data-i="${esc(m.id)}" aria-label="Quitar comida">✕</button></div>`).join('')}</div>`:'';
 return `<article class="card-box">
  <div class="card-head">
   <h2 class="card-head-title">Nutrición e hidratación</h2>
   <span style="display:flex;gap:6px"><button type="button" class="card-tag neu" data-a="nutgoals">Metas</button><button type="button" class="card-tag" data-a="addmeal">+ Comida</button></span>
  </div>
  <div class="card-body">
   ${t.coachNote?`<div class="nut-note" style="margin-top:0"><small style="color:var(--ac);font-weight:700">Indicaciones de tu coach</small><p>${esc(t.coachNote)}</p></div>`:''}
   <div>
    <div class="row"><small>Agua hoy</small><small class="num"><b>${t.waterMl.toLocaleString('es')}</b> / ${t.goals.waterMl.toLocaleString('es')} ml</small></div>
    <div class="bar"><i style="width:${wPct}%;background:#38bdf8"></i></div>
    <div class="row" style="margin-top:8px;justify-content:flex-start">
     <button type="button" class="ghost sm" data-a="addwater" data-i="250">+250 ml</button>
     <button type="button" class="ghost sm" data-a="addwater" data-i="500">+500 ml</button>
     ${t.waterMl>0?'<button type="button" class="ghost sm" data-a="addwater" data-i="-250">−250</button>':''}
    </div>
   </div>
   <div class="kpi-grid">
    <div class="kpi-cell">
     <div class="row"><small>Calorías</small><small class="num">${kPct}%</small></div>
     <b class="num">${t.kcal} <small>/ ${t.goals.kcal}</small></b>
     <div class="bar"><i style="width:${kPct}%"></i></div>
    </div>
    <div class="kpi-cell">
     <div class="row"><small>Proteína</small><small class="num">${pPct}%</small></div>
     <b class="num">${t.prot}g <small>/ ${t.goals.prot}g</small></b>
     <div class="bar"><i style="width:${pPct}%;background:var(--ok)"></i></div>
    </div>
   </div>
   ${mealsHtml}
  </div>
 </article>`;
}

function mealModal(){
 const chips=QUICK_MEALS.map((m,idx)=>`<button type="button" data-a="pickmeal" data-i="${idx}">${esc(m.n)} (${m.prot}g P)</button>`).join('');
 modal('Registrar comida',`
  <small>Atajos rápidos:</small>
  <div class="sug">${chips}</div>
  <label>Comida o alimento<input id="ml-n" maxlength="80" placeholder="Ej: Pechuga con arroz"></label>
  <div class="set" style="grid-template-columns:1fr 1fr">
   <label>Calorías (kcal)<input id="ml-k" type="number" min="0" max="5000" inputmode="numeric" placeholder="450"></label>
   <label>Proteína (g)<input id="ml-p" type="number" min="0" max="300" inputmode="numeric" placeholder="35"></label>
  </div>
 `,'Agregar',()=>{
  const n=v('ml-n').trim().slice(0,80);if(!n)return toast('Escribe el nombre de la comida');
  addMealToday(me.id,{n,kcal:parseInt(v('ml-k'))||0,prot:parseInt(v('ml-p'))||0});
  closeM();render();toast('Comida registrada');
 });
}
function nutGoalsModal(){
 const g=getUserWell(me.id).goals;
 modal('Metas diarias',`
  <button type="button" class="ghost" data-a="onboard">Calcular macros y rutina automáticamente</button>
  <label>Calorías objetivo (kcal)<input id="ng-k" type="number" min="800" max="8000" value="${g.kcal}"></label>
  <label>Proteína diaria (g)<input id="ng-p" type="number" min="30" max="400" value="${g.prot}"></label>
  <label>Agua diaria (ml)<input id="ng-w" type="number" min="500" max="8000" step="100" value="${g.waterMl}"></label>
 `,'Guardar metas',()=>{
  saveNutGoals(me.id,{kcal:v('ng-k'),prot:v('ng-p'),waterMl:v('ng-w')});
  closeM();render();toast('Metas de nutrición actualizadas');
 });
}
function coachNutNoteModal(studentId){
 const u=db.users.find(x=>x.id===studentId);if(!u)return;
 const w=getUserWell(studentId);
 modal('Nota nutricional · '+esc(u.name),`
  <small>El alumno verá esta indicación en su tarjeta de Nutrición e hidratación en Inicio.</small>
  <label>Indicaciones del coach<textarea id="cn-txt" rows="4" maxlength="400" placeholder="Ej: Priorizar 140g de proteína al día y 2.5L de agua. Evitar entrenar en ayunas.">${esc(w.coachNote)}</textarea></label>
 `,'Guardar indicación',()=>{
  saveCoachNutNote(studentId,v('cn-txt'));
  closeM();render();toast('Indicación nutricional guardada');
 });
}

// =========================================================================
// 2. CRONÓMETRO HIIT / TABATA / PLANCHAS CON AUDIO Y VIBRACIÓN
// =========================================================================
const HIIT_PRESETS={
 plank:{label:'Plancha',work:45,rest:30,rounds:3},
 tabata:{label:'Tabata',work:20,rest:10,rounds:8},
 hiit:{label:'HIIT 40/20',work:40,rest:20,rounds:6},
 emom:{label:'EMOM',work:50,rest:10,rounds:10}
};
var hiitState=null,hiitInterval=null;

function beepTone(freq,durMs){
 if(hiitState&&!hiitState.sound)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  const ctx=beepTone.ctx||(beepTone.ctx=new AC());
  if(ctx.state==='suspended')ctx.resume();
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.value=freq||880;
  gain.gain.setValueAtTime(0.14,ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+(durMs||140)/1000);
  osc.connect(gain);gain.connect(ctx.destination);
  osc.start();osc.stop(ctx.currentTime+(durMs||140)/1000);
 }catch(e){}
}

function hiitStop(){
 clearInterval(hiitInterval);hiitInterval=null;
 if(hiitState)hiitState.running=false;
}
function paintHiitUI(){
 if(!hiitState)return;
 const s=hiitState;
 const phaseEl=$('#ht-phase'),clockEl=$('#ht-clock'),roundEl=$('#ht-round'),barEl=$('#ht-bar'),btnEl=$('#ht-play');
 if(!clockEl)return;
 const phaseTxt=s.phase==='done'?'COMPLETADO':s.phase==='work'?'TRABAJO':'DESCANSO';
 if(phaseEl){phaseEl.textContent=phaseTxt;phaseEl.className='ht-phase '+s.phase}
 const mm=Math.floor(s.left/60),ss=String(s.left%60).padStart(2,'0');
 clockEl.textContent=(mm?mm+':':'')+ss+(mm?'':'s');
 if(roundEl)roundEl.textContent=`Ronda ${Math.min(s.round,s.rounds)} de ${s.rounds}`;
 const totalPhase=s.phase==='work'?s.work:Math.max(1,s.rest);
 const pct=s.phase==='done'?100:Math.round(((totalPhase-s.left)/totalPhase)*100);
 if(barEl)barEl.style.width=pct+'%';
 if(btnEl)btnEl.textContent=s.phase==='done'?'Repetir':(s.running?'Pausar':'Iniciar');
}
function hiitTick(){
 if(!hiitState||!hiitState.running)return;
 const s=hiitState;
 s.left--;
 if(s.left>0&&s.left<=3)beepTone(660,90);
 if(s.left<=0){
  if(s.phase==='work'){
   if(s.round>=s.rounds){
    s.phase='done';s.left=0;s.running=false;clearInterval(hiitInterval);hiitInterval=null;
    beepTone(1046,320);try{navigator.vibrate&&navigator.vibrate([180,80,260])}catch(e){}
    toast('¡Bloque de intervalos completado!');
   }else if(s.rest>0){
    s.phase='rest';s.left=s.rest;
    beepTone(520,200);try{navigator.vibrate&&navigator.vibrate(140)}catch(e){}
   }else{
    s.round++;s.phase='work';s.left=s.work;
    beepTone(920,180);
   }
  }else{
   s.round++;s.phase='work';s.left=s.work;
   beepTone(920,220);try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}
  }
 }
 paintHiitUI();
}
function timerModal(presetKey){
 hiitStop();
 const p=HIIT_PRESETS[presetKey]||HIIT_PRESETS.tabata;
 hiitState={preset:presetKey||'tabata',work:p.work,rest:p.rest,rounds:p.rounds,round:1,phase:'work',left:p.work,running:false,sound:true};
 modal('Cronómetro de intervalos',`
  <div class="seg">${Object.entries(HIIT_PRESETS).map(([k,o])=>`<button type="button" class="${hiitState.preset===k?'on':''}" data-a="hiitpre" data-i="${k}">${esc(o.label)}</button>`).join('')}</div>
  <div class="ht-box">
   <span id="ht-phase" class="ht-phase work">TRABAJO</span>
   <div id="ht-clock" class="ht-clock num">${p.work}s</div>
   <small id="ht-round">Ronda 1 de ${p.rounds}</small>
   <div class="bar" style="width:100%;margin-top:8px"><i id="ht-bar" style="width:0%"></i></div>
  </div>
  <div class="set" style="grid-template-columns:1fr 1fr 1fr">
   <label>Trabajo (s)<input id="ht-w" type="number" min="5" max="600" value="${p.work}"></label>
   <label>Descanso (s)<input id="ht-r" type="number" min="0" max="300" value="${p.rest}"></label>
   <label>Rondas<input id="ht-n" type="number" min="1" max="40" value="${p.rounds}"></label>
  </div>
  <div class="row">
   <button type="button" id="ht-play" class="btn" style="flex:2" data-a="hiitplay">Iniciar</button>
   <button type="button" class="ghost" style="flex:1" data-a="hiitreset">Reiniciar</button>
   <button type="button" id="ht-snd" class="ghost" data-a="hiitsnd" aria-label="Sonido">🔊</button>
  </div>
 `);
 ['ht-w','ht-r','ht-n'].forEach(id=>{
  const el=$('#'+id);
  if(el)el.addEventListener('change',()=>{
   hiitStop();
   hiitState.work=Math.max(5,Math.min(600,parseInt(v('ht-w'))||20));
   hiitState.rest=Math.max(0,Math.min(300,parseInt(v('ht-r'))||0));
   hiitState.rounds=Math.max(1,Math.min(40,parseInt(v('ht-n'))||1));
   hiitState.round=1;hiitState.phase='work';hiitState.left=hiitState.work;
   paintHiitUI();
  });
 });
}
function hiitTogglePlay(){
 if(!hiitState)return;
 if(hiitState.phase==='done'){
  hiitState.round=1;hiitState.phase='work';hiitState.left=hiitState.work;
 }
 if(hiitState.running){
  hiitStop();
 }else{
  hiitState.running=true;
  beepTone(920,160);
  hiitInterval=setInterval(hiitTick,1000);
 }
 paintHiitUI();
}
function hiitReset(){
 if(!hiitState)return;
 hiitStop();
 hiitState.round=1;hiitState.phase='work';hiitState.left=hiitState.work;
 paintHiitUI();
}

// =========================================================================
// 3. BIBLIOTECA DE PLANES LISTOS POR OBJETIVO Y NIVEL
// =========================================================================
const PRESET_PLANS=[
 {
  id:'pre_beginner',
  name:'Principiante en Gym (3 días)',
  goal:'Base técnica y adaptación',
  level:'Principiante',
  daysCount:3,
  labels:['Full Body A','','Full Body B','','Full Body C','',''],
  days:[
   [{n:'Sentadilla',s:3,r:10,t:90},{n:'Press de banca',s:3,r:10,t:90},{n:'Jalón al pecho',s:3,r:12,t:75},{n:'Plancha',s:3,r:35,t:45}],
   [],
   [{n:'Prensa de pierna',s:3,r:12,t:90},{n:'Press de hombro con mancuernas',s:3,r:10,t:75},{n:'Remo en polea baja',s:3,r:12,t:75},{n:'Crunch abdominal',s:3,r:15,t:45}],
   [],
   [{n:'Peso muerto rumano',s:3,r:10,t:90},{n:'Press inclinado con mancuernas',s:3,r:10,t:75},{n:'Curl de bíceps con barra',s:3,r:12,t:60},{n:'Extensión de tríceps en polea',s:3,r:12,t:60}],
   [],[]
  ]
 },
 {
  id:'pre_hyper',
  name:'Hipertrofia Torso / Pierna (4 días)',
  goal:'Ganar masa muscular',
  level:'Intermedio',
  daysCount:4,
  labels:['Torso Fuerza','Pierna Cuádriceps','','Torso Hipertrofia','Pierna Glúteo y Femoral','',''],
  days:[
   [{n:'Press de banca',s:4,r:8,t:120},{n:'Remo con barra',s:4,r:8,t:120},{n:'Press militar',s:3,r:10,t:90},{n:'Dominadas',s:3,r:8,t:90},{n:'Curl de bíceps con barra',s:3,r:12,t:60}],
   [{n:'Sentadilla',s:4,r:8,t:120},{n:'Prensa de pierna',s:3,r:12,t:90},{n:'Zancadas',s:3,r:10,t:75},{n:'Extensión de cuádriceps',s:3,r:15,t:60},{n:'Elevación de talones',s:4,r:15,t:45}],
   [],
   [{n:'Press inclinado con mancuernas',s:4,r:10,t:90},{n:'Jalón al pecho',s:4,r:10,t:90},{n:'Cruce en polea',s:3,r:12,t:60},{n:'Elevaciones laterales',s:4,r:15,t:45},{n:'Extensión de tríceps en polea',s:3,r:12,t:60}],
   [{n:'Peso muerto rumano',s:4,r:8,t:120},{n:'Hip thrust',s:4,r:10,t:90},{n:'Curl femoral',s:3,r:12,t:60},{n:'Crunch en polea',s:3,r:15,t:45}],
   [],[]
  ]
 },
 {
  id:'pre_fatloss',
  name:'Bajar de peso y tonificar (4 días)',
  goal:'Quema calórica y definición',
  level:'Todos los niveles',
  daysCount:4,
  labels:['Tren inferior + Core','Tren superior + HIIT','','Full Body Metabólico','Glúteo + Acondicionamiento','',''],
  days:[
   [{n:'Sentadilla',s:4,r:12,t:60},{n:'Zancadas',s:3,r:12,t:60},{n:'Hip thrust',s:3,r:12,t:60},{n:'Plancha',s:3,r:45,t:30}],
   [{n:'Press inclinado con mancuernas',s:3,r:12,t:60},{n:'Remo con mancuerna',s:3,r:12,t:60},{n:'Elevaciones laterales',s:3,r:15,t:45},{n:'Burpees',s:4,r:12,t:45}],
   [],
   [{n:'Kettlebell swing',s:4,r:15,t:45},{n:'Prensa de pierna',s:3,r:15,t:60},{n:'Remo en polea baja',s:3,r:12,t:60},{n:'Crunch abdominal',s:3,r:20,t:30}],
   [{n:'Peso muerto rumano',s:3,r:12,t:60},{n:'Curl femoral',s:3,r:15,t:45},{n:'Fondos en paralelas',s:3,r:10,t:60},{n:'Elevación de piernas',s:3,r:15,t:45}],
   [],[]
  ]
 },
 {
  id:'pre_ppl',
  name:'Fuerza Push / Pull / Legs (5 días)',
  goal:'Fuerza y volumen avanzado',
  level:'Avanzado',
  daysCount:5,
  labels:['Empuje (Push)','Tracción (Pull)','Pierna Fuerza','Torso Completo','Pierna y Glúteo','',''],
  days:[
   [{n:'Press de banca',s:4,r:6,t:120},{n:'Press inclinado con mancuernas',s:3,r:10,t:90},{n:'Press militar',s:4,r:8,t:90},{n:'Elevaciones laterales',s:4,r:15,t:45},{n:'Press francés',s:3,r:12,t:60}],
   [{n:'Dominadas',s:4,r:8,t:120},{n:'Remo con barra',s:4,r:8,t:120},{n:'Remo en polea baja',s:3,r:12,t:75},{n:'Face pull',s:3,r:15,t:45},{n:'Curl de bíceps con barra',s:3,r:10,t:60}],
   [{n:'Sentadilla',s:4,r:6,t:150},{n:'Peso muerto',s:3,r:5,t:150},{n:'Prensa de pierna',s:3,r:10,t:90},{n:'Curl femoral',s:3,r:12,t:60},{n:'Elevación de talones',s:4,r:15,t:45}],
   [{n:'Fondos en paralelas',s:4,r:10,t:90},{n:'Jalón al pecho',s:4,r:10,t:90},{n:'Press de hombro con mancuernas',s:3,r:10,t:75},{n:'Curl martillo',s:3,r:12,t:60},{n:'Extensión de tríceps en polea',s:3,r:12,t:60}],
   [{n:'Hip thrust',s:4,r:10,t:90},{n:'Peso muerto rumano',s:4,r:10,t:90},{n:'Zancadas',s:3,r:12,t:75},{n:'Extensión de cuádriceps',s:3,r:15,t:60},{n:'Plancha',s:3,r:60,t:45}],
   [],[]
  ]
 }
];

function buildRoutineFromPreset(p){
 return{
  l:p.labels.slice(),
  d:p.days.map(dayL=>dayL.map(x=>({id:uid(),n:x.n,s:x.s,r:x.r,t:x.t})))
 };
}

function presetsModal(asTemplateMode){
 const cards=PRESET_PLANS.map(p=>{
  const sampleEx=p.days.flat().slice(0,4);
  const thumbs=sampleEx.map(x=>`<img class="ex-thumb" style="width:42px;height:42px" src="${getExerciseGuide(x.n).img}" alt="${esc(x.n)}" referrerpolicy="no-referrer" loading="lazy">`).join('');
  const daySummary=p.labels.map((lb,i)=>lb?`${DN[i].slice(0,3)}: ${lb}`:'').filter(Boolean).join(' · ');
  return `<div class="card">
   <div class="row"><b>${esc(p.name)}</b><small style="color:var(--ac);font-weight:700">${esc(p.level)}</small></div>
   <small>${esc(p.goal)} · ${p.daysCount} días/semana</small>
   <div style="display:flex;gap:6px;margin:8px 0">${thumbs}</div>
   <small style="display:block;margin-bottom:10px">${esc(daySummary)}</small>
   <button type="button" class="btn" data-a="${asTemplateMode?'preset2tpl':'usepreset'}" data-i="${p.id}">${asTemplateMode?'Importar como plantilla':'Cargar este plan en mi rutina'}</button>
  </div>`;
 }).join('');
 modal('Planes listos por objetivo',`<small>Elige un plan completo con ejercicios y guías visuales. ${asTemplateMode?'Se creará como una nueva plantilla editable.':'Reemplaza tu rutina actual sin borrar tu historial.'}</small>${cards}`);
}

// =========================================================================
// 4. MENSAJERÍA / FEEDBACK DIRECTO COACH - ALUMNO
// =========================================================================
const MSG_TAGS=['General','Duda de técnica','Molestia / dolor','Cambio de rutina'];

function getMsgStore(){
 try{return JSON.parse(localStorage.getItem(MSG_KEY)||'{}')||{}}catch(e){return{}}
}
function saveMsgStore(s){
 try{localStorage.setItem(MSG_KEY,JSON.stringify(s))}catch(e){}
}
function getThread(studentId){
 const s=getMsgStore();
 return Array.isArray(s[studentId])?s[studentId]:[];
}
function unreadCountForStudent(studentId){
 return getThread(studentId).filter(m=>m.fromRole==='coach'&&!m.readByAlumno).length;
}
function unreadCountForCoach(studentId){
 return getThread(studentId).filter(m=>m.fromRole==='alumno'&&!m.readByCoach).length;
}
function markThreadRead(studentId,readerRole){
 const all=getMsgStore(),arr=all[studentId];
 if(!Array.isArray(arr)||!arr.length)return;
 const updatedIds=[];
 arr.forEach(m=>{
  if(readerRole==='coach'&&!m.readByCoach){m.readByCoach=true;updatedIds.push(m.id)}
  if(readerRole==='alumno'&&!m.readByAlumno){m.readByAlumno=true;updatedIds.push(m.id)}
 });
 if(updatedIds.length){
  saveMsgStore(all);
  if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.markMessagesReadCloud){
   FB.markMessagesReadCloud(studentId,updatedIds,readerRole).catch(()=>{});
  }
 }
}
function pushThreadMsg(studentId,fromRole,byName,tag,text){
 const clean=String(text||'').trim().slice(0,500);
 if(!clean)return false;
 const all=getMsgStore();
 const arr=Array.isArray(all[studentId])?all[studentId]:[];
 const msg={
  id:'m_'+Date.now().toString(36)+'_'+uid(),
  fromRole,
  by:String(byName||'Usuario').slice(0,80),
  tag:String(tag||'General').slice(0,40),
  text:clean,
  ts:Date.now(),
  readByCoach:fromRole==='coach',
  readByAlumno:fromRole==='alumno'
 };
 arr.push(msg);
 all[studentId]=arr.slice(-50);
 saveMsgStore(all);
 if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.sendFeedbackMessage){
  FB.sendFeedbackMessage(studentId,msg).catch(()=>{});
 }
 return true;
}

function vStudentInboxCard(){
 const arr=getThread(me.id),last=arr[arr.length-1],unread=unreadCountForStudent(me.id);
 return `<article class="card-box">
  <div class="card-head">
   <h2 class="card-head-title">Mensajes con tu coach</h2>
   <button type="button" class="card-tag ${unread?'':'neu'}" data-a="openchat" data-i="${me.id}">${unread?unread+' nuevo'+(unread>1?'s':''):'Abrir'}</button>
  </div>
  <div class="card-body">
   <small>${last?esc((last.fromRole==='coach'?'Coach: ':'Tú: ')+last.text.slice(0,85)):'Reporta molestias, dudas de técnica o pide ajustes a tu rutina.'}</small>
  </div>
 </article>`;
}

function vCoachInboxCard(){
 const al=db.users.filter(u=>u.role==='alumno');
 const threads=al.map(u=>{
  const arr=getThread(u.id),last=arr[arr.length-1],unread=unreadCountForCoach(u.id);
  return{u,last,unread,cnt:arr.length};
 }).filter(x=>x.cnt>0).sort((a,b)=>(b.unread-a.unread)||((b.last?b.last.ts:0)-(a.last?a.last.ts:0)));
 if(!threads.length)return '';
 const totalUnread=threads.reduce((n,t)=>n+t.unread,0);
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Buzón de alumnos</h2><span class="card-tag">${totalUnread?totalUnread+' sin leer':threads.length+' hilos'}</span></div>
  <div class="card-body" style="gap:0">${threads.slice(0,5).map(({u,last,unread})=>`<div class="alert-row">
   <div style="min-width:0"><b>${esc(u.name)}</b>${unread?` <span style="color:var(--ac);font-size:12px;font-weight:700">· Nuevo</span>`:''}<br><small>[${esc(last.tag||'General')}] ${esc(last.text.slice(0,58))}</small></div>
   <button type="button" class="ghost sm" data-a="openchat" data-i="${u.id}" style="flex-shrink:0">Responder</button>
  </div>`).join('')}</div>
 </article>`;
}

function openFeedbackChat(studentId){
 const u=db.users.find(x=>x.id===studentId)||{id:studentId,name:'Alumno'};
 const actingAsCoach=me.role==='coach'&&!viewAsAlumno;
 markThreadRead(studentId,actingAsCoach?'coach':'alumno');
 const arr=getThread(studentId);
 const listHtml=arr.length?`<div class="chat-list">${arr.map(m=>{
  const mine=(actingAsCoach&&m.fromRole==='coach')||(!actingAsCoach&&m.fromRole==='alumno');
  const dStr=new Date(m.ts).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  return `<div class="chat-msg ${mine?'mine':''}">
   <div class="row"><small style="color:${mine?'#000':'var(--ac)'};font-weight:700">${esc(m.by)} · ${esc(m.tag||'General')}</small><small style="color:${mine?'rgba(0,0,0,.65)':'var(--mut)'}">${dStr}</small></div>
   <p>${esc(m.text)}</p>
  </div>`;
 }).join('')}</div>`:'<p class="mut" style="margin:4px 0">Aún no hay mensajes. Escribe el primero abajo.</p>';
 modal(actingAsCoach?'Mensajes · '+esc(u.name):'Mensajes con tu coach',`
  ${listHtml}
  ${!actingAsCoach?`<label>Motivo<select id="ch-tag">${MSG_TAGS.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>`:''}
  <label>Mensaje<textarea id="ch-txt" rows="2" maxlength="500" placeholder="${actingAsCoach?'Responde al alumno o indica un ajuste...':'Ej: Sentí molestia en hombro en press inclinado, ¿qué cambio?'}"></textarea></label>
 `,'Enviar mensaje',()=>{
  const txt=v('ch-txt').trim();
  if(!txt)return toast('Escribe un mensaje');
  const tag=actingAsCoach?'Respuesta del coach':(v('ch-tag')||'General');
  pushThreadMsg(studentId,actingAsCoach?'coach':'alumno',me.name,tag,txt);
  render();
  openFeedbackChat(studentId);
  toast('Mensaje enviado');
 });
 render();
}
