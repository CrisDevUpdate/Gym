// pro.js: Mapa muscular semanal, sobrecarga progresiva inteligente, tipos de serie y superseries, sustitución en vivo, onboarding + calculadora de macros, tarjeta compartible PNG, retos mensuales, recuperación y cardio
const PRO_KEY='forja_pro_v1',CHAL_KEY='forja_chal_v1';

function getProStore(){
 try{return JSON.parse(localStorage.getItem(PRO_KEY)||'{}')||{}}catch(e){return{}}
}
function saveProStore(s){
 try{localStorage.setItem(PRO_KEY,JSON.stringify(s))}catch(e){}
}
function getUserPro(uid_){
 const all=getProStore();
 const u=all[uid_]||{};
 return{
  profile:u.profile||null,
  supersets:u.supersets||{},
  setTypes:u.setTypes||{},
  recovery:u.recovery||{},
  cardio:Array.isArray(u.cardio)?u.cardio:[],
  lastSummary:u.lastSummary||null
 };
}
function updateUserPro(uid_,mutator,skipCloud){
 const all=getProStore();
 const u=getUserPro(uid_);
 mutator(u);
 all[uid_]=u;
 saveProStore(all);
 if(!skipCloud&&typeof isCloud==='function'&&isCloud()&&window.FB&&FB.saveUserWellness){
  FB.saveUserWellness(uid_).catch(()=>{});
 }
 return u;
}

// =========================================================================
// 1. MAPA CORPORAL DE VOLUMEN Y RECUPERACIÓN MUSCULAR (HEATMAP SEMANAL)
// =========================================================================
const HEAT_ZONES=[
 {id:'pecho',label:'Pecho'},
 {id:'espalda',label:'Espalda'},
 {id:'piernas',label:'Piernas'},
 {id:'hombros',label:'Hombros'},
 {id:'brazos',label:'Brazos'},
 {id:'abdomen',label:'Abdomen'}
];

function computeWeeklyMuscleVolume(uid_){
 const L=(db.logs&&db.logs[uid_])||{};
 const now=td();
 const stats={};
 HEAT_ZONES.forEach(z=>stats[z.id]={id:z.id,label:z.label,sets:0,lastDays:99,exercises:0});
 const setTypesMap=getUserPro(uid_).setTypes||{};
 Object.entries(L).forEach(([k,entries])=>{
  const area=detectArea(k);
  const bucket=stats[area]||stats.pecho;
  let hadRecent=false;
  (entries||[]).forEach(e=>{
   const age=diff(e.d,now);
   if(age>=0&&age<7){
    hadRecent=true;
    const types=(setTypesMap[k]&&setTypesMap[k][e.d])||[];
    const effSets=(e.sets||[]).filter((_,idx)=>types[idx]!=='W').length;
    bucket.sets+=effSets;
    if(age<bucket.lastDays)bucket.lastDays=age;
   }
  });
  if(hadRecent)bucket.exercises++;
 });
 Object.values(stats).forEach(z=>{
  if(z.sets===0){z.fill='var(--line)';z.status='Pendiente';z.tone='var(--mut)'}
  else if(z.sets<6){z.fill='#f59e0b';z.status='Estímulo ligero';z.tone='var(--warn)'}
  else if(z.sets<=13){z.fill='var(--ac)';z.status='Zona óptima';z.tone='var(--ac)'}
  else{z.fill='#ef4444';z.status='Alta carga';z.tone='var(--bad)'}
  if(z.lastDays===0)z.rec='Hoy · recuperando';
  else if(z.lastDays===1)z.rec='Hace 1 d · en recuperación';
  else if(z.lastDays<7)z.rec='Hace '+z.lastDays+' d · listo';
  else z.rec='Sin estímulo (7d)';
 });
 return stats;
}

