// routines.js: Rutinas: editor por día, plantillas del coach
const R=()=>ed?db.templates.find(t=>t.id===ed).routine:(db.routines[me.id]=db.routines[me.id]||emptyR());
function rutUI(stu){
 const r=R(),L=r.d[day];
 return `<div class="days">${DN.map((n,i)=>`<button class="chip ${i===day?'on':''}" data-a="day" data-i="${i}">${n.slice(0,3)}${r.d[i].length?'<i></i>':''}</button>`).join('')}</div>
 <div class="row"><h2>${DN[day]}${r.l[day]?': '+esc(r.l[day]):''}</h2><button class="ghost" data-a="label">Grupo muscular</button></div>
 ${L.map((x,i)=>`<div class="card ex"><div class="grow" ${stu?`data-a="log" data-i="${i}"`:''}><b>${esc(x.n)}</b><small>${x.s} series × ${x.r} reps, descanso ${x.t} s${stu?'. Toca para registrar':''}</small></div>
 <div class="btns"><button data-a="up" data-i="${i}" aria-label="Subir">▲</button><button data-a="down" data-i="${i}" aria-label="Bajar">▼</button><button data-a="editex" data-i="${i}" aria-label="Editar">✎</button><button data-a="delex" data-i="${i}" aria-label="Eliminar">✕</button></div></div>`).join('')||'<p class="mut">No hay ejercicios este día. Agrega el primero.</p>'}
 <button class="btn" data-a="addex">Agregar ejercicio</button>
 ${stu?'<button class="ghost" data-a="base">Cargar rutina base del coach</button>':''}`;
}
function vRut(){return rutUI(true)}
function vTpl(){
 if(ed){const t=db.templates.find(x=>x.id===ed);return `<div class="row"><button class="ghost" data-a="tback">Volver</button><button class="ghost red" data-a="tdel" data-i="${t.id}">Eliminar plantilla</button></div><label>Nombre de la plantilla<input id="tn" value="${esc(t.name)}"></label>`+rutUI(false)}
 return `<h2>Plantillas de rutina</h2><button class="btn" data-a="tnew">Nueva plantilla</button>`+db.templates.map(t=>`<div class="card ex" data-a="tedit" data-i="${t.id}"><div class="grow"><b>${esc(t.name)}</b><small>${t.routine.d.filter(x=>x.length).length} días con ejercicios</small></div><span>›</span></div>`).join('');
}
function exModal(i){
 const L=R().d[day],x=i>=0?L[i]:{n:'',s:3,r:10,t:60};
 modal(i>=0?'Editar ejercicio':'Nuevo ejercicio',`<label>Nombre<input id="xn" value="${esc(x.n)}"></label><div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Series<input id="xs" type="number" min="1" value="${x.s}"></label><label>Reps<input id="xr" type="number" min="1" value="${x.r}"></label><label>Descanso (s)<input id="xt" type="number" min="0" value="${x.t}"></label></div>`,'Guardar',()=>{
  const n=v('xn').trim();if(!n)return toast('Escribe un nombre');
  const o={id:x.id||uid(),n,s:+v('xs')||1,r:+v('xr')||1,t:+v('xt')||0};
  if(i>=0)L[i]=o;else L.push(o);save();closeM();render()});
}
