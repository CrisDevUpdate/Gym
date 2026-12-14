// admin.js: Panel de métricas del negocio, alertas de inactividad, personalización de marca, asistencia/QR, planes, técnica y ficha del alumno
function lastActiveDate(uid_){
 const dates=[...activeTrainingDates(uid_)];
 if(!dates.length)return '';
 dates.sort();
 return dates[dates.length-1];
}
function inactiveStudents(minDays){
 const limit=minDays||7,now=td();
 return db.users.filter(u=>u.role==='alumno').map(u=>{
  const last=lastActiveDate(u.id);
  const daysAway=last?diff(last,now):999;
  return{u,last,daysAway};
 }).filter(x=>x.daysAway>=limit).sort((a,b)=>b.daysAway-a.daysAway);
}
function svgRevenueBars(series){
 const mx=Math.max(1,...series.map(x=>x.val));
 const bw=36,gap=10,startX=18;
 return `<svg class="ch" viewBox="0 0 300 124" role="img" aria-label="Ingresos mensuales últimos 6 meses">
  <line x1="12" y1="92" x2="288" y2="92" stroke="var(--line)"/>
  ${series.map((x,i)=>{
   const h=Math.max(4,Math.round((x.val/mx)*64));
   const bx=startX+i*(bw+gap),by=92-h;
   const isLast=i===series.length-1;
   return `<rect x="${bx}" y="${by}" width="${bw}" height="${h}" rx="5" fill="${isLast?'var(--ac)':'var(--line)'}"/>
    <text x="${bx+bw/2}" y="${by-5}" fill="${isLast?'var(--ac)':'var(--mut)'}" font-size="9" font-weight="${isLast?'700':'600'}" text-anchor="middle">${x.val?money(x.val):'$0'}</text>
    <text x="${bx+bw/2}" y="110" fill="var(--mut)" font-size="10" text-anchor="middle">${esc(x.lbl)}</text>`;
  }).join('')}
 </svg>`;
}
function businessMetricsCard(){
 const al=db.users.filter(u=>u.role==='alumno');
 const activeCnt=al.filter(u=>status(u).c!=='bad').length;
 const retPct=al.length?Math.round((activeCnt/al.length)*100):0;
 const nowDate=pd(td());
 const months=[];
 for(let i=5;i>=0;i--){
  const d=new Date(nowDate.getFullYear(),nowDate.getMonth()-i,1);
  const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
  const lbl=d.toLocaleDateString('es',{month:'short'}).replace('.','');
  const val=al.reduce((sum,u)=>sum+(u.hist||[]).filter(p=>p.d&&p.d.startsWith(key)).reduce((a,p)=>a+(+p.amt||0),0),0);
  months.push({key,lbl:cap(lbl),val});
 }
 const curInc=months[months.length-1].val,prevInc=months[months.length-2].val;
 const incDelta=prevInc>0?Math.round(((curInc-prevInc)/prevInc)*100):0;
 const moKey=td().slice(0,7);
 const moCheckins=al.reduce((n,u)=>n+cks(u.id).filter(d=>d.startsWith(moKey)).length,0);
 const inactive=inactiveStudents(7);

 const slots=[
  {lbl:'Mañana (05–11h)',cnt:0},
  {lbl:'Tarde (12–17h)',cnt:0},
  {lbl:'Noche (18–23h)',cnt:0}
 ];
 (db.classes||[]).forEach(c=>{
  const hr=parseInt(String(c.time||'18').split(':')[0],10);
  const weight=1+(c.res?c.res.length:0)+(c.wait?c.wait.length:0);
  if(hr<12)slots[0].cnt+=weight;
  else if(hr<18)slots[1].cnt+=weight;
  else slots[2].cnt+=weight;
 });
 const maxSlot=Math.max(1,...slots.map(s=>s.cnt));
 const brand=getBrand();

 return `<div class="card">
  <div class="row"><b>Métricas del negocio</b><small>${al.length} alumnos</small></div>
  <div class="kpi-grid" style="margin-top:10px">
   <div class="kpi-cell"><small>Ingresos mes</small><b class="num" style="color:var(--ac)">${money(curInc)}</b><small>${prevInc>0?(incDelta>=0?'+':'')+incDelta+'% vs mes ant.':'Mes actual'}</small></div>
   <div class="kpi-cell"><small>Retención activa</small><b class="num" style="color:var(--ok)">${retPct}%</b><small>${activeCnt} de ${al.length} al corriente</small></div>
   <div class="kpi-cell"><small>Asistencias mes</small><b class="num">${moCheckins}</b><small>Check-ins registrados</small></div>
   <div class="kpi-cell"><small>Sin venir (+7d)</small><b class="num" style="color:${inactive.length?'var(--warn)':'var(--ok)'}">${inactive.length}</b><small>${inactive.length?'Requieren seguimiento':'Todos activos'}</small></div>
  </div>
  <div style="margin-top:12px"><small>Ingresos últimos 6 meses</small><div style="margin-top:6px">${svgRevenueBars(months)}</div></div>
  <div style="margin-top:12px"><small>Demanda por horario (clases y reservas)</small>
   ${slots.map(s=>`<div style="margin-top:6px"><div class="row"><small>${s.lbl}</small><small class="num">${Math.round(s.cnt/maxSlot*100)}%</small></div><div class="bar"><i style="width:${Math.round(s.cnt/maxSlot*100)}%"></i></div></div>`).join('')}
  </div>
 </div>
 ${inactive.length?`<div class="card">
  <div class="row"><b>Alertas de retención (+7 días sin venir)</b><small>${inactive.length}</small></div>
  <div style="margin-top:6px">${inactive.slice(0,6).map(({u,last,daysAway})=>{
   const wa=u.phone?`<a class="ghost sm" target="_blank" rel="noopener" href="https://wa.me/${u.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+u.name+', te extrañamos en '+brand.name+'. ¿Cómo vas? ¡Te esperamos esta semana!')}">WhatsApp</a>`:'';
   return `<div class="alert-row">
    <div style="min-width:0"><b>${esc(u.name)}</b><br><small>${last?'Última vez hace '+daysAway+' días ('+fmtShort(last)+')':'Sin asistencias aún'}</small></div>
    <span style="display:flex;gap:6px;flex-shrink:0">${wa}<button type="button" class="ghost sm" data-a="stu" data-i="${u.id}">Ficha</button></span>
   </div>`;
  }).join('')}</div>
 </div>`:''}`;
}

