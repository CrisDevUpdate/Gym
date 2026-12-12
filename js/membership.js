// membership.js: Membresía y pagos: dashboard del alumno y panel del coach
function status(u){
 if(u.freeze)return{c:'ice',t:'Congelada'};
 if(!u.last)return{c:'bad',t:'Sin pagos'};
 const l=diff(td(),dueOf(u));
 if(l<0)return{c:'bad',t:'Vencido'};
 if(l<=db.settings.window)return{c:'warn',t:'Por vencer - faltan '+l+(l===1?' día':' días')};
 return{c:'ok',t:'Activo'};
}
function vHome(){
 const s=status(me),due=me.last?dueOf(me):null,r=db.routines[me.id],t=r?r.d[today()]:[];
 const L=db.logs[me.id]||{},ks=Object.keys(L),prs=ks.filter(k=>L[k].length).length;
 const wk=ks.reduce((n,k)=>n+L[k].filter(e=>diff(e.d,td())<7).length,0);
 return `<div><small>Hola,</small><h1>${esc(me.name)}</h1></div>
 <div class="card mem ${s.c}"><div class="row"><b>Membresía</b><span class="pill ${s.c}">${s.t}</span></div>
 <div class="dates"><div><small>Último pago</small><b>${me.last?fmt(me.last):'—'}</b></div><div><small>Próximo vencimiento</small><b>${due?fmt(due):'—'}</b></div></div></div>
 ${(s.c==='bad'||s.c==='ice'||s.c==='warn'&&db.settings.remind)?`<div class="card mem ${s.c}"><b>${s.c==='ice'?'Tu membresía está congelada':s.t==='Sin pagos'?'Aún no tienes un pago registrado':s.c==='bad'?'Tu membresía venció':'Tu membresía vence pronto'}</b><br><small>Acércate a recepción o escribe a tu coach para renovar.</small></div>`:''}
 <div class="card"><div class="row"><b>Hoy, ${DN[today()].toLowerCase()}${r&&r.l[today()]?': '+esc(r.l[today()]):''}</b><button class="ghost" data-a="tab" data-i="rut">Ver rutina</button></div>
 <p class="mut" style="margin:8px 0 0">${t.length?t.map(x=>esc(x.n)).join(', '):'Día libre. Agrega ejercicios en Mi rutina.'}</p></div>
 ${vRenew()}${vMsgs()}${vAttend()}
 <div class="card stats"><div><b>${wk}</b><small>registros esta semana</small></div><div><b>${prs}</b><small>ejercicios con récord</small></div><div><b>${ks.reduce((n,k)=>n+L[k].length,0)}</b><small>sesiones totales</small></div></div>${vBadges()}${vRank()}`;
}
const blocked=()=>me.role==='alumno'&&(!!me.freeze||db.settings.block&&!!me.last&&status(me).c==='bad');
const blockMsg=()=>me.freeze?'Tu membresía está congelada. Habla con tu coach para reanudarla':'Tu membresía venció. Renueva para continuar';
let pf='all',pq='';
const left=u=>u.freeze?999:u.last?diff(td(),dueOf(u)):-999;
function digest(){if(!db.settings.digest)return'';const al=db.users.filter(u=>u.role==='alumno'),hoy=al.flatMap(u=>(u.hist||[]).filter(p=>p.d===td())),n=c=>al.filter(u=>status(u).c===c).length;
 return `<div class="card"><div class="row"><b>Resumen de hoy</b><small>${fmt(td())}</small></div><small>${hoy.length} pagos hoy (${money(hoy.reduce((a,p)=>a+p.amt,0))}) · ${n('warn')} por vencer · ${n('bad')} vencidos</small></div>`}
