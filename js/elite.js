// elite.js: Calculadora visual de discos y calentamiento, historial de sesiones por fecha, estándares de fuerza, alertas de lesiones y semana de descarga del coach, tema Claro/Oscuro y respaldo JSON
const THEME_KEY='forja_theme_v1',CLINIC_KEY='forja_clinic_v1';
const BACKUP_KEYS=['forja_db_v1','forja_brand_v1','forja_body_ext_v1','forja_well_v1','forja_msg_v1','forja_pro_v1','forja_chal_v1','forja_goal_v1','forja_clinic_v1','forja_theme_v1'];

// =========================================================================
// 1. TEMA CLARO / OSCURO (SIN HACKS !important)
// =========================================================================
function getTheme(){
 try{return localStorage.getItem(THEME_KEY)==='light'?'light':'dark'}catch(e){return'dark'}
}
function applyTheme(mode){
 const t=mode==='light'?'light':'dark';
 document.documentElement.classList.toggle('light',t==='light');
 document.documentElement.style.colorScheme=t;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',t==='light'?'#F3F4F6':'#0B0C0E');
 try{localStorage.setItem(THEME_KEY,t)}catch(e){}
}
function toggleTheme(){
 const next=getTheme()==='light'?'dark':'light';
 applyTheme(next);
 render();
 toast(next==='light'?'Tema claro activado':'Tema oscuro activado');
}
applyTheme(getTheme());

// =========================================================================
// 2. CALCULADORA VISUAL DE DISCOS EN BARRA Y SERIES DE APROXIMACIÓN
// =========================================================================
const PLATE_STYLES_KG=[
 {w:25,h:84,bg:'#dc2626',tx:'#fff'},
 {w:20,h:80,bg:'#2563eb',tx:'#fff'},
 {w:15,h:70,bg:'#eab308',tx:'#000'},
 {w:10,h:60,bg:'#16a34a',tx:'#fff'},
 {w:5,h:48,bg:'#e5e7eb',tx:'#000'},
 {w:2.5,h:38,bg:'#52525b',tx:'#fff'},
 {w:1.25,h:30,bg:'#a1a1aa',tx:'#000'}
];
const PLATE_STYLES_LB=[
 {w:45,h:84,bg:'#2563eb',tx:'#fff'},
 {w:35,h:74,bg:'#eab308',tx:'#000'},
 {w:25,h:64,bg:'#16a34a',tx:'#fff'},
 {w:10,h:50,bg:'#e5e7eb',tx:'#000'},
 {w:5,h:40,bg:'#52525b',tx:'#fff'},
 {w:2.5,h:32,bg:'#a1a1aa',tx:'#000'}
];

function calcPlatesPerSide(totalW,barW,u){
 const styles=u==='lb'?PLATE_STYLES_LB:PLATE_STYLES_KG;
 let rem=(totalW-barW)/2;
 if(rem<=0)return{plates:[],rem:0,actual:barW};
 const out=[];
 styles.forEach(p=>{
  while(rem+1e-6>=p.w&&out.length<8){
   out.push(p);
   rem-=p.w;
  }
 });
 const loaded=barW+out.reduce((a,p)=>a+p.w*2,0);
 return{plates:out,rem:+Math.max(0,rem).toFixed(2),actual:+loaded.toFixed(1)};
}

