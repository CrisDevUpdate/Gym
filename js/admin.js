// admin.js: herramientas del coach: asistencia, planes, técnica, reportes, ficha del alumno
function vMore(){
 const al=db.users.filter(u=>u.role==='alumno'),hoy=al.filter(u=>cks(u.id).includes(td())).map(u=>u.name),mo={};
 al.forEach(u=>{if(u.created){const m=u.created.slice(0,7);mo[m]=(mo[m]||0)+1}});
 const top=al.map(u=>[u.name,cks(u.id).filter(d=>diff(d,td())<30).length]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 return `<h2>Más herramientas</h2>
 <div class="card"><b>Asistencia de hoy</b><div class="row"><small>Código del día para los alumnos</small><b style="font-size:28px;color:var(--ac);letter-spacing:.1em">${dayCode()}</b></div><small>${hoy.length?esc(hoy.join(', ')):'Nadie ha hecho check-in todavía.'}</small></div>
 <div class="card"><div class="row"><b>Planes de membresía</b><button class="ghost" data-a="pnew">Nuevo plan</button></div>${db.plans.map(p=>`<div class="row"><small>${esc(p.name)}: ${p.days} días</small><span><b>${money(p.price)}</b> <button class="x" data-a="pdel" data-i="${p.id}" aria-label="Eliminar plan">✕</button></span></div>`).join('')||'<small>Sin planes.</small>'}</div>
 <div class="card"><div class="row"><b>Técnica de ejercicios</b><button class="ghost" data-a="lnew">Agregar</button></div>${db.lib.map(l=>`<div class="row"><small>${esc(l.name)}${l.vid?' (con video)':''}</small><button class="x" data-a="ldel" data-i="${l.id}" aria-label="Eliminar">✕</button></div>`).join('')||'<small>Agrega consejos y videos cortos. Los alumnos los ven al abrir el ejercicio.</small>'}</div>
 <div class="card"><b>Reportes</b><table><tr><th>Mes</th><th>Altas de alumnos</th></tr>${Object.keys(mo).sort().map(m=>`<tr><td>${m}</td><td>${mo[m]}</td></tr>`).join('')}</table>
 <table><tr><th>Más constantes (30 días)</th><th>Asistencias</th></tr>${top.map(x=>`<tr><td>${esc(x[0])}</td><td>${x[1]}</td></tr>`).join('')}</table><button class="ghost" style="margin-top:8px" data-a="csv">Exportar pagos a CSV</button></div>`;
}
function stuModal(id){const u=db.users.find(x=>x.id===id),L=db.logs[id]||{},ks=Object.keys(L).filter(k=>L[k].length),b=db.body[id]||[],lb=b[b.length-1];
 modal(esc(u.name),`<small>Racha: ${streak(id)} sem. · Asistencias del mes: ${monthCk(id)}${lb?' · Peso '+lb.kg+' kg':''}</small>
 ${ks.length?`<table><tr><th>Ejercicio</th><th>Récord</th><th>Última</th><th>RPE</th></tr>${ks.map(k=>{const h=L[k],e=h[h.length-1];return `<tr><td>${esc(cap(k))}</td><td>${cvt(best(h),'kg')} kg</td><td>${fmt(e.d)}</td><td>${e.rpe||'—'}</td></tr>`}).join('')}</table>`:'<p class="mut">Sin registros de pesos.</p>'}
 <label>Asignar plantilla<select id="as"><option value="">Elegir plantilla</option>${db.templates.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>`,'Asignar plantilla',()=>{
  const t=db.templates.find(x=>x.id===v('as'));if(!t)return toast('Elige una plantilla');
  const c=JSON.parse(JSON.stringify(t.routine));c.d.forEach(L=>L.forEach(x=>x.id=uid()));db.routines[id]=c;save();closeM();toast('Rutina asignada a '+u.name)})}
function planModal(){modal('Nuevo plan',`<label>Nombre<input id="pn"></label><div class="set" style="grid-template-columns:1fr 1fr"><label>Días<input id="pdy" type="number" min="1" value="30"></label><label>Precio<input id="ppr" type="number" min="0" step="any"></label></div>`,'Crear',()=>{const n=v('pn').trim();if(!n)return toast('Escribe un nombre');db.plans.push({id:uid(),name:n,days:Math.max(1,+v('pdy')||30),price:+v('ppr')||0});save();closeM();render()})}
function libModal(){modal('Técnica de ejercicio',`<label>Ejercicio (igual que en la rutina)<input id="ln"></label><label>Consejo de técnica<textarea id="lt" rows="3"></textarea></label><label>Video corto (máx. 1.5 MB)<input id="lv" type="file" accept="video/*"></label>`,'Guardar',async()=>{const n=v('ln').trim(),f=$('#lv').files[0];if(!n)return toast('Escribe el ejercicio');if(f&&f.size>1.5e6)return toast('El video supera 1.5 MB');db.lib.push({id:uid(),name:n,tip:v('lt').trim(),vid:f?await rd(f):''});save();closeM();render()})}
function csv(){const rows=[['Alumno','Fecha','Monto','Método']];db.users.forEach(u=>(u.hist||[]).forEach(p=>rows.push([u.name,p.d,p.amt,p.m])));
 const b=new Blob(['\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='pagos-forja.csv';a.click()}