function muscleHeatmapSvg(stats){
 const c=id=>(stats[id]&&stats[id].fill)||'var(--line)';
 return `<svg class="hm-svg" viewBox="0 0 320 215" role="img" aria-label="Mapa muscular semanal frente y espalda">
  <text x="80" y="14" fill="var(--mut)" font-size="10" font-weight="700" text-anchor="middle">FRENTE</text>
  <text x="240" y="14" fill="var(--mut)" font-size="10" font-weight="700" text-anchor="middle">ESPALDA</text>
  <!-- FRENTE -->
  <g transform="translate(80,22)">
   <circle cx="0" cy="14" r="11" fill="var(--line)" stroke="var(--mut)" stroke-width="1"/>
   <rect x="-5" y="25" width="10" height="7" rx="3" fill="var(--line)"/>
   <!-- Hombros frente -->
   <g data-a="areas" data-i="hombros" style="cursor:pointer">
    <ellipse cx="-25" cy="40" rx="9" ry="11" fill="${c('hombros')}" stroke="var(--surface)" stroke-width="1.4"/>
    <ellipse cx="25" cy="40" rx="9" ry="11" fill="${c('hombros')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
   <!-- Pecho -->
   <g data-a="areas" data-i="pecho" style="cursor:pointer">
    <path d="M-19 34 Q0 30 19 34 L17 55 Q0 59 -17 55 Z" fill="${c('pecho')}" stroke="var(--surface)" stroke-width="1.4"/>
    <line x1="0" y1="34" x2="0" y2="56" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
   <!-- Abdomen -->
   <g data-a="areas" data-i="abdomen" style="cursor:pointer">
    <rect x="-13" y="57" width="26" height="36" rx="7" fill="${c('abdomen')}" stroke="var(--surface)" stroke-width="1.4"/>
    <line x1="0" y1="59" x2="0" y2="91" stroke="var(--surface)" stroke-width="1.1"/>
    <line x1="-11" y1="68" x2="11" y2="68" stroke="var(--surface)" stroke-width="1.1"/>
    <line x1="-11" y1="79" x2="11" y2="79" stroke="var(--surface)" stroke-width="1.1"/>
   </g>
   <!-- Brazos frente -->
   <g data-a="areas" data-i="brazos" style="cursor:pointer">
    <rect x="-35" y="49" width="12" height="44" rx="6" fill="${c('brazos')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="23" y="49" width="12" height="44" rx="6" fill="${c('brazos')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
   <!-- Cadera -->
   <path d="M-17 94 L17 94 L19 107 L-19 107 Z" fill="var(--line)"/>
   <!-- Piernas frente (Cuádriceps + gemelos) -->
   <g data-a="areas" data-i="piernas" style="cursor:pointer">
    <path d="M-19 106 L-3 106 L-5 150 L-18 150 Z" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <path d="M3 106 L19 106 L18 150 L5 150 Z" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="-17" y="152" width="11" height="32" rx="5" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="6" y="152" width="11" height="32" rx="5" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
  </g>
  <!-- ESPALDA -->
  <g transform="translate(240,22)">
   <circle cx="0" cy="14" r="11" fill="var(--line)" stroke="var(--mut)" stroke-width="1"/>
   <rect x="-5" y="25" width="10" height="7" rx="3" fill="var(--line)"/>
   <!-- Hombros posteriores -->
   <g data-a="areas" data-i="hombros" style="cursor:pointer">
    <ellipse cx="-25" cy="40" rx="9" ry="11" fill="${c('hombros')}" stroke="var(--surface)" stroke-width="1.4"/>
    <ellipse cx="25" cy="40" rx="9" ry="11" fill="${c('hombros')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
   <!-- Espalda (trapecio + dorsales + lumbar) -->
   <g data-a="areas" data-i="espalda" style="cursor:pointer">
    <path d="M-20 33 L0 28 L20 33 L15 88 L-15 88 Z" fill="${c('espalda')}" stroke="var(--surface)" stroke-width="1.4"/>
    <line x1="0" y1="30" x2="0" y2="86" stroke="var(--surface)" stroke-width="1.3"/>
   </g>
   <!-- Brazos espalda (tríceps) -->
   <g data-a="areas" data-i="brazos" style="cursor:pointer">
    <rect x="-35" y="49" width="12" height="44" rx="6" fill="${c('brazos')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="23" y="49" width="12" height="44" rx="6" fill="${c('brazos')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
   <!-- Glúteos + femorales + gemelos -->
   <g data-a="areas" data-i="piernas" style="cursor:pointer">
    <path d="M-19 89 L19 89 L20 111 Q0 116 -20 111 Z" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <line x1="0" y1="90" x2="0" y2="112" stroke="var(--surface)" stroke-width="1.3"/>
    <path d="M-19 112 L-3 112 L-5 150 L-18 150 Z" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <path d="M3 112 L19 112 L18 150 L5 150 Z" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="-17" y="152" width="11" height="32" rx="5" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
    <rect x="6" y="152" width="11" height="32" rx="5" fill="${c('piernas')}" stroke="var(--surface)" stroke-width="1.4"/>
   </g>
  </g>
 </svg>`;
}

