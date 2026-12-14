// membership.js: Membresía y pagos: dashboard del alumno y panel avanzado del coach (buscador, alta manual, pagos editables y anulación)
function status(u){
 if(!u.last)return{c:'bad',t:'Sin pagos'};
 const l=diff(td(),addD(u.last,u.days||30));
 if(l<0)return{c:'bad',t:'Vencido'};
 if(l<=5)return{c:'warn',t:'Por vencer · faltan '+l+(l===1?' día':' días')};
 return{c:'ok',t:'Activo'};
}
function vHome(){
 const s=status(me),due=me.last?addD(me.last,me.days||30):null,r=db.routines[me.id],t=r?r.d[today()]:[];
 const sub=getSub('home','today');
 const unread=unreadCountForStudent(me.id);
 const brand=getBrand();
 const gymWa=brand.whatsapp?`<a class="ghost sm" target="_blank" rel="noopener" href="https://wa.me/${brand.whatsapp.replace(/\D/g,'')}">WhatsApp</a>`:'';
 const header=`${guidedBannerHtml()}<section class="greet-blk" aria-label="Saludo y estado de membresía">
  <div class="greet-top"><span class="greet-kicker">Hola,</span><h1>${esc(me.name)}</h1></div>
  <div class="status-tag ${s.c}"><i aria-hidden="true"></i><span>${esc(s.t)}</span></div>
 </section>
 ${subTabsHtml('home',[['today','Hoy'],['wellness','Bienestar'],['account','Cuenta',unread||0]])}`;

 if(sub==='wellness'){
  return header+vNutrition()+vRecoveryAndCardio();
 }

 if(sub==='account'){
  const u=(me.unit||'kg').toUpperCase();
  const isLight=getTheme()==='light';
  return header+`
  <article class="card-box mem ${s.c}">
   <div class="card-head"><h2 class="card-head-title">Estado de membresía</h2><span class="pill ${s.c}">${esc(s.t)}</span></div>
   <div class="card-body">
    <div class="dates" style="margin-top:0"><div><small>Último pago</small><b>${me.last?fmt(me.last):'—'}</b></div><div><small>Próximo vencimiento</small><b>${due?fmt(due):'—'}</b></div></div>
    ${s.c!=='ok'?`<small>${s.t==='Sin pagos'?'Aún no tienes un pago registrado.':'Acércate a recepción o escribe a tu coach para renovar.'}</small>`:''}
   </div>
  </article>
  ${vStudentInboxCard()}
  <article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Ajustes y plan</h2></div>
   <div class="card-body" style="padding-top:6px;padding-bottom:6px">
    <div class="action-list">
     <button type="button" class="action-row" data-a="editprofile"><div><b>Mi perfil</b><br><small>${esc(me.name)}${me.phone?' · '+esc(me.phone):' · Agrega tu WhatsApp'}</small></div><span class="chev">Editar</span></button>
     <button type="button" class="action-row" data-a="onboard"><div><b>Plan y macros personalizados</b><br><small>Recalcula calorías, proteína, agua y rutina ideal</small></div><span class="chev">›</span></button>
     <button type="button" class="action-row" data-a="progunit"><div><b>Unidad de peso</b><br><small>Actual: ${u}</small></div><span class="chev">${u}</span></button>
     <button type="button" class="action-row" data-a="theme"><div><b>Apariencia</b><br><small>Tema ${isLight?'claro':'oscuro'}</small></div><span class="chev">Cambiar</span></button>
     ${typeof canInstallApp==='function'&&canInstallApp()?`<button type="button" class="action-row" data-a="installapp"><div><b>Instalar app en el teléfono</b><br><small>Acceso directo sin barras del navegador</small></div><span class="chev">Instalar</span></button>`:''}
     <button type="button" class="action-row" data-a="backup"><div><b>Respaldo local</b><br><small>Exportar o restaurar copia (.json)</small></div><span class="chev">›</span></button>
    </div>
   </div>
  </article>
  ${brand.hours||gymWa?`<div class="card row"><div><b>${esc(brand.name)}</b>${brand.hours?`<br><small>${esc(brand.hours)}</small>`:''}</div>${gymWa}</div>`:''}`;
 }

 // Default sub-tab: 'today' (forged industrial cockpit)
 const tw=getTodayWell(me.id);
 const st=streak(me.id);
 const waterL=(tw.waterMl/1000).toFixed(1)+'L';
 const dayTag=t.length?(r&&r.l[today()]?r.l[today()]:t.length+' ejercicios'):'Descanso';
 const memSubCls=s.c==='ok'?'ok':s.c==='warn'?'warn':'bad';
 const memSubTxt=s.c==='ok'?'Membresía OK':s.c==='warn'?'Membresía Pronto':'Membresía !';
 return header+`
 ${s.c!=='ok'?`<div role="alert" class="alert-card ${s.c==='bad'?'bad':''}"><div class="alert-main">${UI_SVG.warn}<div class="alert-txt"><span class="alert-title">${s.t==='Sin pagos'?'Membresía pendiente':s.c==='bad'?'Tu membresía venció':'Tu membresía vence pronto'}</span><span class="alert-desc">Toca para ver fechas y contacto del gimnasio.</span></div></div><button type="button" class="alert-cta" data-a="subtab" data-g="home" data-i="account">Ver</button></div>`:''}
 ${vOnboardingPrompt()}
 <article class="card-box">
  <div class="card-head">
   <div class="card-head-l">${UI_SVG.cal}<h2 class="card-head-title">Hoy · ${DN[today()]}</h2></div>
   <span class="card-tag">${esc(dayTag)}</span>
  </div>
  <div class="card-body">
   ${t.length
    ?`<div class="row"><small>${t.length} ejercicios programados para hoy</small><button type="button" class="ghost sm" data-a="tab" data-i="rut">Ver semana</button></div>
      <button type="button" class="btn" data-a="startwk" data-i="${today()}">Iniciar entrenamiento (${t.length})</button>
      <div class="home-ex-strip">${t.map((x,idx)=>{const g=getExerciseGuide(x.n);return `<button type="button" class="home-ex-card" data-a="homeex" data-i="${idx}"><img src="${g.img}" alt="${esc(x.n)}" referrerpolicy="no-referrer" loading="lazy"><div><b>${esc(x.n)}</b><small>${x.s}×${x.r} · ${esc(g.areaLabel)}</small></div></button>`}).join('')}</div>`
    :`<div class="row"><p class="mut" style="margin:0">Día libre. Puedes descansar o elegir un plan en Rutina.</p><button type="button" class="ghost sm" data-a="tab" data-i="rut">Ver semana</button></div>`}
  </div>
 </article>
 ${typeof vNextClassCard==='function'?vNextClassCard():''}
 <section class="quick-strip" aria-label="Métricas rápidas">
  <div class="q-tile" role="button" tabindex="0" data-a="subtab" data-g="home" data-i="wellness">
   <div class="q-head"><span class="q-lbl">Agua hoy</span>${UI_SVG.drop}</div>
   <div class="q-foot"><span class="q-val">${waterL}</span><div class="q-foot-row"><span class="q-sub">${tw.prot}g prot.</span><button type="button" class="q-mini-btn" data-a="addwater" data-i="250" aria-label="Sumar 250 ml de agua">+250</button></div></div>
  </div>
  <button type="button" class="q-tile hi" data-a="tab" data-i="prog">
   <div class="q-head"><span class="q-lbl">Racha</span>${UI_SVG.flame}</div>
   <div class="q-foot"><span class="q-val">${st} sem</span><span class="q-sub">${thisWeekCount(me.id)}/${getWeeklyGoal(me.id)} días</span></div>
  </button>
  <button type="button" class="q-tile" data-a="subtab" data-g="home" data-i="account">
   <div class="q-head"><span class="q-lbl">Coach</span>${UI_SVG.chat}</div>
   <div class="q-foot"><span class="q-val sm">${unread?unread+' nuevo'+(unread>1?'s':''):'Mensajes'}</span><span class="q-sub ${memSubCls}">${memSubTxt}</span></div>
  </button>
 </section>
 ${vAttend()}`;
}
let pf='all';
const left=u=>u.last?diff(td(),addD(u.last,u.days||30)):-999;
function vPay(){
 const al=db.users.filter(u=>u.role==='alumno'),c={ok:0,warn:0,bad:0};al.forEach(u=>c[status(u).c]++);
 const mo=td().slice(0,7),inc=al.reduce((n,u)=>n+(u.hist||[]).filter(p=>p.d.startsWith(mo)).reduce((a,p)=>a+p.amt,0),0);
 const inactive=inactiveStudents(7);
 const unreadTotal=al.reduce((n,u)=>n+unreadCountForCoach(u.id),0);
 const alertsBadge=unreadTotal+inactive.length;
 const sub=getSub('pay','list');
 const head=`<div class="pg-head"><h2>Alumnos</h2><button class="ghost sm" data-a="newstu">+ Nuevo alumno</button></div>
 ${subTabsHtml('pay',[['list','Directorio y pagos'],['inbox','Mensajes y alertas',alertsBadge||0]])}`;

 if(sub==='inbox'){
  const brand=getBrand();
  const inboxHtml=vCoachInboxCard()||'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Buzón de alumnos</h2></div><div class="card-body"><small>No hay conversaciones activas con alumnos todavía.</small></div></article>';
  const retHtml=inactive.length?`<article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Alertas de retención (+7 días)</h2><span class="card-tag">${inactive.length}</span></div>
   <div class="card-body" style="gap:0">${inactive.slice(0,10).map(({u,last,daysAway})=>{
    const wa=u.phone?`<a class="ghost sm" target="_blank" rel="noopener" href="https://wa.me/${u.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+u.name+', te extrañamos en '+brand.name+'. ¿Cómo vas? ¡Te esperamos esta semana!')}">WhatsApp</a>`:'';
    return `<div class="alert-row">
     <div style="min-width:0"><b>${esc(u.name)}</b><br><small>${last?'Última vez hace '+daysAway+' días ('+fmtShort(last)+')':'Sin asistencias aún'}</small></div>
     <span style="display:flex;gap:6px;flex-shrink:0">${wa}<button type="button" class="ghost sm" data-a="stu" data-i="${u.id}">Ficha</button></span>
    </div>`;
   }).join('')}</div>
  </article>`:'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Retención al día</h2><span class="pill ok">OK</span></div><div class="card-body"><small>Todos tus alumnos han entrenado en los últimos 7 días.</small></div></article>';
  return head+inboxHtml+retHtml;
 }

 const q=norm(stuSearch),brand=getBrand();
 const inactiveSet=new Set(inactive.map(x=>x.u.id));
 const L=al
  .filter(u=>pf==='all'||(pf==='idle'?inactiveSet.has(u.id):status(u).c===pf))
  .filter(u=>!q||norm(u.name).includes(q)||norm(u.email).includes(q))
  .sort((a,b)=>left(a)-left(b));
 const filters=[
  ['all','Todos'],
  ['ok','Activos'],
  ['warn','Por vencer'+(c.warn?' ('+c.warn+')':'')],
  ['bad','Vencidos'+(c.bad?' ('+c.bad+')':'')],
  ['idle','Inactivos'+(inactive.length?' ('+inactive.length+')':'')]
 ];
 return head+`
 <article class="card-box">
  <div class="card-head"><h2 class="card-head-title">Resumen de membresías</h2><span class="card-tag">${money(inc)} mes</span></div>
  <div class="card-body"><div class="stats"><div><b class="num" style="color:var(--ok)">${c.ok}</b><small>activos</small></div><div><b class="num" style="color:var(--warn)">${c.warn}</b><small>por vencer</small></div><div><b class="num" style="color:var(--bad)">${c.bad}</b><small>vencidos</small></div></div></div>
 </article>
 <input id="stu-search" type="search" placeholder="Buscar alumno por nombre o correo..." value="${esc(stuSearch)}">
 <div class="days">${filters.map(f=>`<button class="chip ${pf===f[0]?'on':''}" data-a="pf" data-i="${f[0]}">${f[1]}</button>`).join('')}</div>`+
 (L.map(u=>{const s=status(u),lastSeen=lastActiveDate(u.id),away=lastSeen?diff(lastSeen,td()):999;
 const stW=streak(u.id),mCk=monthCk(u.id);
 const seenTxt=!lastSeen?'Sin actividad':away===0?'Entrenó hoy':away===1?'Ayer':'Hace '+away+'d';
 const wa=u.phone&&s.c!=='ok'?`<a class="ghost sm" target="_blank" rel="noopener" href="https://wa.me/${u.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+u.name+', tu membresía en '+brand.name+' '+(s.c==='bad'?'venció':'vence pronto')+'. ¿Te esperamos para renovarla?')}">Recordar por WhatsApp</a>`:'';
 return `<article class="card-box mem ${s.c}">
  <div class="card-head"><div style="min-width:0"><h2 class="card-head-title">${esc(u.name)}</h2><small>${esc(u.email)}</small></div><span class="pill ${s.c}">${s.t}</span></div>
  <div class="card-body">
   <div class="dates" style="margin-top:0"><div><small>Último pago</small><b>${u.last?fmt(u.last):'—'}</b></div><div><small>Vence</small><b>${u.last?fmt(addD(u.last,u.days||30)):'—'}</b></div></div>
   <div class="stu-meta-bar"><span>Racha <b>${stW} sem</b></span><span>Mes <b>${mCk} días</b></span><span>Última <b${away>=7?' style="color:var(--warn)"':''}>${seenTxt}</b></span></div>
   <div class="row"><button class="btn" data-a="paym" data-i="${u.id}">Registrar pago${u.price?' ('+money(u.price)+')':''}</button><button class="ghost" data-a="stu" data-i="${u.id}" aria-label="Ver progreso y rutina">Ficha</button><button class="ghost" data-a="hist" data-i="${u.id}" aria-label="Historial de pagos">Pagos</button><button class="ghost" data-a="cfg" data-i="${u.id}" aria-label="Configurar alumno">⚙</button></div>${wa?`<div>${wa}</div>`:''}
  </div>
 </article>`}).join('')||'<div class="card"><small>No hay alumnos que coincidan con este filtro.</small></div>');
}
function newStudentModal(){
 modal('Nuevo alumno',`<label>Nombre completo<input id="sn" maxlength="80" placeholder="Ej: Ana López"></label>
 <label>Correo<input id="se" type="email" maxlength="120" placeholder="ana@correo.com"></label>
 <label>WhatsApp con código de país (opcional)<input id="sw" type="tel" maxlength="30" placeholder="5215512345678"></label>
 <label>Plan<select id="spl"><option value="">Personalizado</option>${db.plans.map(p=>`<option value="${p.id}">${esc(p.name)} (${p.days} d, ${money(p.price)})</option>`).join('')}</select></label>
 <div class="set" style="grid-template-columns:1fr 1fr"><label>Días<input id="sdy" type="number" min="1" max="3650" value="30"></label><label>Mensualidad<input id="spr" type="number" min="0" max="1000000" step="any" value="350"></label></div>
 <label>Método habitual<select id="sm"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option></select></label>`,'Agregar alumno',async()=>{
  const name=v('sn').trim().slice(0,80),email=v('se').trim().toLowerCase().slice(0,120);
  if(!name)return toast('Escribe el nombre del alumno');
  if(!email||!email.includes('@'))return toast('Escribe un correo válido');
  if(db.users.some(u=>norm(u.email)===norm(email)))return toast('Ya existe un usuario con ese correo');
  const pl=db.plans.find(p=>p.id===v('spl'));
  const days=pl?pl.days:Math.max(1,Math.min(3650,parseInt(v('sdy'))||30));
  const price=pl?pl.price:Math.max(0,+v('spr')||0);
  const newId='stu_'+uid();
  const u={id:newId,uid:newId,name,email,role:'alumno',unit:'kg',days,price,method:v('sm')||'Efectivo',plan:pl?pl.id:'',phone:v('sw').trim().slice(0,30),last:'',created:td(),hist:[]};
  db.users.push(u);closeM();render();toast('Alumno agregado');
  if(isCloud())await FB.createStudent(u).catch(()=>{});else saveLocal();
 });
 const sel=$('#spl');
 if(sel)sel.addEventListener('change',()=>{const pl=db.plans.find(p=>p.id===sel.value);if(pl){if($('#sdy'))$('#sdy').value=pl.days;if($('#spr'))$('#spr').value=pl.price}});
}
function whatsappReceiptUrl(u,pay){
 const digits=String((u&&u.phone)||'').replace(/\D/g,'');
 if(!digits)return '';
 const brand=getBrand();
 const expDate=u.last?fmt(addD(u.last,u.days||30)):'—';
 const msg=`Hola ${u.name}, confirmamos tu pago en ${brand.name}:\n• Monto: ${money(pay.amt)}\n• Método: ${pay.m}\n• Fecha: ${fmt(pay.d)}\n• Membresía vigente hasta: ${expDate}\n¡Gracias por entrenar con nosotros!`;
 return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}