function barbellVisualSvg(totalW,barW,u){
 const res=calcPlatesPerSide(totalW,barW,u);
 const plates=res.plates;
 let rightSvg='',leftSvg='',offset=0;
 plates.forEach(p=>{
  const pw=p.w>=15?15:p.w>=5?12:10;
  const rx=214+offset,lx=106-offset-pw,py=60-p.h/2;
  rightSvg+=`<rect x="${rx}" y="${py}" width="${pw}" height="${p.h}" rx="3" fill="${p.bg}" stroke="#0a0a0a" stroke-width="1.2"/>`;
  leftSvg+=`<rect x="${lx}" y="${py}" width="${pw}" height="${p.h}" rx="3" fill="${p.bg}" stroke="#0a0a0a" stroke-width="1.2"/>`;
  offset+=pw+2;
 });
 const summary=plates.length
  ?'Por lado: '+plates.map(p=>p.w).join(' + ')+' '+u
  :'Solo barra ('+barW+' '+u+')';
 return `<div class="plate-stage">
  <svg viewBox="0 0 320 120" class="plate-svg" role="img" aria-label="Discos por lado en barra olímpica">
   <rect x="18" y="56" width="284" height="8" rx="4" fill="#9ca3af"/>
   <rect x="108" y="50" width="6" height="20" rx="2" fill="#6b7280"/>
   <rect x="206" y="50" width="6" height="20" rx="2" fill="#6b7280"/>
   ${leftSvg}${rightSvg}
  </svg>
  <div class="row" style="margin-top:6px"><small>${esc(summary)}</small><b class="num" style="color:var(--ac)">${res.actual} ${u}</b></div>
  ${res.rem>0.01?`<small>Faltan ${res.rem} ${u} por lado para exactitud total.</small>`:''}
 </div>`;
}

function buildWarmupRamp(targetW,barW,u){
 const step=u==='lb'?5:2.5;
 const roundStep=x=>Math.max(barW,Math.round(x/step)*step);
 if(targetW<=barW*1.15)return[{w:barW,r:10,pct:100,lbl:'Barra vacía'}];
 const raw=[
  {w:barW,r:10,pct:0,lbl:'Barra vacía'},
  {w:roundStep(targetW*0.5),r:6,pct:50,lbl:'50%'},
  {w:roundStep(targetW*0.7),r:4,pct:70,lbl:'70%'},
  {w:roundStep(targetW*0.85),r:2,pct:85,lbl:'85%'}
 ];
 const out=[];
 raw.forEach(s=>{
  if(!out.length||s.w>out[out.length-1].w)out.push(s);
 });
 return out;
}

var pendingWarmups=null;
function warmupPlateModal(defaultWeight,fromLog){
 const u=(me&&me.unit)||'kg';
 const defBar=u==='lb'?45:20;
 const initW=defaultWeight>0?defaultWeight:(u==='lb'?135:60);
 modal('Discos y calentamiento',`
  <div class="set" style="grid-template-columns:1fr 1fr">
   <label>Peso objetivo (${u})<input id="wp-w" type="number" step="any" min="${defBar}" max="${u==='lb'?1000:450}" value="${initW}"></label>
   <label>Barra<select id="wp-b">${u==='lb'?'<option value="45">45 lb (Olímpica)</option><option value="35">35 lb</option>':'<option value="20">20 kg (Olímpica)</option><option value="15">15 kg</option><option value="10">10 kg (EZ)</option>'}</select></label>
  </div>
  <div id="wp-vis"></div>
  <div id="wp-ramp" class="card" style="padding:10px"></div>
  ${fromLog?'<button type="button" class="btn" data-a="addwarmups">Insertar calentamiento en esta sesión</button>':''}
 `);
 const paint=()=>{
  const tw=Math.max(0,parseFloat(v('wp-w'))||defBar);
  const bw=parseFloat(v('wp-b'))||defBar;
  const vis=$('#wp-vis'),rmp=$('#wp-ramp');
  if(vis)vis.innerHTML=barbellVisualSvg(tw,bw,u);
  const ramp=buildWarmupRamp(tw,bw,u);
  pendingWarmups=ramp;
  if(rmp){
   rmp.innerHTML=`<small style="color:var(--ac);font-weight:700">Series de aproximación sugeridas</small>
    <div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">${ramp.map((s,idx)=>`<div class="row"><small>Aprox. ${idx+1} (${s.lbl})</small><b class="num">${s.w} ${u} × ${s.r} reps</b></div>`).join('')}</div>`;
  }
 };
 paint();
 ['wp-w','wp-b'].forEach(id=>{const el=$('#'+id);if(el){el.addEventListener('input',paint);el.addEventListener('change',paint)}});
}

