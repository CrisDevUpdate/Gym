// routines.js: Rutinas por día limpias (1 acción por fila + orden/borrado dentro del editor), plantillas y biblioteca técnica
const R=()=>{
 if(ed){const t=db.templates.find(x=>x.id===ed);if(t)return t.routine}
 if(edStu){db.routines[edStu]=db.routines[edStu]||emptyR();return db.routines[edStu]}
 return db.routines[me.id]=db.routines[me.id]||emptyR();
};
var exModalArea='';
function rutUI(stu){
 const r=R(),L=r.d[day];
 const ownerId=ed||edStu||(me&&me.id);
 const rows=L.map((x,i)=>{
  const g=getExerciseGuide(x.n),ss=getSupersetGroup(ownerId,x.id);
  return `<div class="card ex ${ss?'ss-linked':''}">${guideThumbHtml(x.n,true)}<div class="grow" ${stu?`data-a="log" data-i="${i}"`:`data-a="guide" data-i="${esc(x.n)}"`}><b>${esc(x.n)}</b><span class="ex-tag">${ss?'Superserie '+esc(ss)+' · ':''}${esc(g.areaLabel)} · ${x.s}×${x.r} · ${x.t}s</span></div><button type="button" class="ex-edit-btn" data-a="editex" data-i="${i}" aria-label="Editar ${esc(x.n)}">✎</button></div>`;
 }).join('');
 return `<div class="days">${DN.map((n,i)=>`<button class="chip ${i===day?'on':''}" data-a="day" data-i="${i}">${n.slice(0,3)}${r.d[i].length?'<i></i>':''}</button>`).join('')}</div>
 <article class="card-box">
  <div class="card-head">
   <div class="card-head-l">${UI_SVG.cal}<h2 class="card-head-title">${DN[day]}${r.l[day]?' · '+esc(r.l[day]):''}</h2></div>
   <span style="display:flex;gap:5px">${L.length?'<button type="button" class="card-tag neu" data-a="copyday">Copiar</button>':''}<button type="button" class="card-tag neu" data-a="label">Grupo</button></span>
  </div>
  <div class="card-body">
   ${stu&&L.length?`<button type="button" class="btn" data-a="startwk" data-i="${day}">Iniciar entrenamiento (${L.length} ejercicios)</button>`:''}
   ${rows||'<p class="mut" style="margin:0">No hay ejercicios este día. Agrega el primero o elige un plan listo en Herramientas.</p>'}
   <button type="button" class="${stu&&L.length?'ghost':'btn'}" data-a="addex">+ Agregar ejercicio</button>
  </div>
 </article>`;
}
function vRut(){
 const sub=getSub('rut','week');
 const head=`${guidedBannerHtml()}<div class="pg-head"><h2>Mi rutina</h2>${sub==='week'?'<button class="ghost sm" data-a="areas">Guía visual</button>':''}</div>
 ${subTabsHtml('rut',[['week','Mi semana'],['tools','Herramientas']])}`;
 if(sub==='tools'){
  return head+`<div class="tool-grid">
   <button type="button" class="tool-card" data-a="areas"><span class="tool-ico">${NAV_SVG.guide}</span><div><b>Guía por músculo</b><br><small>36 ejercicios con técnica paso a paso e imágenes</small></div></button>
   <button type="button" class="tool-card" data-a="presets"><span class="tool-ico">${NAV_SVG.plan}</span><div><b>Planes por objetivo</b><br><small>Principiante, hipertrofia, definición y fuerza</small></div></button>
   <button type="button" class="tool-card" data-a="hiit"><span class="tool-ico">${NAV_SVG.timer}</span><div><b>Cronómetro HIIT</b><br><small>Tabata, plancha, 40/20 y EMOM con sonido</small></div></button>
   <button type="button" class="tool-card" data-a="plates"><span class="tool-ico">${NAV_SVG.plates}</span><div><b>Discos y barra</b><br><small>Calcula discos por lado y calentamiento</small></div></button>
   <button type="button" class="tool-card" data-a="base"><span class="tool-ico">${NAV_SVG.base}</span><div><b>Rutinas del coach</b><br><small>Carga una plantilla creada por tu gimnasio</small></div></button>
  </div>`;
 }
 return head+rutUI(true);
}
function vTpl(){
 if(edStu){
  const u=db.users.find(x=>x.id===edStu);
  if(!u){edStu=null;return vTpl()}
  return `<div class="banner"><div><small>Editando rutina de alumno</small><br><b>${esc(u.name)}</b></div><button class="ghost sm" data-a="stuback">Volver</button></div>${vInjuryAlertBanner(edStu)}`+rutUI(false);
 }
 if(ed){
  const t=db.templates.find(x=>x.id===ed);
  if(!t){ed=null;return vTpl()}
  return `<div class="row"><button class="ghost" data-a="tback">← Volver</button><button class="ghost red" data-a="tdel" data-i="${t.id}">Eliminar</button></div><label>Nombre de la plantilla<input id="tn" maxlength="100" value="${esc(t.name)}"></label>`+rutUI(false);
 }
 const sub=getSub('tpl','list');
 const head=`<div class="pg-head"><h2>Rutinas</h2>${sub==='list'?'<button class="ghost sm" data-a="tnew">+ Nueva</button>':'<button class="ghost sm" data-a="lnew">+ Técnica</button>'}</div>
 ${subTabsHtml('tpl',[['list','Plantillas'],['lib','Biblioteca técnica']])}`;
 if(sub==='lib'){
  return head+`<article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Guía visual de ejercicios</h2><button type="button" class="card-tag neu" data-a="areas">Explorar</button></div>
   <div class="card-body"><small>Catálogo anatómico ilustrado por grupo muscular con pasos y errores a evitar.</small></div>
  </article>
  <article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Consejos y videos del coach</h2><span class="card-tag">${db.lib.length}</span></div>
   <div class="card-body" style="gap:0">
    ${db.lib.map(l=>`<div class="alert-row"><div style="display:flex;align-items:center;gap:10px;min-width:0;cursor:pointer" data-a="guide" data-i="${esc(l.name)}">${guideThumbHtml(l.name,false)}<div style="min-width:0"><b style="font-size:14px">${esc(l.name)}</b><br><small>${l.vid?'Incluye video':'Nota técnica'}</small></div></div><button class="x" data-a="ldel" data-i="${l.id}" aria-label="Eliminar">✕</button></div>`).join('')||'<small>Agrega consejos o enlaces de video para tus alumnos.</small>'}
   </div>
  </article>`;
 }
 return head+`<div class="row"><button class="btn" style="flex:1" data-a="tnew">Nueva plantilla</button><button class="ghost" style="flex:1" data-a="presets-tpl">Importar plan listo</button></div>`+(db.templates.map(t=>`<article class="card-box" data-a="tedit" data-i="${t.id}" style="cursor:pointer"><div class="card-head"><h2 class="card-head-title">${esc(t.name)}</h2><span class="card-tag">${t.routine.d.filter(x=>x.length).length} días</span></div><div class="card-body"><div class="row"><small>${t.routine.l.filter(Boolean).slice(0,4).join(' · ')||'Toca para editar días y ejercicios'}</small><span style="color:var(--ac);font-weight:700">›</span></div></div></article>`).join('')||'<div class="card"><small>Aún no hay plantillas creadas.</small></div>');
}
function updateExPreview(name){
 const box=$('#ex-preview');
 if(!box)return;
 const areaHint=exModalArea&&!String(name||'').trim()?AREA_MAP[exModalArea]:null;
 const g=areaHint?getExerciseGuide(areaHint.label):getExerciseGuide(name);
 box.innerHTML=`<img src="${g.img}" alt="${esc(g.areaLabel)}" referrerpolicy="no-referrer"><div style="min-width:0"><b style="font-size:14px">${esc(g.areaLabel)}</b><div class="ex-tag">${esc(g.muscles)}</div><small style="display:block;margin-top:2px">${esc(g.steps[0])}</small></div>`;
}
function filterExSuggestions(query,targetInputId){
 const box=$('#ex-sug');
 if(!box)return;
 const q=norm(query),cat=exerciseCatalog();
 const byArea=targetInputId==='xn'&&exModalArea?cat.filter(n=>detectArea(n)===exModalArea):cat;
 const matches=(q?byArea.filter(n=>norm(n).includes(q)):byArea).slice(0,8);
 box.innerHTML=matches.map(n=>`<button type="button" data-a="pickex" data-i="${esc(n)}" data-t="${esc(targetInputId)}">${esc(n)}</button>`).join('');
 if(targetInputId==='xn')updateExPreview(query);
}
function exModal(i){
 const L=R().d[day],x=i>=0?L[i]:{n:'',s:3,r:10,t:60};
 const ownerId=ed||edStu||(me&&me.id);
 const curSs=x.id?getSupersetGroup(ownerId,x.id):'';
 exModalArea=i>=0&&x.n?detectArea(x.n):'';
 const cat=exerciseCatalog();
 const opts=cat.map(n=>`<option value="${esc(n)}"></option>`).join('');
 const areaPills=FOCUS_AREAS.map(a=>`<button type="button" class="area-pill ${exModalArea===a.id?'on':''}" data-a="pickarea" data-i="${a.id}"><img src="${a.img}" alt="${esc(a.label)}" referrerpolicy="no-referrer">${esc(a.label)}</button>`).join('');
 const editActs=i>=0?`<div class="modal-foot-acts">
  <button type="button" class="ghost sm" data-a="up" data-i="${i}" ${i<=0?'disabled style="opacity:.35"':''}>▲ Subir</button>
  <button type="button" class="ghost sm" data-a="down" data-i="${i}" ${i>=L.length-1?'disabled style="opacity:.35"':''}>▼ Bajar</button>
  <button type="button" class="ghost sm red" data-a="delex" data-i="${i}">Eliminar</button>
 </div>`:'';
 modal(i>=0?'Editar ejercicio':'Nuevo ejercicio',`<div id="ex-preview" class="ex-preview"></div><div class="area-strip">${areaPills}</div><label>Nombre del ejercicio<input id="xn" list="ex-catalog" maxlength="100" autocomplete="off" placeholder="Ej: Press de banca" value="${esc(x.n)}"></label><datalist id="ex-catalog">${opts}</datalist><div id="ex-sug" class="sug"></div><div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Series<input id="xs" type="number" min="1" max="30" value="${x.s}"></label><label>Reps<input id="xr" type="number" min="1" max="500" value="${x.r}"></label><label>Descanso (s)<input id="xt" type="number" min="0" max="1800" value="${x.t}"></label></div><label>Agrupar en superserie (opcional)<select id="xss"><option value="">Sin superserie</option>${['A','B','C'].map(g=>`<option value="${g}" ${curSs===g?'selected':''}>Superserie ${g}</option>`).join('')}</select></label>${editActs}`,'Guardar',()=>{
  const raw=v('xn').trim().slice(0,100);if(!raw)return toast('Escribe un nombre');
  const canonical=exerciseCatalog().find(c=>norm(c)===norm(raw))||raw;
  if(i<0&&L.length>=25)return toast('Máximo 25 ejercicios por día');
  const o={id:x.id||uid(),n:canonical,s:Math.max(1,Math.min(30,parseInt(v('xs'))||1)),r:Math.max(1,Math.min(500,parseInt(v('xr'))||1)),t:Math.max(0,Math.min(1800,parseInt(v('xt'))||0))};
  if(i>=0)L[i]=o;else L.push(o);
  setSupersetGroup(ownerId,o.id,v('xss'));
  saveCurrentRoutineOrTemplate();closeM();render()});
 filterExSuggestions(x.n,'xn');
 const inp=$('#xn');
 if(inp)inp.addEventListener('input',()=>filterExSuggestions(inp.value,'xn'));
}
function copyDayModal(){
 const r=R(),src=r.d[day];
 if(!src.length)return toast('Este día no tiene ejercicios para copiar');
 const dayChecks=DN.map((n,idx)=>idx===day?'':`<label class="copy-day-opt"><input type="checkbox" class="cp-day" value="${idx}"><span><b>${n}</b><small>${r.d[idx].length?r.d[idx].length+' ej.':'Libre'}</small></span></label>`).join('');
 modal('Copiar '+DN[day],`
  <small>Copia los <b>${src.length} ejercicios</b>${r.l[day]?' ('+esc(r.l[day])+')':''} hacia los días que elijas:</small>
  <div class="copy-day-grid">${dayChecks}</div>
  <label>Modo de copiado<select id="cp-mode"><option value="replace">Reemplazar el día destino</option><option value="append">Agregar al final del día destino</option></select></label>
 `,'Copiar día',()=>{
  const targets=[...document.querySelectorAll('.cp-day:checked')].map(el=>+el.value);
  if(!targets.length)return toast('Selecciona al menos un día destino');
  const mode=v('cp-mode')||'replace';
  targets.forEach(tIdx=>{
   const cloned=src.map(x=>({id:uid(),n:x.n,s:x.s,r:x.r,t:x.t}));
   if(mode==='append'){
    r.d[tIdx]=r.d[tIdx].concat(cloned).slice(0,25);
    if(!r.l[tIdx]&&r.l[day])r.l[tIdx]=r.l[day];
   }else{
    r.d[tIdx]=cloned;
    r.l[tIdx]=r.l[day]||'';
   }
  });
  saveCurrentRoutineOrTemplate();
  closeM();render();
  toast('Rutina copiada a '+targets.map(t=>DN[t].slice(0,3)).join(', '));
 });
}