function brandCard(){
 const b=getBrand();
 return `<div class="card">
  <div class="row">
   <div class="logo-wrap">${b.logo?`<img class="logo-img" src="${b.logo}" alt="${esc(b.name)}" referrerpolicy="no-referrer">`:''}<div><b>Personalizar gimnasio</b><br><small>${esc(b.name)} · ${esc(b.hours||'Sin horario')}</small></div></div>
   <button type="button" class="ghost sm" data-a="editbrand">Editar marca</button>
  </div>
 </div>`;
}

function brandModal(){
 const b=getBrand();
 let pendingLogo=b.logo||'';
 let pickedColor=b.accent;
 modal('Personalizar gimnasio',`
  <label>Nombre del gimnasio<input id="br-n" maxlength="40" value="${esc(b.name)}"></label>
  <label>Color principal<div class="swatch-row">${BRAND_SWATCHES.map(s=>`<button type="button" class="swatch ${s.c.toLowerCase()===b.accent.toLowerCase()?'on':''}" style="background:${s.c}" data-a="pickaccent" data-i="${s.c}" aria-label="${s.n}"></button>`).join('')}<input id="br-c" type="color" value="${esc(b.accent)}" style="width:42px;height:36px;padding:2px;border-radius:10px"></div></label>
  <label>Horario visible en Inicio<input id="br-h" maxlength="120" placeholder="Lun–Vie 6:00–22:00 · Sáb 8:00–14:00" value="${esc(b.hours||'')}"></label>
  <label>WhatsApp del gimnasio (con código de país)<input id="br-w" type="tel" maxlength="25" placeholder="5215512345678" value="${esc(b.whatsapp||'')}"></label>
  <label>Logo del gimnasio (opcional)<input id="br-logo" type="file" accept="image/*"></label>
  <div id="br-logo-wrap" class="row" style="${pendingLogo?'':'display:none'}"><img id="br-logo-prev" class="logo-img" style="width:48px;height:48px" src="${pendingLogo}" alt="Logo" referrerpolicy="no-referrer"><button type="button" class="ghost sm red" id="br-logo-rm">Quitar logo</button></div>
  <button type="button" class="ghost sm" data-a="resetbrand">Restaurar marca original</button>
 `,'Guardar marca',()=>{
  saveBrand({
   name:v('br-n'),
   accent:v('br-c')||pickedColor,
   hours:v('br-h'),
   whatsapp:v('br-w'),
   logo:pendingLogo
  });
  closeM();render();toast('Marca del gimnasio actualizada');
 });
 const colorInp=$('#br-c');
 if(colorInp)colorInp.addEventListener('input',()=>{pickedColor=colorInp.value;document.querySelectorAll('.swatch').forEach(el=>el.classList.toggle('on',el.dataset.i.toLowerCase()===pickedColor.toLowerCase()))});
 const logoInp=$('#br-logo');
 if(logoInp)logoInp.addEventListener('change',async()=>{
  const f=logoInp.files&&logoInp.files[0];if(!f)return;
  try{
   pendingLogo=await compressImageFile(f,160,0.85);
   const pv=$('#br-logo-prev'),wr=$('#br-logo-wrap');
   if(pv)pv.src=pendingLogo;
   if(wr)wr.style.display='flex';
  }catch(err){toast('Imagen no compatible')}
 });
 const rmBtn=$('#br-logo-rm');
 if(rmBtn)rmBtn.addEventListener('click',()=>{pendingLogo='';const wr=$('#br-logo-wrap');if(wr)wr.style.display='none'});
}