function insertWarmupsIntoLog(){
 if(!lg||!pendingWarmups||!pendingWarmups.length)return;
 const existing=lg.rows.filter(r=>r.type!=='W');
 const warmRows=pendingWarmups.map(s=>({w:String(s.w),r:String(s.r),done:false,type:'W'}));
 lg.rows=warmRows.concat(existing).slice(0,20);
 lg.sets=lg.rows.length;
 openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided);
 toast(warmRows.length+' series de calentamiento agregadas');
}

// =========================================================================
// 3. HISTORIAL DE ENTRENAMIENTOS POR FECHA Y ESTÁNDARES DE FUERZA
// =========================================================================
const STRENGTH_BENCHMARKS=[
 {key:'press de banca',label:'Press de banca',ratios:[0.5,0.85,1.15,1.45]},
 {key:'sentadilla',label:'Sentadilla',ratios:[0.75,1.2,1.6,2.0]},
 {key:'peso muerto',label:'Peso muerto',ratios:[1.0,1.5,1.95,2.4]},
 {key:'press militar',label:'Press militar',ratios:[0.35,0.55,0.75,0.95]}
];
const TIER_NAMES=['Principiante','Novato','Intermedio','Avanzado','Élite'];

function computeStrengthStandards(uid_){
 const bodyArr=(db.body&&db.body[uid_])||[];
 const pro=getUserPro(uid_);
 const bw=(bodyArr.length&&bodyArr[bodyArr.length-1].kg)||(pro.profile&&pro.profile.kg)||75;
 const L=(db.logs&&db.logs[uid_])||{};
 const items=[];
 STRENGTH_BENCHMARKS.forEach(b=>{
  const h=L[b.key];
  if(!h||!h.length)return;
  const e1rm=Math.max(...h.flatMap(e=>(e.sets||[]).map(s=>s.w*(1+s.r/30))));
  if(!(e1rm>0))return;
  const ratio=+(e1rm/bw).toFixed(2);
  let tierIdx=0;
  b.ratios.forEach((th,idx)=>{if(ratio>=th)tierIdx=idx+1});
  const nextTh=b.ratios[tierIdx]||b.ratios[b.ratios.length-1];
  const pct=tierIdx>=4?100:Math.min(100,Math.round((ratio/nextTh)*100));
  items.push({label:b.label,e1rm:+e1rm.toFixed(1),ratio,tier:TIER_NAMES[tierIdx],tierIdx,nextTier:TIER_NAMES[Math.min(4,tierIdx+1)],pct});
 });
 return{bw,items};
}