function vMuscleHeatmap(uid_,compact){
 const stats=computeWeeklyMuscleVolume(uid_);
 const totalSets=Object.values(stats).reduce((a,z)=>a+z.sets,0);
 const rows=HEAT_ZONES.map(z=>{
  const s=stats[z.id];
  return `<button type="button" class="hm-row" data-a="areas" data-i="${z.id}">
   <span style="display:flex;align-items:center;gap:8px;min-width:0"><i class="hm-swatch" style="background:${s.fill}"></i><span style="text-align:left"><b>${z.label}</b><br><small>${s.rec}</small></span></span>
   <span style="text-align:right"><b class="num">${s.sets} series</b><br><small style="color:${s.tone}">${s.status}</small></span>
  </button>`;
 }).join('');
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Mapa muscular semanal</h2><span class="card-tag">${totalSets} series</span></div>
  <div class="card-body">
   ${compact?'':`<div class="hm-wrap" style="margin-top:0">${muscleHeatmapSvg(stats)}</div>`}
   <div class="hm-legend" style="margin-top:0">
    <span><i style="background:var(--line)"></i>0</span>
    <span><i style="background:#f59e0b"></i>1–5</span>
    <span><i style="background:var(--ac)"></i>6–13 óptimo</span>
    <span><i style="background:#ef4444"></i>14+ alto</span>
   </div>
   <div class="hm-list" style="margin-top:0">${rows}</div>
  </div>
 </article>`;
}

// =========================================================================
// 2. SOBRECARGA PROGRESIVA AUTOMÁTICA, TIPOS DE SERIE Y SUPERSERIES
// =========================================================================
const SET_TYPES=[
 {code:'E',label:'Efectiva',short:'E'},
 {code:'W',label:'Calentamiento',short:'W'},
 {code:'D',label:'Drop-set',short:'D'},
 {code:'F',label:'Al fallo',short:'F'}
];

function getOverloadSuggestion(name,h,u){
 if(!h||!h.length)return null;
 const last=h[h.length-1];
 if(!last||!last.sets||!last.sets.length)return null;
 const maxKg=Math.max(...last.sets.map(s=>s.w));
 const maxDisp=cvt(maxKg,u);
 const avgReps=Math.round(last.sets.reduce((a,s)=>a+s.r,0)/last.sets.length);
 const step=u==='lb'?5:2.5;
 const rpe=+last.rpe||0;
 const t3=h.slice(-3).map(e=>Math.max(...e.sets.map(s=>s.w)));
 if(t3.length===3&&t3[0]===t3[1]&&t3[1]===t3[2]){
  const nextW=+(maxDisp+step).toFixed(1);
  return{
   title:'Rompe el estancamiento',
   detail:`Llevas 3 sesiones en ${maxDisp} ${u}. Hoy intenta ${nextW} ${u} × ${Math.max(5,avgReps-1)} reps.`,
   targetW:nextW,
   targetR:Math.max(5,avgReps-1)
  };
 }
 if((rpe>0&&rpe<=7)||(rpe===0&&avgReps>=10)){
  const nextW=+(maxDisp+step).toFixed(1);
  return{
   title:'Listo para subir peso',
   detail:`Última sesión ${maxDisp} ${u} × ${avgReps}${rpe?' (RPE '+rpe+')':''}. Objetivo hoy: ${nextW} ${u} × ${avgReps}.`,
   targetW:nextW,
   targetR:avgReps
  };
 }
 if(rpe===8||(rpe===0&&avgReps<10)){
  return{
   title:'Progresa en repeticiones',
   detail:`Mantén ${maxDisp} ${u} y busca ${avgReps+1} reps con técnica limpia.`,
   targetW:maxDisp,
   targetR:avgReps+1
  };
 }
 return{
  title:'Consolida carga y técnica',
  detail:`Última sesión fue exigente (RPE ${rpe}). Repite ${maxDisp} ${u} × ${avgReps} buscando mejor control.`,
  targetW:maxDisp,
  targetR:avgReps
 };
}

function getSetTypesFor(uid_,key,dateStr){
 const map=getUserPro(uid_).setTypes;
 return(map[key]&&map[key][dateStr])||[];
}
function saveSetTypesFor(uid_,key,dateStr,typesArr){
 updateUserPro(uid_,u=>{
  u.setTypes[key]=u.setTypes[key]||{};
  u.setTypes[key][dateStr]=typesArr.slice();
 });
}
function getSupersetGroup(uid_,exId){
 if(!uid_||!exId)return '';
 return getUserPro(uid_).supersets[exId]||'';
}
function setSupersetGroup(uid_,exId,grp){
 if(!uid_||!exId)return;
 updateUserPro(uid_,u=>{
  if(grp)u.supersets[exId]=grp;
  else delete u.supersets[exId];
 });
}

// =========================================================================
// 3. SUSTITUCIÓN INTELIGENTE EN VIVO ("¿MÁQUINA OCUPADA?")
// =========================================================================
function getExerciseAlternatives(name){
 const curNorm=norm(name);
 const area=detectArea(name);
 const sameArea=BASE_EXERCISES.filter(n=>norm(n)!==curNorm&&detectArea(n)===area);
 return sameArea.slice(0,5);
}

function swapExerciseModal(currentName){
 const alts=getExerciseAlternatives(currentName);
 const areaLbl=(AREA_MAP[detectArea(currentName)]||FOCUS_AREAS[0]).label;
 modal('¿Máquina ocupada?',`
  <small>Alternativas equivalentes para <b>${esc(areaLbl)}</b>. El cambio aplica solo para esta sesión sin modificar tu rutina fija.</small>
  ${alts.map(n=>{
   const g=getExerciseGuide(n);
   return `<div class="card ex">
    ${guideThumbHtml(n,false)}
    <div class="grow"><b>${esc(n)}</b><small>${esc(g.muscles)}</small></div>
    <button type="button" class="ghost sm" data-a="doswap" data-i="${esc(n)}">Usar hoy</button>
   </div>`;
  }).join('')||'<p class="mut">No hay alternativas sugeridas.</p>'}
 `);
}

function applyLiveSwap(newName){
 if(!newName)return;
 const wasGuided=Boolean(lg&&lg.guided&&wkSess);
 const sets=lg?lg.rows.length:3;
 const rest=lg?lg.rest:60;
 if(wasGuided&&wkSess&&wkSess.exercises[wkSess.idx]){
  wkSess.exercises[wkSess.idx].n=newName;
  if(typeof saveWkSess==='function')saveWkSess();
 }
 openLog(newName,sets,rest,false,wasGuided);
 toast('Cambiado por '+newName+' solo para hoy');
}

// =========================================================================
// 4. ONBOARDING INTELIGENTE + CALCULADORA AUTOMÁTICA DE MACROS
// =========================================================================
function calcAutoMacros({goal,sex,age,kg,cm,days}){
 const w=Math.max(35,Math.min(250,+kg||75));
 const h=Math.max(130,Math.min(230,+cm||172));
 const a=Math.max(14,Math.min(85,+age||28));
 const d=Math.max(2,Math.min(6,+days||4));
 const bmr=10*w+6.25*h-5*a+(sex==='F'?-161:5);
 const act=d<=3?1.45:d===4?1.55:1.65;
 let tdee=bmr*act;
 let protPerKg=1.9;
 if(goal==='cut'){tdee-=420;protPerKg=2.1}
 else if(goal==='bulk'){tdee+=280;protPerKg=1.9}
 else if(goal==='strength'){tdee+=150;protPerKg=2.0}
 else{tdee-=120;protPerKg=2.0}
 const kcal=Math.max(1350,Math.round(tdee/50)*50);
 const prot=Math.max(70,Math.round((w*protPerKg)/5)*5);
 const waterMl=Math.max(1800,Math.min(4800,Math.round((w*35+400)/100)*100));
 let planId='pre_hyper';
 if(goal==='cut')planId='pre_fatloss';
 else if(goal==='strength'||d>=5)planId='pre_ppl';
 else if(d<=3)planId='pre_beginner';
 return{kcal,prot,waterMl,planId};
}

function vOnboardingPrompt(){
 const pro=getUserPro(me.id);
 if(pro.profile)return '';
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Plan personalizado</h2><button type="button" class="card-tag" data-a="onboard">Empezar</button></div>
  <div class="card-body"><small>En 30 segundos calculamos tus calorías, proteína, agua y rutina ideal según tu objetivo.</small></div>
 </article>`;
}