function stuCards(){
 const q=pq.trim().toLowerCase(),L=db.users.filter(u=>u.role==='alumno'&&(pf==='all'||status(u).c===pf)&&(!q||(u.name+' '+u.email).toLowerCase().includes(q))).sort((a,b)=>left(a)-left(b));
 return L.map(u=>{const s=status(u),l=left(u),pl=db.plans.find(p=>p.id===u.plan),sh={ok:'Activo',warn:'Por vencer',bad:u.last?'Vencido':'Sin pagos',ice:'Congelada'}[s.c],
  nt=u.freeze?'Pausada desde '+fmt2(u.freeze.since):!u.last?'':s.c==='bad'?'Venció hace '+(-l)+(l===-1?' día':' días'):s.c==='warn'?'Vence en '+l+(l===1?' día':' días'):'',
  wa=u.phone&&s.c!=='ok'?`<a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${u.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+u.name+', tu membresía en Forja Gym '+(s.c==='bad'?'venció':'vence pronto')+'. ¿Te esperamos para renovarla?')}">WhatsApp</a>`:'';
  return `<article class="card stu"><header class="row"><div class="who"><div class="av">${esc(ini(u.name))}</div><div style="min-width:0"><h3>${esc(u.name)}</h3><small>${esc(u.email)}</small></div></div><span class="bd ${s.c}">${sh}</span></header>
  <div class="plan"><div><small>Plan actual</small><b>${esc(pl?pl.name:'Personalizado')}</b></div><div class="rt"><small>Próximo cobro</small>${nt?`<span class="nt ${s.c}">${nt}</span>`:''}<b class="mono">${u.freeze?'En pausa':u.last?fmt2(dueOf(u)):'—'}</b></div></div>
  <footer class="row"><small>Asistencia: ${monthCk(u.id)} sesiones/mes</small><div class="row" style="gap:6px"><button class="ib" data-a="stu" data-i="${u.id}" aria-label="Rutina de ${esc(u.name)}">📋</button>${u.last&&!u.freeze?`<button class="ib" data-a="frz" data-i="${u.id}" aria-label="Congelar a ${esc(u.name)}">❄</button>`:''}<button class="ib" data-a="cfg" data-i="${u.id}" aria-label="Configurar a ${esc(u.name)}">⚙</button></div></footer>
  <div class="row" style="gap:6px">${u.freeze?`<button class="btn" style="flex:1" data-a="rsm" data-i="${u.id}">Reanudar membresía</button>`:`<button class="${s.c==='ok'?'ghost':'btn'}" style="flex:1" data-a="pay" data-i="${u.id}">Registrar pago${u.price?' ('+money(u.price)+')':''}</button>`}<button class="ib" data-a="hist" data-i="${u.id}" aria-label="Historial de pagos">🧾</button>${wa}</div></article>`}).join('')||'<div class="card"><b>Sin coincidencias</b><br><small>Prueba con otro nombre o cambia el filtro de estado.</small></div>';
}
function vPay(){
 const n=db.users.filter(u=>u.role==='alumno').length;
 return `<div class="row"><div><h1>Gestión de alumnos</h1><small>${n} inscritos · ${db.classes.length} clases activas</small></div><button class="btn" style="width:auto" data-a="snew">+ Nuevo</button></div>
 <input id="ss" type="search" placeholder="Buscar por nombre o correo..." aria-label="Buscar por nombre o correo" value="${esc(pq)}">
 <div class="seg">${[['all','Todos'],['ok','Activos'],['warn','Vence'],['bad','Vencido']].map(f=>`<button class="${pf===f[0]?'on':''}" data-a="pf" data-i="${f[0]}">${f[1]}</button>`).join('')}</div>${vOps()}${digest()}<div id="slist" style="display:flex;flex-direction:column;gap:12px">${stuCards()}</div>`;
}
function newStudentModal(){modal('Nuevo alumno',`<label>Nombre<input id="sn"></label><label>Correo<input id="se" type="email"></label><label>Contraseña inicial<input id="sp" type="password" placeholder="Mínimo 6 caracteres"></label><label>Plan<select id="sl">${db.plans.map(p=>`<option value="${p.id}">${esc(p.name)} (${p.days} d, ${money(p.price)})</option>`).join('')}</select></label>`,'Crear alumno',async()=>{
 const n=v('sn').trim(),e=v('se').trim().toLowerCase(),p=v('sp');
 if(!n||!e.includes('@')||p.length<6)return toast('Completa nombre, correo y contraseña de 6+ caracteres');
 if(db.users.some(x=>x.email===e))return toast('Ese correo ya está registrado');
 const pl=db.plans.find(x=>x.id===v('sl'))||{id:'',days:db.settings.cycle,price:0};
 db.users.push({id:uid(),name:n,email:e,pw:await H(p),role:'alumno',unit:'kg',days:pl.days,price:pl.price,plan:pl.id,method:'Efectivo',created:td(),hist:[]});save();closeM();render();toast('Alumno creado')})}