function vStrengthStandards(uid_){
 const u=(me&&me.unit)||'kg';
 const {bw,items}=computeStrengthStandards(uid_);
 if(!items.length)return '';
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Estándares de fuerza</h2><span class="card-tag">${cvt(bw,u)} ${u} BW</span></div>
  <div class="card-body" style="gap:10px">
   ${items.map(it=>`<div>
    <div class="row"><b>${it.label}</b><small style="color:var(--ac);font-weight:700">${it.tier} · ${it.ratio}× BW</small></div>
    <div class="row"><small class="num">1RM est.: ${cvt(it.e1rm,u)} ${u}</small><small class="num">${it.tierIdx<4?'Camino a '+it.nextTier: 'Nivel máximo'}</small></div>
    <div class="bar"><i style="width:${it.pct}%"></i></div>
   </div>`).join('')}
  </div>
 </article>`;
}

function getWorkoutSessionsByDate(uid_){
 const L=(db.logs&&db.logs[uid_])||{};
 const byDate={};
 Object.entries(L).forEach(([k,arr])=>{
  (arr||[]).forEach(e=>{
   if(!e.d)return;
   const row=byDate[e.d]=byDate[e.d]||{date:e.d,items:[],volKg:0,sets:0,areas:new Set()};
   const vKg=sessionVol(e);
   row.items.push({key:k,name:cap(k),sets:e.sets||[],rpe:e.rpe||0,note:e.note||'',volKg:vKg});
   row.volKg+=vKg;
   row.sets+=(e.sets||[]).length;
   row.areas.add((AREA_MAP[detectArea(k)]||FOCUS_AREAS[0]).label);
  });
 });
 return Object.values(byDate).sort((a,b)=>b.date.localeCompare(a.date));
}

function vWorkoutHistoryCard(uid_){
 const sessions=getWorkoutSessionsByDate(uid_);
 const u=(me&&me.unit)||'kg';
 if(!sessions.length)return '';
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Historial de sesiones</h2><span class="card-tag">${sessions.length} días</span></div>
  <div class="card-body" style="gap:0">
   <div class="hm-list" style="margin-top:0;border-top:0">${sessions.slice(0,10).map(s=>`<button type="button" class="hm-row" data-a="sessdet" data-i="${esc(s.date)}">
    <span style="min-width:0"><b>${fmt(s.date)}</b><br><small>${esc([...s.areas].join(' · '))}</small></span>
    <span style="text-align:right;flex-shrink:0"><b class="num" style="color:var(--ac)">${Math.round(cvt(s.volKg,u)).toLocaleString('es')} ${u}</b><br><small class="num">${s.items.length} ej. · ${s.sets} series</small></span>
   </button>`).join('')}</div>
  </div>
 </article>`;
}

function sessionDetailModal(dateStr){
 const sessions=getWorkoutSessionsByDate(me.id);
 const s=sessions.find(x=>x.date===dateStr);
 if(!s)return;
 const u=(me&&me.unit)||'kg';
 const volDisp=Math.round(cvt(s.volKg,u)).toLocaleString('es');
 modal('Sesión · '+fmt(s.date),`
  <div class="card stats">
   <div><b class="num">${s.items.length}</b><small>ejercicios</small></div>
   <div><b class="num">${s.sets}</b><small>series</small></div>
   <div><b class="num" style="color:var(--ac)">${volDisp} ${u}</b><small>volumen</small></div>
  </div>
  ${s.items.map(it=>`<div class="card ex">
   ${guideThumbHtml(it.name,false)}
   <div class="grow">
    <b>${esc(it.name)}</b>
    <small class="num">${it.sets.map(st=>cvt(st.w,u)+'×'+st.r).join(', ')}${it.rpe?' · RPE '+it.rpe:''}</small>
    ${it.note?`<small>${esc(it.note)}</small>`:''}
   </div>
  </div>`).join('')}
  <button type="button" class="btn" data-a="sharesess" data-i="${esc(s.date)}">Generar tarjeta PNG de este día</button>
 `);
}

function shareSessionByDate(dateStr){
 const s=getWorkoutSessionsByDate(me.id).find(x=>x.date===dateStr);
 if(!s)return;
 const u=(me&&me.unit)||'kg';
 shareWorkoutCardModal({
  date:s.date,
  userName:me.name,
  label:[...s.areas].join(' y ')||'Sesión registrada',
  volText:Math.round(cvt(s.volKg,u)).toLocaleString('es')+' '+u,
  mins:Math.max(20,s.sets*3),
  doneCount:s.items.length,
  totalSets:s.sets,
  areas:[...s.areas],
  newPRs:[]
 });
}

// =========================================================================
// 4. FICHA DE LESIONES / RESTRICCIONES Y SEMANA DE DESCARGA (COACH)
// =========================================================================
function getClinicStore(){
 try{return JSON.parse(localStorage.getItem(CLINIC_KEY)||'{}')||{}}catch(e){return{}}
}
function saveClinicStore(s){
 try{localStorage.setItem(CLINIC_KEY,JSON.stringify(s))}catch(e){}
}
function getStudentClinic(studentId){
 const all=getClinicStore();
 return all[studentId]||{injury:'',areas:[],deloadActive:false,preDeloadRoutine:null};
}
function updateStudentClinic(studentId,mutator){
 const all=getClinicStore();
 const cur=getStudentClinic(studentId);
 mutator(cur);
 all[studentId]=cur;
 saveClinicStore(all);
 return cur;
}