function onboardingModal(){
 const prev=getUserPro(me.id).profile||{goal:'bulk',sex:'M',age:28,kg:75,cm:174,level:'inter',days:4};
 const lastBody=(db.body[me.id]||[]).slice(-1)[0];
 const defKg=prev.kg||(lastBody&&lastBody.kg)||75;
 modal('Tu plan personalizado',`
  <small>Calculamos tus metas diarias (fórmula Mifflin-St Jeor) y te recomendamos la rutina semanal ideal.</small>
  <label>Objetivo principal<select id="ob-goal">
   <option value="bulk" ${prev.goal==='bulk'?'selected':''}>Ganar masa muscular</option>
   <option value="cut" ${prev.goal==='cut'?'selected':''}>Bajar grasa y tonificar</option>
   <option value="recomp" ${prev.goal==='recomp'?'selected':''}>Recomposición corporal</option>
   <option value="strength" ${prev.goal==='strength'?'selected':''}>Fuerza máxima</option>
  </select></label>
  <div class="set" style="grid-template-columns:1fr 1fr">
   <label>Sexo biológico<select id="ob-sex"><option value="M" ${prev.sex!=='F'?'selected':''}>Hombre</option><option value="F" ${prev.sex==='F'?'selected':''}>Mujer</option></select></label>
   <label>Días por semana<select id="ob-days">${[3,4,5].map(n=>`<option value="${n}" ${+prev.days===n?'selected':''}>${n} días / sem.</option>`).join('')}</select></label>
  </div>
  <div class="set" style="grid-template-columns:1fr 1fr 1fr">
   <label>Edad<input id="ob-age" type="number" min="14" max="85" value="${prev.age||28}"></label>
   <label>Peso (kg)<input id="ob-kg" type="number" step="any" min="35" max="250" value="${defKg}"></label>
   <label>Altura (cm)<input id="ob-cm" type="number" min="130" max="230" value="${prev.cm||174}"></label>
  </div>
  <div id="ob-prev" class="card" style="background:var(--surface);padding:10px"></div>
  <label style="flex-direction:row;align-items:center;gap:8px"><input id="ob-load" type="checkbox" checked style="width:auto"> Cargar también la rutina recomendada en Mi rutina</label>
 `,'Aplicar plan y macros',()=>{
  const profile={
   goal:v('ob-goal')||'bulk',
   sex:v('ob-sex')||'M',
   age:parseInt(v('ob-age'))||28,
   kg:parseFloat(v('ob-kg'))||75,
   cm:parseInt(v('ob-cm'))||174,
   days:parseInt(v('ob-days'))||4
  };
  const res=calcAutoMacros(profile);
  updateUserPro(me.id,u=>{u.profile=profile});
  saveNutGoals(me.id,{kcal:res.kcal,prot:res.prot,waterMl:res.waterMl});
  setWeeklyGoal(me.id,profile.days);
  const loadRut=$('#ob-load')&&$('#ob-load').checked;
  if(loadRut){
   const plan=PRESET_PLANS.find(p=>p.id===res.planId)||PRESET_PLANS[0];
   const c=buildRoutineFromPreset(plan);
   db.routines[me.id]=c;day=0;
   if(isCloud())FB.saveRoutine(me.id,c).catch(()=>{});else saveLocal();
  }
  closeM();render();
  toast(`Metas listas: ${res.kcal} kcal · ${res.prot}g P · ${(res.waterMl/1000).toFixed(1)}L agua`);
 });
 const updatePreview=()=>{
  const box=$('#ob-prev');if(!box)return;
  const res=calcAutoMacros({goal:v('ob-goal'),sex:v('ob-sex'),age:v('ob-age'),kg:v('ob-kg'),cm:v('ob-cm'),days:v('ob-days')});
  const plan=PRESET_PLANS.find(p=>p.id===res.planId)||PRESET_PLANS[0];
  box.innerHTML=`<small style="color:var(--ac);font-weight:700">Resultado estimado</small>
   <div class="row" style="margin-top:6px"><small>Calorías</small><b class="num">${res.kcal} kcal/día</b></div>
   <div class="row"><small>Proteína</small><b class="num">${res.prot} g/día</b></div>
   <div class="row"><small>Agua</small><b class="num">${(res.waterMl/1000).toFixed(1)} L/día</b></div>
   <div class="row" style="margin-top:4px;padding-top:4px;border-top:1px solid var(--line)"><small>Plan sugerido</small><small style="color:var(--tx);font-weight:600">${esc(plan.name)}</small></div>`;
 };
 updatePreview();
 ['ob-goal','ob-sex','ob-days','ob-age','ob-kg','ob-cm'].forEach(id=>{
  const el=$('#'+id);if(el)el.addEventListener('input',updatePreview);if(el)el.addEventListener('change',updatePreview);
 });
}

