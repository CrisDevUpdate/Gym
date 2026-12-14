// routines.js: Rutinas por día, plantillas del coach, edición individual de alumno y autocompletado del catálogo
const R=()=>{
 if(ed){const t=db.templates.find(x=>x.id===ed);if(t)return t.routine}
 if(edStu){db.routines[edStu]=db.routines[edStu]||emptyR();return db.routines[edStu]}
 return db.routines[me.id]=db.routines[me.id]||emptyR();
};
var exModalArea='';
function rutUI(stu){
 const r=R(),L=r.d[day];
 const ownerId=ed||edStu||(me&&me.id);
 return `${stu?guidedBannerHtml():''}<div class="days">${DN.map((n,i)=>`<button class="chip ${i===day?'on':''}" data-a="day" data-i="${i}">${n.slice(0,3)}${r.d[i].length?'<i></i>':''}</button>`).join('')}</div>
 <div class="row"><h2>${DN[day]}${r.l[day]?': '+esc(r.l[day]):''}</h2><button class="ghost sm" data-a="label">Grupo muscular</button></div>
 ${stu&&L.length?`<button class="btn" data-a="startwk" data-i="${day}">Iniciar entrenamiento (${L.length} ejercicios)</button>`:''}
 ${L.map((x,i)=>{const g=getExerciseGuide(x.n),ss=getSupersetGroup(ownerId,x.id);return `<div class="card ex ${ss?'ss-linked':''}">${guideThumbHtml(x.n,true)}<div class="grow" ${stu?`data-a="log" data-i="${i}"`:`data-a="guide" data-i="${esc(x.n)}"`}><b>${esc(x.n)}</b><span class="ex-tag">${ss?'Superserie '+esc(ss)+' · ':''}${esc(g.areaLabel)} · ${esc(g.muscles.split(',')[0])}</span><small>${x.s}×${x.r} · ${x.t}s${stu?' · Toca para entrenar':''}</small></div>
 <div class="btns"><button data-a="up" data-i="${i}" aria-label="Subir">▲</button><button data-a="down" data-i="${i}" aria-label="Bajar">▼</button><button data-a="editex" data-i="${i}" aria-label="Editar">✎</button><button data-a="delex" data-i="${i}" aria-label="Eliminar">✕</button></div></div>`}).join('')||'<p class="mut">No hay ejercicios este día. Agrega el primero o explora por área de enfoque.</p>'}
 <button class="${stu&&L.length?'ghost':'btn'}" data-a="addex">Agregar ejercicio</button>
 <button class="ghost" data-a="areas">Área de enfoque · Guía visual</button>
 <div class="row">${stu?'<button class="ghost" style="flex:1" data-a="presets">Planes por objetivo</button>':''}<button class="ghost" style="flex:1" data-a="hiit">⏱ HIIT</button><button class="ghost" style="flex:1" data-a="plates">Discos</button></div>
 ${stu?'<button class="ghost" data-a="base">Cargar rutina base del coach</button>':''}`;
}
function vRut(){return rutUI(true)}
function vTpl(){
 if(edStu){
  const u=db.users.find(x=>x.id===edStu);
  if(!u){edStu=null;return vTpl()}
  return `<div class="banner"><div><small>Editando rutina de alumno</small><br><b>${esc(u.name)}</b></div><button class="ghost sm" data-a="stuback">Volver</button></div>${vInjuryAlertBanner(edStu)}`+rutUI(false);
 }
 if(ed){
  const t=db.templates.find(x=>x.id===ed);
  if(!t){ed=null;return vTpl()}
  return `<div class="row"><button class="ghost" data-a="tback">Volver</button><button class="ghost red" data-a="tdel" data-i="${t.id}">Eliminar plantilla</button></div><label>Nombre de la plantilla<input id="tn" maxlength="100" value="${esc(t.name)}"></label>`+rutUI(false);
 }
 return `<h2>Plantillas de rutina</h2><button class="btn" data-a="tnew">Nueva plantilla</button><button class="ghost" data-a="presets-tpl">Importar plan listo por objetivo</button>`+(db.templates.map(t=>`<div class="card ex" data-a="tedit" data-i="${t.id}"><div class="grow"><b>${esc(t.name)}</b><small>${t.routine.d.filter(x=>x.length).length} días con ejercicios</small></div><span>›</span></div>`).join('')||'<p class="mut">Aún no hay plantillas creadas.</p>');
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
 modal(i>=0?'Editar ejercicio':'Nuevo ejercicio',`<div id="ex-preview" class="ex-preview"></div><div class="area-strip">${areaPills}</div><label>Nombre del ejercicio<input id="xn" list="ex-catalog" maxlength="100" autocomplete="off" placeholder="Ej: Press de banca" value="${esc(x.n)}"></label><datalist id="ex-catalog">${opts}</datalist><div id="ex-sug" class="sug"></div><div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Series<input id="xs" type="number" min="1" max="30" value="${x.s}"></label><label>Reps<input id="xr" type="number" min="1" max="500" value="${x.r}"></label><label>Descanso (s)<input id="xt" type="number" min="0" max="1800" value="${x.t}"></label></div><label>Agrupar en superserie (opcional)<select id="xss"><option value="">Sin superserie</option>${['A','B','C'].map(g=>`<option value="${g}" ${curSs===g?'selected':''}>Superserie ${g}</option>`).join('')}</select></label>`,'Guardar',()=>{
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