function vMore(){
 const al=db.users.filter(u=>u.role==='alumno'),mo={};
 al.forEach(u=>{if(u.created){const m=u.created.slice(0,7);mo[m]=(mo[m]||0)+1}});
 const hoy=al.filter(u=>cks(u.id).includes(td())).map(u=>u.name);
 const pendientes=al.filter(u=>!cks(u.id).includes(td()));
 const top=(db.rankings||[]).slice().sort((a,b)=>b.monthCount-a.monthCount).slice(0,5);
 const isEmptyGym=isCloud()&&!db.plans.length&&!db.templates.length&&!db.classes.length;
 return `<h2>Panel del coach</h2>
 ${isEmptyGym?'<div class="card"><b>Inicio rápido</b><p class="mut" style="margin:6px 0 10px">Tu base de datos está lista y vacía. Carga planes, una plantilla base, clases y un aviso de bienvenida con un clic.</p><button class="btn" data-a="seed">Cargar datos de ejemplo</button></div>':''}
 ${businessMetricsCard()}
 ${vChallengesCard(true)}
 ${brandCard()}
 ${vPrefsCard()}
 <div class="card">
  <div class="row"><b>Asistencia de hoy</b><button class="ghost sm" data-a="qr">Ver QR / Pantalla grande</button></div>
  <div class="row" style="margin-top:6px"><small>Código del día</small><b class="num" style="font-size:28px;color:var(--ac);letter-spacing:.1em">${dayCode()}</b></div>
  <small>${hoy.length?'Check-in hoy: '+esc(hoy.join(', ')):'Nadie ha hecho check-in todavía.'}</small>
  ${pendientes.length?`<div class="row" style="margin-top:10px"><select id="mck-u"><option value="">Marcar asistencia manual...</option>${pendientes.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select><button class="ghost sm" data-a="mck">Marcar</button></div>`:''}
 </div>
 <div class="card"><div class="row"><b>Planes de membresía</b><button class="ghost sm" data-a="pnew">Nuevo plan</button></div>${db.plans.map(p=>`<div class="row"><small>${esc(p.name)}: ${p.days} días</small><span><b class="num">${money(p.price)}</b> <button class="x" data-a="pdel" data-i="${p.id}" aria-label="Eliminar plan">✕</button></span></div>`).join('')||'<small>Sin planes.</small>'}</div>
 <div class="card"><div class="row"><b>Técnica de ejercicios</b><button class="ghost sm" data-a="lnew">Agregar</button></div>${db.lib.map(l=>`<div class="row" style="margin-top:8px"><div style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer" data-a="guide" data-i="${esc(l.name)}">${guideThumbHtml(l.name,false)}<small style="color:var(--tx)">${esc(l.name)}${l.vid?' · video':''}</small></div><button class="x" data-a="ldel" data-i="${l.id}" aria-label="Eliminar">✕</button></div>`).join('')||'<small>Agrega consejos y enlaces de video. Los alumnos los ven junto a la guía visual del ejercicio.</small>'}</div>
 <div class="card"><b>Reportes</b><table><tr><th>Mes</th><th>Altas de alumnos</th></tr>${Object.keys(mo).sort().map(m=>`<tr><td>${m}</td><td class="num">${mo[m]}</td></tr>`).join('')||'<tr><td colspan="2"><small>Aún sin alumnos registrados.</small></td></tr>'}</table>
 <table><tr><th>Más constantes (este mes)</th><th>Asistencias</th></tr>${top.map(x=>`<tr><td>${esc(x.displayName)}</td><td class="num">${x.monthCount}</td></tr>`).join('')||'<tr><td colspan="2"><small>Aún sin asistencias.</small></td></tr>'}</table><button class="ghost" style="margin-top:8px" data-a="csv">Exportar pagos a CSV</button></div>`;
}

async function stuModal(id){
 const u=db.users.find(x=>x.id===id);if(!u)return;
 if(isCloud()){
  modal(esc(u.name),'<p class="mut">Cargando progreso desde Firestore...</p>');
  await FB.loadStudentDetails(id).catch(()=>{});
 }
 const L=db.logs[id]||{},ks=Object.keys(L).filter(k=>L[k].length),b=db.body[id]||[],lb=b[b.length-1];
 modal(esc(u.name),`<small>Racha: ${streak(id)} sem. · Asistencias del mes: ${monthCk(id)}${lb?' · Peso '+lb.kg+' kg':''}</small>
 ${vInjuryAlertBanner(id)}
 ${coachRecoverySummary(id)}
 ${vMuscleHeatmap(id,true)}
 ${ks.length?`<table><tr><th>Ejercicio</th><th>Récord</th><th>Última</th><th>RPE</th></tr>${ks.map(k=>{const h=L[k],e=h[h.length-1];return `<tr><td>${esc(cap(k))}</td><td class="num">${cvt(best(h),'kg')} kg</td><td>${fmtShort(e.d)}</td><td class="num">${e.rpe||'—'}</td></tr>`}).join('')}</table>`:'<p class="mut">Sin registros de pesos.</p>'}
 <button class="ghost" data-a="sturut" data-i="${u.id}">Editar rutina individual</button>
 <div class="row"><button type="button" class="ghost" style="flex:1" data-a="openchat" data-i="${u.id}">Mensajes${unreadCountForCoach(u.id)?' ('+unreadCountForCoach(u.id)+')':''}</button><button type="button" class="ghost" style="flex:1" data-a="cnote" data-i="${u.id}">Nota nutricional</button></div>
 <div class="row"><button type="button" class="ghost" style="flex:1" data-a="injury" data-i="${u.id}">Lesiones / Alertas</button><button type="button" class="ghost" style="flex:1" data-a="deload" data-i="${u.id}">${getStudentClinic(u.id).deloadActive?'Restaurar volumen':'Semana descarga'}</button></div>
 <label>Reemplazar con plantilla<select id="as"><option value="">Elegir plantilla</option>${db.templates.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>
 ${u.id!==me.id?`<button class="ghost" data-a="role" data-i="${u.id}">${u.role==='coach'?'Cambiar a Alumno':'Ascender a Coach'}</button>`:''}`,'Asignar plantilla',async()=>{
  const t=db.templates.find(x=>x.id===v('as'));if(!t)return toast('Elige una plantilla');
  const c=JSON.parse(JSON.stringify(t.routine));c.d.forEach(L=>L.forEach(x=>x.id=uid()));
  db.routines[id]=c;closeM();toast('Rutina asignada a '+u.name);
  if(isCloud())await FB.saveRoutine(id,c).catch(()=>{});else saveLocal();
 });
}
function planModal(){modal('Nuevo plan',`<label>Nombre<input id="pn" maxlength="80"></label><div class="set" style="grid-template-columns:1fr 1fr"><label>Días<input id="pdy" type="number" min="1" max="3650" value="30"></label><label>Precio<input id="ppr" type="number" min="0" max="1000000" step="any"></label></div>`,'Crear',async()=>{
 const n=v('pn').trim().slice(0,80);if(!n)return toast('Escribe un nombre');
 const p={id:'plan_'+uid(),name:n,days:Math.max(1,Math.min(3650,parseInt(v('pdy'))||30)),price:Math.max(0,+v('ppr')||0)};
 db.plans.push(p);closeM();render();toast('Plan creado');
 if(isCloud())await FB.createPlan(p).catch(()=>{});else saveLocal();
})}
function libModal(){
 const cat=exerciseCatalog();
 const opts=cat.map(n=>`<option value="${esc(n)}"></option>`).join('');
 modal('Técnica de ejercicio',`<label>Ejercicio (elige o escribe)<input id="ln" list="lib-catalog" maxlength="100" autocomplete="off" placeholder="Ej: Press de banca"></label><datalist id="lib-catalog">${opts}</datalist><div id="ex-sug" class="sug"></div><label>Consejo de técnica<textarea id="lt" rows="3" maxlength="1000"></textarea></label><label>Enlace de video HTTPS (opcional)<input id="lv" type="url" maxlength="500" placeholder="https://youtube.com/..."></label>`,'Guardar',async()=>{
  const raw=v('ln').trim().slice(0,100),vid=v('lv').trim();
  if(!raw)return toast('Escribe el ejercicio');
  if(vid&&!/^https:\/\/.+/.test(vid))return toast('El enlace debe empezar por https://');
  const n=exerciseCatalog().find(c=>norm(c)===norm(raw))||raw;
  const g={id:'ex_'+uid(),name:n,tip:v('lt').trim().slice(0,1000),vid};
  db.lib.push(g);closeM();render();toast('Técnica guardada');
  if(isCloud())await FB.createExerciseGuide(g).catch(()=>{});else saveLocal();
 });
 filterExSuggestions('','ln');
 const inp=$('#ln');
 if(inp)inp.addEventListener('input',()=>filterExSuggestions(inp.value,'ln'));
}
async function csv(){
 if(isCloud()){toast('Generando CSV...');await FB.loadAllPaymentsForCsv().catch(()=>{})}
 const rows=[['Alumno','Fecha','Monto','Método']];db.users.forEach(u=>(u.hist||[]).forEach(p=>rows.push([u.name,p.d,p.amt,p.m])));
 const b=new Blob(['\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='pagos-forja.csv';a.click();
}