function editMyProfileModal(){
 if(!me)return;
 modal('Editar mi perfil',`
  <label>Tu nombre visible<input id="pf-n" maxlength="80" value="${esc(me.name||'')}"></label>
  <label>Tu WhatsApp con código de país (opcional)<input id="pf-p" type="tel" maxlength="30" placeholder="5215512345678" value="${esc(me.phone||'')}"></label>
  <small class="mut">Tu coach podrá enviarte recordatorios y comprobantes de pago si agregas tu número.</small>
 `,'Guardar cambios',async()=>{
  const name=v('pf-n').trim().slice(0,80);
  const phone=v('pf-p').replace(/[^\d+ -]/g,'').trim().slice(0,30);
  if(!name)return toast('Escribe tu nombre');
  me.name=name;
  me.phone=phone;
  const uObj=db.users.find(x=>x.id===me.id);
  if(uObj){uObj.name=name;uObj.phone=phone}
  closeM();render();toast('Perfil actualizado');
  if(isCloud()&&window.FB&&FB.updateMyProfile)await FB.updateMyProfile(name,phone).catch(()=>{});
  else saveLocal();
 });
}
function payModal(studentId){
 const u=db.users.find(x=>x.id===studentId);if(!u)return;
 modal('Registrar pago · '+esc(u.name),`<label>Monto<input id="pm-amt" type="number" min="0" max="1000000" step="any" value="${u.price||0}"></label>
 <label>Método<select id="pm-m">${['Efectivo','Transferencia','Tarjeta'].map(m=>`<option ${u.method===m?'selected':''}>${m}</option>`).join('')}</select></label>
 <label>Fecha del pago<input id="pm-d" type="date" value="${td()}"></label>`,'Confirmar pago',async()=>{
  const amt=Math.max(0,+v('pm-amt')||0),m=v('pm-m')||'Efectivo',d=v('pm-d')||td();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return toast('Fecha inválida');
  const pay={id:'pay_'+Date.now().toString(36)+'_'+uid(),d,amt,m};
  (u.hist=u.hist||[]).push(pay);
  u.hist.sort((a,b)=>a.d.localeCompare(b.d));
  u.last=u.hist[u.hist.length-1].d;
  const exp=fmt(addD(u.last,u.days||30));
  if(isCloud())FB.registerPayment(u,pay).catch(()=>{});else saveLocal();
  render();
  const waUrl=whatsappReceiptUrl(u,pay);
  if(waUrl){
   modal('Pago registrado ✓',`
    <div class="card-box"><div class="card-body">
     <div class="row"><small>Alumno</small><b>${esc(u.name)}</b></div>
     <div class="row"><small>Monto</small><b class="num" style="color:var(--ok)">${money(pay.amt)} · ${esc(pay.m)}</b></div>
     <div class="row"><small>Nuevo vencimiento</small><b>${exp}</b></div>
    </div></div>
    <a class="btn" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="${waUrl}">Enviar comprobante por WhatsApp ↗</a>
   `,'Listo',()=>{closeM();render()});
  }else{
   closeM();toast('Pago registrado. Vence el '+exp);
  }
 });
}
async function openHistModal(studentId){
 const u=db.users.find(x=>x.id===studentId);if(!u)return;
 if(isCloud()){modal('Pagos de '+esc(u.name),'<p class="mut">Cargando historial...</p>');await FB.loadStudentDetails(u.id).catch(()=>{})}
 const h=(u.hist||[]).slice().reverse();
 modal('Pagos de '+esc(u.name),h.length?`<table><tr><th>Fecha</th><th>Monto</th><th>Método</th><th></th></tr>${h.map((p,idx)=>{
  const pid=p.id||String(idx);
  const wa=whatsappReceiptUrl(u,p);
  return `<tr><td>${fmt(p.d)}</td><td class="num">${money(p.amt)}</td><td>${esc(p.m)}</td><td style="text-align:right;white-space:nowrap">${wa?`<a class="ghost sm" style="margin-right:4px" target="_blank" rel="noopener" href="${wa}" title="Enviar recibo por WhatsApp">WA</a>`:''}<button class="ghost sm red" data-a="delpay" data-i="${esc(u.id)}|${esc(pid)}|${esc(p.d)}|${p.amt}" aria-label="Anular pago">✕</button></td></tr>`;
 }).join('')}</table>`:'<p class="mut">Sin pagos registrados.</p>');
}
