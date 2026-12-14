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

 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Métricas del negocio</h2><span class="card-tag">${al.length} alumnos</span></div>
  <div class="card-body">
   <div class="kpi-grid">
    <div class="kpi-cell"><small>Ingresos mes</small><b class="num" style="color:var(--ac)">${money(curInc)}</b><small>${prevInc>0?(incDelta>=0?'+':'')+incDelta+'% vs mes ant.':'Mes actual'}</small></div>
    <div class="kpi-cell"><small>Retención activa</small><b class="num" style="color:var(--ok)">${retPct}%</b><small>${activeCnt} de ${al.length} al corriente</small></div>
    <div class="kpi-cell"><small>Asistencias mes</small><b class="num">${moCheckins}</b><small>Check-ins registrados</small></div>
    <div class="kpi-cell"><small>Sin venir (+7d)</small><b class="num" style="color:${inactive.length?'var(--warn)':'var(--ok)'}">${inactive.length}</b><small>${inactive.length?'Ver en Alumnos':'Todos activos'}</small></div>
   </div>
   <div><small>Ingresos últimos 6 meses</small><div style="margin-top:6px">${svgRevenueBars(months)}</div></div>
   <div><small>Demanda por horario (clases y reservas)</small>
    ${slots.map(s=>`<div style="margin-top:6px"><div class="row"><small>${s.lbl}</small><small class="num">${Math.round(s.cnt/maxSlot*100)}%</small></div><div class="bar"><i style="width:${Math.round(s.cnt/maxSlot*100)}%"></i></div></div>`).join('')}
   </div>
  </div>
 </article>`;
}

function copyGymInviteLink(){
 const brand=getBrand();
 const url=location.origin+location.pathname;
 const text=`¡Únete a ${brand.name}! Abre nuestra app para ver tus rutinas, reservar clases y registrar tu progreso: ${url}`;
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(url).then(()=>toast('Enlace del gimnasio copiado ✓')).catch(()=>toast('Enlace: '+url));
 }else{
  toast('Enlace: '+url);
 }
 return text;
}

function brandCard(){
 const b=getBrand();
 const logoSrc=b.logo||'icons/forja-avatar.svg';
 const url=location.origin+location.pathname;
 const waShare=`https://wa.me/?text=${encodeURIComponent('¡Únete a '+b.name+'! Aquí tienes el acceso a la app de rutinas, clases y progreso: '+url)}`;
 return `<article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Personalizar gimnasio</h2><button type="button" class="card-tag neu" data-a="editbrand">Editar marca</button></div>
  <div class="card-body">
   <div class="logo-wrap"><img class="logo-img" src="${logoSrc}" alt="${esc(b.name)}" referrerpolicy="no-referrer"><div><b>${esc(b.name)}</b><br><small>${esc(b.hours||'Sin horario')}</small></div></div>
   <div class="row" style="padding-top:6px;border-top:1px solid var(--line)"><small>Invita nuevos alumnos con un toque</small><span style="display:flex;gap:6px;flex-shrink:0"><button type="button" class="ghost sm" data-a="copyinvite">Copiar enlace</button><a class="ghost sm" target="_blank" rel="noopener" href="${waShare}">WhatsApp</a></span></div>
  </div>
 </article>`;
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
 const isEmptyGym=isCloud()&&!db.plans.length&&!db.templates.length&&!db.classes.length;
 const sub=getSub('more','biz');
 const head=`<div class="pg-head"><h2>Gestión</h2>${sub==='plans'?'<button class="ghost sm" data-a="pnew">+ Nuevo plan</button>':''}</div>
 ${subTabsHtml('more',[['biz','Negocio'],['plans','Planes'],['settings','Ajustes']])}`;

 if(sub==='plans'){
  return head
   +(isEmptyGym?'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Inicio rápido</h2><span class="card-tag">Cloud</span></div><div class="card-body"><p class="mut" style="margin:0">Tu base de datos está lista y vacía. Carga planes, una plantilla base, clases y un aviso de bienvenida con un clic.</p><button class="btn" data-a="seed">Cargar datos de ejemplo</button></div></article>':'')
   +`<article class="card-box"><div class="card-head"><h2 class="card-head-title">Planes de membresía</h2><span class="card-tag">${db.plans.length}</span></div>
   <div class="card-body" style="gap:0">${db.plans.map(p=>`<div class="alert-row"><div><b>${esc(p.name)}</b><br><small>${p.days} días</small></div><span style="display:flex;align-items:center;gap:8px"><b class="num">${money(p.price)}</b> <button class="x" data-a="pdel" data-i="${p.id}" aria-label="Eliminar plan">✕</button></span></div>`).join('')||'<small>Sin planes creados.</small>'}</div></article>`;
 }

 if(sub==='settings'){
  return head+brandCard()+vPrefsCard();
 }

 // Default sub-tab: 'biz'
 return head
  +(isEmptyGym?'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Inicio rápido</h2><span class="card-tag">Cloud</span></div><div class="card-body"><p class="mut" style="margin:0">Carga planes, plantilla base, clases y bienvenida en 1 clic.</p><button class="btn" data-a="seed">Cargar datos de ejemplo</button></div></article>':'')
  +businessMetricsCard()
  +`<article class="card-box"><div class="card-head"><h2 class="card-head-title">Reportes y exportación</h2><button type="button" class="card-tag neu" data-a="csv">Exportar CSV</button></div>
  <div class="card-body"><table><tr><th>Mes</th><th>Altas de alumnos</th></tr>${Object.keys(mo).sort().map(m=>`<tr><td>${m}</td><td class="num">${mo[m]}</td></tr>`).join('')||'<tr><td colspan="2"><small>Aún sin alumnos registrados.</small></td></tr>'}</table></div></article>`;
}

async function stuModal(id){
 const u=db.users.find(x=>x.id===id);if(!u)return;
 if(isCloud()){
  modal(esc(u.name),'<p class="mut">Cargando progreso desde Firestore...</p>');
  await FB.loadStudentDetails(id).catch(()=>{});
 }
 const L=db.logs[id]||{},ks=Object.keys(L).filter(k=>L[k].length),b=db.body[id]||[],lb=b[b.length-1];
 const lastAct=lastActiveDate(id),away=lastAct?diff(lastAct,td()):999;
 const lastActTxt=!lastAct?'Sin actividad':away===0?'Hoy':away===1?'Ayer':'Hace '+away+'d';
 modal(esc(u.name),`<div class="kpi-grid">
  <div class="kpi-cell"><small>Racha</small><b class="num" style="color:var(--ac)">${streak(id)} sem</b></div>
  <div class="kpi-cell"><small>Asistencias mes</small><b class="num">${monthCk(id)} días</b></div>
  <div class="kpi-cell"><small>Última sesión</small><b style="font-size:14px;color:${away>=7?'var(--warn)':'var(--tx)'}">${lastActTxt}</b></div>
  <div class="kpi-cell"><small>${lb?'Peso corporal':'Ejercicios'}</small><b class="num">${lb?lb.kg+' kg':ks.length}</b></div>
 </div>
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