function vInjuryAlertBanner(studentId){
 const c=getStudentClinic(studentId);
 if(!c.injury&&!c.deloadActive)return '';
 return `<div class="clinic-alert">
  ${c.injury?`<div><small style="color:var(--bad);font-weight:700">Alerta de lesión / restricción</small><div style="font-size:13px;margin-top:2px">${esc(c.injury)}${c.areas&&c.areas.length?' · Zonas: '+c.areas.map(a=>(AREA_MAP[a]&&AREA_MAP[a].label)||a).join(', '):''}</div></div>`:''}
  ${c.deloadActive?`<small style="color:var(--warn);font-weight:700">Semana de descarga activa (volumen reducido)</small>`:''}
 </div>`;
}

function injuryModal(studentId){
 const u=db.users.find(x=>x.id===studentId);if(!u)return;
 const c=getStudentClinic(studentId);
 modal('Lesiones y restricciones · '+esc(u.name),`
  <small>Esta alerta aparecerá en su ficha y automáticamente al editar su rutina individual.</small>
  <label>Molestia, lesión o indicación médica<textarea id="cl-txt" rows="3" maxlength="300" placeholder="Ej: Molestia en rodilla derecha; evitar sentadilla profunda con salto.">${esc(c.injury)}</textarea></label>
  <div><small>Zonas a cuidar:</small><div class="sug" style="margin-top:6px">${FOCUS_AREAS.map(a=>`<label class="area-chk"><input type="checkbox" class="cl-ar" value="${a.id}" ${(c.areas||[]).includes(a.id)?'checked':''} style="width:auto"> ${esc(a.label)}</label>`).join('')}</div></div>
 `,'Guardar alerta',()=>{
  const areas=[...document.querySelectorAll('.cl-ar:checked')].map(el=>el.value);
  updateStudentClinic(studentId,cur=>{
   cur.injury=v('cl-txt').trim().slice(0,300);
   cur.areas=areas;
  });
  if(typeof isCloud==='function'&&isCloud()&&window.FB&&FB.saveCoachMeta){
   FB.saveCoachMeta(studentId).catch(()=>{});
  }
  closeM();render();toast('Ficha de restricciones actualizada');
 });
}

function toggleDeloadForStudent(studentId){
 const u=db.users.find(x=>x.id===studentId);if(!u)return;
 const c=getStudentClinic(studentId);
 if(c.deloadActive&&c.preDeloadRoutine){
  confirmModal('Restaurar volumen normal','¿Restaurar las series originales de '+u.name+' al finalizar la semana de descarga?','Restaurar',async()=>{
   const restored=JSON.parse(JSON.stringify(c.preDeloadRoutine));
   db.routines[studentId]=restored;
   updateStudentClinic(studentId,cur=>{cur.deloadActive=false;cur.preDeloadRoutine=null});
   if(isCloud()){
    await FB.saveRoutine(studentId,restored).catch(()=>{});
    if(window.FB&&FB.saveCoachMeta)FB.saveCoachMeta(studentId).catch(()=>{});
   }else saveLocal();
   render();toast('Volumen normal restaurado para '+u.name);
  });
  return;
 }
 const r=db.routines[studentId];
 if(!r||!r.d.some(d=>d.length))return toast('Este alumno aún no tiene rutina asignada');
 confirmModal('Activar semana de descarga','Se reducirá 1 serie en los ejercicios de 3+ series para favorecer la recuperación de '+u.name+'. Podrás restaurar el volumen normal con un toque.','Activar descarga',async()=>{
  const backup=JSON.parse(JSON.stringify(r));
  const reduced=JSON.parse(JSON.stringify(r));
  reduced.d.forEach(dayL=>dayL.forEach(ex=>{
   if(ex.s>=3)ex.s=Math.max(2,ex.s-1);
  }));
  db.routines[studentId]=reduced;
  updateStudentClinic(studentId,cur=>{cur.deloadActive=true;cur.preDeloadRoutine=backup});
  if(isCloud()){
   await FB.saveRoutine(studentId,reduced).catch(()=>{});
   if(window.FB&&FB.saveCoachMeta)FB.saveCoachMeta(studentId).catch(()=>{});
  }else saveLocal();
  render();toast('Semana de descarga aplicada a '+u.name);
 });
}