// =========================================================================
// 5. TARJETA COMPARTIBLE DE ENTRENAMIENTO (PNG CANVAS) + RETOS DEL GIMNASIO
// =========================================================================
function saveLastWorkoutSummary(uid_,summary){
 updateUserPro(uid_,u=>{u.lastSummary=summary});
}

function renderWorkoutCardCanvas(canvas,summary){
 const ctx=canvas.getContext('2d');
 const W=1080,H=1350;
 canvas.width=W;canvas.height=H;
 const brand=getBrand();
 const ac=brand.accent||'#ff6a1a';

 // Matte dark editorial canvas
 ctx.fillStyle='#0a0a0a';
 ctx.fillRect(0,0,W,H);

 // Subtle top radial glow
 const grad=ctx.createRadialGradient(W*0.5,140,40,W*0.5,140,620);
 grad.addColorStop(0,ac+'33');
 grad.addColorStop(1,'rgba(10,10,10,0)');
 ctx.fillStyle=grad;
 ctx.fillRect(0,0,W,650);

 // Top accent line
 ctx.fillStyle=ac;
 ctx.fillRect(72,72,96,10);

 // Brand & date
 ctx.fillStyle='#f5f3ef';
 ctx.font='800 44px "Barlow Condensed","Arial Narrow",sans-serif';
 ctx.fillText(brand.name.toUpperCase(),72,140);
 ctx.fillStyle='#8d8a84';
 ctx.font='600 30px "Barlow","Segoe UI",sans-serif';
 ctx.textAlign='right';
 ctx.fillText(fmt(summary.date||td()),W-72,138);
 ctx.textAlign='left';

 // Headline
 ctx.fillStyle='#f5f3ef';
 ctx.font='800 84px "Barlow Condensed","Arial Narrow",sans-serif';
 ctx.fillText('ENTRENAMIENTO',72,270);
 ctx.fillStyle=ac;
 ctx.fillText('COMPLETADO',72,350);

 ctx.fillStyle='#8d8a84';
 ctx.font='600 34px "Barlow","Segoe UI",sans-serif';
 ctx.fillText((summary.userName||me.name)+'  ·  '+(summary.label||'Sesión de fuerza'),72,412);

 // Hero volume block
 ctx.fillStyle='#161616';
 roundRect(ctx,72,468,W-144,230,28);
 ctx.fill();
 ctx.strokeStyle='#2b2b2b';
 ctx.lineWidth=2;
 ctx.stroke();

 ctx.fillStyle='#8d8a84';
 ctx.font='600 28px "Barlow","Segoe UI",sans-serif';
 ctx.fillText('VOLUMEN TOTAL MOVIDO',116,530);
 ctx.fillStyle=ac;
 ctx.font='800 108px "Barlow Condensed","Arial Narrow",sans-serif';
 ctx.fillText(summary.volText||'0 kg',116,648);

 // 3-column metrics row
 const cols=[
  {lbl:'DURACIÓN',val:(summary.mins||1)+' min'},
  {lbl:'EJERCICIOS',val:String(summary.doneCount||0)},
  {lbl:'SERIES',val:String(summary.totalSets||0)}
 ];
 const cw=(W-144-48)/3;
 cols.forEach((col,idx)=>{
  const x=72+idx*(cw+24),y=732;
  ctx.fillStyle='#161616';
  roundRect(ctx,x,y,cw,184,24);
  ctx.fill();
  ctx.strokeStyle='#2b2b2b';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#8d8a84';
  ctx.font='600 24px "Barlow","Segoe UI",sans-serif';
  ctx.fillText(col.lbl,x+30,y+58);
  ctx.fillStyle='#f5f3ef';
  ctx.font='800 68px "Barlow Condensed","Arial Narrow",sans-serif';
  ctx.fillText(col.val,x+30,y+142);
 });

 // Muscles & PRs
 let curY=968;
 if(summary.areas&&summary.areas.length){
  ctx.fillStyle='#8d8a84';
  ctx.font='600 26px "Barlow","Segoe UI",sans-serif';
  ctx.fillText('MÚSCULOS TRABAJADOS',72,curY);
  curY+=48;
  ctx.fillStyle='#f5f3ef';
  ctx.font='700 38px "Barlow","Segoe UI",sans-serif';
  ctx.fillText(summary.areas.join('  ·  '),72,curY);
  curY+=72;
 }
 if(summary.newPRs&&summary.newPRs.length){
  ctx.fillStyle='#2ee66b';
  ctx.font='700 28px "Barlow","Segoe UI",sans-serif';
  ctx.fillText('NUEVOS RÉCORDS PERSONALES',72,curY);
  curY+=46;
  summary.newPRs.slice(0,3).forEach(pr=>{
   ctx.fillStyle='#f5f3ef';
   ctx.font='600 34px "Barlow","Segoe UI",sans-serif';
   ctx.fillText(pr.name+' — '+pr.disp,72,curY);
   curY+=46;
  });
 }

 // Footer
 ctx.strokeStyle='#2b2b2b';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(72,H-130);ctx.lineTo(W-72,H-130);ctx.stroke();
 ctx.fillStyle='#8d8a84';
 ctx.font='600 26px "Barlow","Segoe UI",sans-serif';
 ctx.fillText('Registrado en '+brand.name,72,H-72);
 ctx.fillStyle=ac;
 ctx.textAlign='right';
 ctx.font='800 28px "Barlow Condensed","Arial Narrow",sans-serif';
 ctx.fillText('CONSTANCIA · PROGRESO',W-72,H-72);
 ctx.textAlign='left';
}