// =========================================================================
// 5. RESPALDO TOTAL EN 1 TOQUE (EXPORTAR / IMPORTAR JSON) + PREFERENCIAS
// =========================================================================
function exportFullBackup(){
 const payload={app:'Forja Gym',version:2,exportedAt:new Date().toISOString(),data:{}};
 BACKUP_KEYS.forEach(k=>{
  try{
   const val=localStorage.getItem(k);
   if(val!=null)payload.data[k]=val;
  }catch(e){}
 });
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);
 a.download='forja-gym-respaldo-'+td()+'.json';
 a.click();
 toast('Respaldo descargado ('+td()+')');
}

function backupModal(){
 modal('Respaldo y tema',`
  <div class="row" style="padding-bottom:8px;border-bottom:1px solid var(--line)">
   <div><b>Apariencia</b><br><small>Tema actual: ${getTheme()==='light'?'Claro':'Oscuro'}</small></div>
   <button type="button" class="ghost sm" data-a="theme">Cambiar a ${getTheme()==='light'?'Oscuro':'Claro'}</button>
  </div>
  <small>Descarga una copia completa de tus rutinas, récords, nutrición, fotos, mensajes y pagos para restaurarla en otro celular o navegador.</small>
  <button type="button" class="btn" data-a="expbak">Descargar respaldo (.json)</button>
  <label style="margin-top:4px">Restaurar desde archivo .json<input id="bak-file" type="file" accept="application/json,.json"></label>
 `);
 const inp=$('#bak-file');
 if(inp)inp.addEventListener('change',()=>{
  const f=inp.files&&inp.files[0];if(!f)return;
  const fr=new FileReader();
  fr.onload=()=>{
   try{
    const parsed=JSON.parse(String(fr.result||''));
    if(!parsed||!parsed.data||typeof parsed.data!=='object')return toast('Archivo de respaldo no válido');
    let restoredCnt=0;
    BACKUP_KEYS.forEach(k=>{
     if(typeof parsed.data[k]==='string'){
      localStorage.setItem(k,parsed.data[k]);
      restoredCnt++;
     }
    });
    if(!restoredCnt)return toast('El archivo no contiene datos de Forja Gym');
    applyBrand(getBrand());
    applyTheme(getTheme());
    bootLocalSession(me&&me.role);
    closeM();
    toast('Respaldo restaurado correctamente');
   }catch(err){toast('No se pudo leer el archivo JSON')}
  };
  fr.readAsText(f);
 });
}

function vPrefsCard(){
 const installBtn=typeof canInstallApp==='function'&&canInstallApp()?'<button type="button" class="ghost sm" data-a="installapp">Instalar app</button>':'';
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Apariencia y respaldo</h2><span class="card-tag">${getTheme()==='light'?'Claro':'Oscuro'}</span></div>
  <div class="card-body">
   <div class="row"><small>Cambia el tema visual o exporta una copia local en JSON.</small><span style="display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end">${installBtn}<button type="button" class="ghost sm" data-a="theme">${getTheme()==='light'?'Oscuro':'Claro'}</button><button type="button" class="ghost sm" data-a="backup">Respaldo</button></span></div>
  </div>
 </article>`;
}