function roundRect(ctx,x,y,w,h,r){
 ctx.beginPath();
 ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
 ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
 ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}

function getShareableSummary(uid_){
 const saved=getUserPro(uid_).lastSummary;
 if(saved)return saved;
 const L=(db.logs&&db.logs[uid_])||{},u=(me&&me.unit)||'kg';
 let latestDate='';
 Object.values(L).forEach(arr=>(arr||[]).forEach(e=>{if(e.d&&e.d>latestDate)latestDate=e.d}));
 if(!latestDate)return null;
 let totalVol=0,totalSets=0,doneCount=0;
 const areas=new Set();
 Object.entries(L).forEach(([k,arr])=>{
  const e=(arr||[]).find(x=>x.d===latestDate);
  if(e){
   doneCount++;
   totalSets+=(e.sets||[]).length;
   totalVol+=sessionVol(e);
   areas.add((AREA_MAP[detectArea(k)]||FOCUS_AREAS[0]).label);
  }
 });
 if(!doneCount)return null;
 return{
  date:latestDate,
  userName:(me&&me.name)||'Atleta',
  label:'Sesión registrada',
  volText:Math.round(cvt(totalVol,u)).toLocaleString('es')+' '+u,
  mins:Math.max(15,totalSets*3),
  doneCount,
  totalSets,
  areas:[...areas],
  newPRs:[]
 };
}

function shareWorkoutCardModal(summaryObj){
 const summary=summaryObj||getShareableSummary(me.id);
 if(!summary)return toast('Registra al menos un ejercicio primero para generar tu tarjeta');
 modal('Tarjeta de entrenamiento',`
  <canvas id="share-cv" class="share-cv"></canvas>
  <div class="row">
   <button type="button" class="btn" style="flex:1" id="sh-dl">Descargar PNG</button>
   <button type="button" class="ghost" style="flex:1" id="sh-native">Compartir</button>
  </div>
 `);
 const cv=$('#share-cv');
 if(cv)renderWorkoutCardCanvas(cv,summary);
 const dlBtn=$('#sh-dl');
 if(dlBtn&&cv)dlBtn.addEventListener('click',()=>{
  const a=document.createElement('a');
  a.href=cv.toDataURL('image/png');
  a.download='entreno-'+(summary.date||td())+'.png';
  a.click();
  toast('Imagen descargada');
 });
 const shBtn=$('#sh-native');
 if(shBtn&&cv)shBtn.addEventListener('click',async()=>{
  try{
   if(navigator.share&&cv.toBlob){
    cv.toBlob(async blob=>{
     if(!blob)return;
     const file=new File([blob],'forja-entreno.png',{type:'image/png'});
     if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({title:'Mi entrenamiento en '+getBrand().name,files:[file]});
     }else{
      const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='forja-entreno.png';a.click();toast('Imagen lista para compartir');
     }
    },'image/png');
   }else{
    const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='forja-entreno.png';a.click();toast('Imagen descargada para compartir');
   }
  }catch(e){}
 });
}

// Retos mensuales del gimnasio
function getChallenges(){
 try{
  const raw=JSON.parse(localStorage.getItem(CHAL_KEY)||'null');
  if(Array.isArray(raw))return raw;
 }catch(e){}
 const mo=td().slice(0,7);
 const seed=[
  {id:'ch_constancia',month:mo,title:'Reto Constancia del Mes',desc:'Acumula 12 días de asistencia este mes.',type:'checkins',target:12,members:['demo_alumno','demo_sofia']},
  {id:'ch_toneladas',month:mo,title:'Club 10 Toneladas',desc:'Mueve 10,000 kg de volumen total registrado en el mes.',type:'volume',target:10000,members:['demo_alumno']}
 ];
 saveChallenges(seed);
 return seed;
}
function saveChallenges(list){
 try{localStorage.setItem(CHAL_KEY,JSON.stringify(list))}catch(e){}
}
function monthVolumeKg(uid_){
 const mo=td().slice(0,7),L=(db.logs&&db.logs[uid_])||{};
 let sum=0;
 Object.values(L).forEach(arr=>(arr||[]).forEach(e=>{if(e.d&&e.d.startsWith(mo))sum+=sessionVol(e)}));
 return Math.round(sum);
}
function challengeProgressFor(ch,uid_){
 const val=ch.type==='volume'?monthVolumeKg(uid_):monthCk(uid_);
 const pct=Math.min(100,Math.round((val/Math.max(1,ch.target))*100));
 const unit=ch.type==='volume'?'kg':'días';
 return{val,pct,unit,done:val>=ch.target};
}
function toggleJoinChallenge(chId){
 const list=getChallenges();
 const ch=list.find(c=>c.id===chId);if(!ch)return;
 ch.members=ch.members||[];
 const idx=ch.members.indexOf(me.id);
 const wasJoined=idx>=0;
 if(wasJoined){
  ch.members.splice(idx,1);
  if(typeof ch.membersCount==='number')ch.membersCount=Math.max(0,ch.membersCount-1);
  toast('Saliste del reto');
 }else{
  ch.members.push(me.id);
  if(typeof ch.membersCount==='number')ch.membersCount++;
  toast('¡Te uniste al reto!');
 }
 saveChallenges(list);
 if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.toggleJoinChallengeCloud){
  FB.toggleJoinChallengeCloud(ch.id,wasJoined).catch(()=>{});
 }
}
function vChallengesCard(isCoachView){
 const list=getChallenges();
 if(!list.length&&!isCoachView)return '';
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Retos del gimnasio</h2>${isCoachView?'<button type="button" class="card-tag" data-a="chnew">+ Nuevo reto</button>':`<span class="card-tag">${list.length} activos</span>`}</div>
  <div class="card-body" style="gap:0">
   ${list.map(ch=>{
    const joined=(ch.members||[]).includes(me.id);
    const cnt=typeof ch.membersCount==='number'?Math.max(ch.membersCount,(ch.members||[]).length):(ch.members||[]).length;
    const prog=challengeProgressFor(ch,me.id);
    return `<div class="chal-item">
     <div class="row">
      <div style="min-width:0"><b>${esc(ch.title)}</b><br><small>${esc(ch.desc)} · ${cnt} participantes</small></div>
      ${isCoachView
       ?`<button type="button" class="x" data-a="chdel" data-i="${ch.id}" aria-label="Eliminar reto">✕</button>`
       :`<button type="button" class="ghost sm" data-a="chjoin" data-i="${ch.id}">${joined?(prog.done?'Completado ✓':'Participando'):'Unirme'}</button>`}
     </div>
     ${!isCoachView&&joined?`<div style="margin-top:6px"><div class="row"><small class="num">${prog.val.toLocaleString('es')} / ${ch.target.toLocaleString('es')} ${prog.unit}</small><small class="num" style="color:${prog.done?'var(--ok)':'var(--ac)'};font-weight:700">${prog.pct}%</small></div><div class="bar"><i style="width:${prog.pct}%;background:${prog.done?'var(--ok)':'var(--ac)'}"></i></div></div>`:''}
    </div>`;
   }).join('')||'<small>Crea un reto mensual para motivar a tus alumnos.</small>'}
  </div>
 </article>`;
}
function newChallengeModal(){
 modal('Nuevo reto mensual',`
  <label>Título del reto<input id="ch-t" maxlength="70" placeholder="Ej: 15 días de entrenamiento en el mes"></label>
  <label>Descripción breve<input id="ch-d" maxlength="140" placeholder="Ej: Completa 15 check-ins antes de fin de mes"></label>
  <div class="set" style="grid-template-columns:1fr 1fr">
   <label>Métrica<select id="ch-ty"><option value="checkins">Asistencias (días)</option><option value="volume">Volumen (kg)</option></select></label>
   <label>Meta numérica<input id="ch-tg" type="number" min="1" max="500000" value="12"></label>
  </div>
 `,'Publicar reto',()=>{
  const title=v('ch-t').trim().slice(0,70);if(!title)return toast('Escribe un título');
  const desc=v('ch-d').trim().slice(0,140)||'Cumple la meta antes de terminar el mes.';
  const type=v('ch-ty')==='volume'?'volume':'checkins';
  const target=Math.max(1,Math.min(500000,parseInt(v('ch-tg'))||12));
  const list=getChallenges();
  const ch={id:'ch_'+Date.now().toString(36)+'_'+uid(),month:td().slice(0,7),title,desc,type,target,members:[],membersCount:0};
  list.unshift(ch);
  saveChallenges(list);closeM();render();toast('Reto mensual publicado');
  if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.createChallenge){
   FB.createChallenge(ch).catch(()=>{});
  }
 });
}

// =========================================================================
// 6. CHECK-IN DE RECUPERACIÓN (SUEÑO / ENERGÍA / DOMS) + CARDIO
// =========================================================================
const CARDIO_TYPES=[
 {id:'run',name:'Correr / Cinta',met:9.0},
 {id:'walk',name:'Caminata inclinada',met:5.5},
 {id:'bike',name:'Bicicleta fija',met:7.5},
 {id:'ellip',name:'Elíptica',met:6.5},
 {id:'row',name:'Remo ergómetro',met:8.5},
 {id:'jump',name:'Cuerda / HIIT',met:10.5}
];

function calcReadiness(rec){
 if(!rec)return null;
 const slScore=Math.min(5,Math.max(1,(+rec.sleep||7)/1.6));
 const enScore=Math.min(5,Math.max(1,+rec.energy||3));
 const domsInv=6-Math.min(5,Math.max(1,+rec.soreness||2));
 const avg=(slScore+enScore+domsInv)/3;
 if(avg>=3.8)return{label:'Óptima para exigirte',color:'var(--ok)',score:Math.round(avg*20)};
 if(avg>=2.7)return{label:'Moderada · ritmo normal',color:'var(--warn)',score:Math.round(avg*20)};
 return{label:'Baja · prioriza técnica o descarga',color:'var(--bad)',score:Math.round(avg*20)};
}

function vRecoveryAndCardio(){
 const pro=getUserPro(me.id);
 const rec=pro.recovery[td()];
 const rd=calcReadiness(rec);
 const weekCardio=(pro.cardio||[]).filter(c=>diff(c.d,td())<7);
 const wkMin=weekCardio.reduce((a,c)=>a+(+c.mins||0),0);
 const wkKcal=weekCardio.reduce((a,c)=>a+(+c.kcal||0),0);
 const recHtml=rec
  ?`<div class="kpi-grid" style="margin-top:8px">
     <div class="kpi-cell"><small>Sueño</small><b class="num">${rec.sleep} h</b></div>
     <div class="kpi-cell"><small>Energía / Fatiga</small><b class="num">${rec.energy}/5 · DOMS ${rec.soreness}/5</b></div>
    </div>
    <small style="display:block;margin-top:6px;color:${rd.color};font-weight:700">Disponibilidad: ${rd.label}</small>`
  :`<small style="display:block;margin-top:6px">Registra en 5 segundos cómo dormiste y tu energía para ajustar la intensidad de hoy.</small>`;
 const cardioList=weekCardio.length
  ?`<div class="meal-list">${weekCardio.slice(0,4).map(c=>`<div class="alert-row"><div style="min-width:0"><b style="font-size:14px">${esc(c.type)}</b><br><small class="num">${fmtShort(c.d)} · ${c.mins} min${c.km?' · '+c.km+' km':''} · ${c.kcal} kcal</small></div><button type="button" class="x" data-a="delcardio" data-i="${esc(c.id)}" aria-label="Eliminar cardio">✕</button></div>`).join('')}</div>`
  :`<small style="display:block;margin-top:6px">Sin sesiones de cardio esta semana.</small>`;

 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Recuperación y cardio</h2><button type="button" class="card-tag neu" data-a="recmodal">${rec?'Actualizar':'Check-in'}</button></div>
  <div class="card-body">
   ${recHtml}
   <div style="padding-top:10px;border-top:1px solid var(--line)">
    <div class="row"><div><b>Cardio semanal</b><br><small class="num">${wkMin} min · ${wkKcal.toLocaleString('es')} kcal estimadas</small></div><button type="button" class="ghost sm" data-a="cardiomodal">+ Cardio</button></div>
    ${cardioList}
   </div>
  </div>
 </article>`;
}

function recoveryModal(){
 const cur=getUserPro(me.id).recovery[td()]||{sleep:7.5,energy:4,soreness:2};
 modal('Recuperación de hoy',`
  <label>Horas de sueño anoche<input id="rc-sl" type="number" step="0.5" min="1" max="16" value="${cur.sleep}"></label>
  <label>Nivel de energía (1 agotado · 5 al máximo)<select id="rc-en">${[1,2,3,4,5].map(n=>`<option value="${n}" ${+cur.energy===n?'selected':''}>${n} / 5</option>`).join('')}</select></label>
  <label>Dolor muscular / DOMS (1 nada · 5 muy adolorido)<select id="rc-so">${[1,2,3,4,5].map(n=>`<option value="${n}" ${+cur.soreness===n?'selected':''}>${n} / 5</option>`).join('')}</select></label>
 `,'Guardar check-in',()=>{
  const rec={
   sleep:Math.max(1,Math.min(16,parseFloat(v('rc-sl'))||7)),
   energy:Math.max(1,Math.min(5,parseInt(v('rc-en'))||3)),
   soreness:Math.max(1,Math.min(5,parseInt(v('rc-so'))||2))
  };
  updateUserPro(me.id,u=>{u.recovery[td()]=rec});
  closeM();render();toast('Check-in de recuperación guardado');
 });
}

function cardioModal(){
 const lastBody=(db.body[me.id]||[]).slice(-1)[0];
 const weightKg=(lastBody&&lastBody.kg)||75;
 modal('Registrar cardio',`
  <label>Actividad<select id="cd-ty">${CARDIO_TYPES.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
  <div class="set" style="grid-template-columns:1fr 1fr">
   <label>Duración (min)<input id="cd-m" type="number" min="1" max="360" value="25"></label>
   <label>Distancia km (opc.)<input id="cd-km" type="number" step="0.1" min="0" max="200" placeholder="Ej: 3.5"></label>
  </div>
  <small id="cd-est" class="num"></small>
 `,'Guardar cardio',()=>{
  const tObj=CARDIO_TYPES.find(c=>c.id===v('cd-ty'))||CARDIO_TYPES[0];
  const mins=Math.max(1,Math.min(360,parseInt(v('cd-m'))||20));
  const km=Math.max(0,parseFloat(v('cd-km'))||0);
  const kcal=Math.round(tObj.met*weightKg*(mins/60));
  updateUserPro(me.id,u=>{
   u.cardio.unshift({id:'cd_'+uid(),d:td(),type:tObj.name,mins,km:km?+km.toFixed(1):0,kcal});
   u.cardio=u.cardio.slice(0,40);
  });
  closeM();render();toast(`Cardio guardado · ${kcal} kcal estimadas`);
 });
 const upd=()=>{
  const el=$('#cd-est');if(!el)return;
  const tObj=CARDIO_TYPES.find(c=>c.id===v('cd-ty'))||CARDIO_TYPES[0];
  const mins=Math.max(1,parseInt(v('cd-m'))||0);
  const kcal=Math.round(tObj.met*weightKg*(mins/60));
  el.textContent=`Gasto estimado (~${weightKg} kg): ${kcal} kcal`;
 };
 upd();
 ['cd-ty','cd-m'].forEach(id=>{const el=$('#'+id);if(el){el.addEventListener('change',upd);el.addEventListener('input',upd)}});
}

function coachRecoverySummary(studentId){
 const pro=getUserPro(studentId);
 const dates=Object.keys(pro.recovery||{}).sort();
 const lastD=dates[dates.length-1];
 const rec=lastD?pro.recovery[lastD]:null;
 if(!rec)return '';
 const rd=calcReadiness(rec);
 return `<div class="card" style="padding:10px"><small>Última recuperación (${fmtShort(lastD)}): <b>${rec.sleep}h sueño · Energía ${rec.energy}/5 · DOMS ${rec.soreness}/5</b></small><br><small style="color:${rd.color};font-weight:700">${rd.label}</small></div>`;
}
