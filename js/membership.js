// membership.js: Membresía y pagos: dashboard del alumno y panel del coach
function status(u){
 if(!u.last)return{c:'bad',t:'Sin pagos'};
 const l=diff(td(),addD(u.last,u.days||30));
 if(l<0)return{c:'bad',t:'Vencido'};
 if(l<=5)return{c:'warn',t:'Por vencer - faltan '+l+(l===1?' día':' días')};
 return{c:'ok',t:'Activo'};
}
function vHome(){
 const s=status(me),due=me.last?addD(me.last,me.days||30):null,r=db.routines[me.id],t=r?r.d[today()]:[];
 const L=db.logs[me.id]||{},ks=Object.keys(L),prs=ks.filter(k=>L[k].length).length;
 const wk=ks.reduce((n,k)=>n+L[k].filter(e=>diff(e.d,td())<7).length,0);
 return `<div><small>Hola,</small><h1>${esc(me.name)}</h1></div>
 <div class="card mem ${s.c}"><div class="row"><b>Membresía</b><span class="pill ${s.c}">${s.t}</span></div>
 <div class="dates"><div><small>Último pago</small><b>${me.last?fmt(me.last):'—'}</b></div><div><small>Próximo vencimiento</small><b>${due?fmt(due):'—'}</b></div></div></div>
 ${s.c!=='ok'?`<div class="card mem ${s.c}"><b>${s.t==='Sin pagos'?'Aún no tienes un pago registrado':s.c==='bad'?'Tu membresía venció':'Tu membresía vence pronto'}</b><br><small>Acércate a recepción o escribe a tu coach para renovar.</small></div>`:''}
 <div class="card"><div class="row"><b>Hoy, ${DN[today()].toLowerCase()}${r&&r.l[today()]?': '+esc(r.l[today()]):''}</b><button class="ghost" data-a="tab" data-i="rut">Ver rutina</button></div>
 <p class="mut" style="margin:8px 0 0">${t.length?t.map(x=>esc(x.n)).join(', '):'Día libre. Agrega ejercicios en Mi rutina.'}</p></div>
 ${vAttend()}
 <div class="card stats"><div><b>${wk}</b><small>registros esta semana</small></div><div><b>${prs}</b><small>ejercicios con récord</small></div><div><b>${ks.reduce((n,k)=>n+L[k].length,0)}</b><small>sesiones totales</small></div></div>${vBadges()}${vRank()}`;
}
let pf='all';
const left=u=>u.last?diff(td(),addD(u.last,u.days||30)):-999;
function vPay(){
 const al=db.users.filter(u=>u.role==='alumno'),c={ok:0,warn:0,bad:0};al.forEach(u=>c[status(u).c]++);
 const mo=td().slice(0,7),inc=al.reduce((n,u)=>n+(u.hist||[]).filter(p=>p.d.startsWith(mo)).reduce((a,p)=>a+p.amt,0),0);
 const L=al.filter(u=>pf==='all'||status(u).c===pf).sort((a,b)=>left(a)-left(b));
 return `<h2>Pagos de alumnos</h2>
 <div class="card stats"><div><b style="color:var(--ok)">${c.ok}</b><small>activos</small></div><div><b style="color:var(--warn)">${c.warn}</b><small>por vencer</small></div><div><b style="color:var(--bad)">${c.bad}</b><small>vencidos</small></div></div>
 <div class="card row"><small>Ingresos de este mes</small><b style="font-size:20px">${money(inc)}</b></div>
 <div class="days">${[['all','Todos'],['ok','Activos'],['warn','Por vencer'],['bad','Vencidos']].map(f=>`<button class="chip ${pf===f[0]?'on':''}" data-a="pf" data-i="${f[0]}">${f[1]}</button>`).join('')}</div>`+
 (L.map(u=>{const s=status(u),wa=u.phone&&s.c!=='ok'?`<a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${u.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+u.name+', tu membresía en Forja Gym '+(s.c==='bad'?'venció':'vence pronto')+'. ¿Te esperamos para renovarla?')}">Recordar por WhatsApp</a>`:'';
 return `<div class="card mem ${s.c}"><div class="row"><div><b>${esc(u.name)}</b><br><small>${esc(u.email)}</small></div><span class="pill ${s.c}">${s.t}</span></div>
 <div class="dates"><div><small>Último pago</small><b>${u.last?fmt(u.last):'—'}</b></div><div><small>Vence</small><b>${u.last?fmt(addD(u.last,u.days||30)):'—'}</b></div></div>
 <div class="row" style="margin-top:12px"><button class="btn" data-a="pay" data-i="${u.id}">Registrar pago${u.price?' ('+money(u.price)+')':''}</button><button class="ghost" data-a="stu" data-i="${u.id}" aria-label="Ver progreso">👤</button><button class="ghost" data-a="hist" data-i="${u.id}" aria-label="Historial de pagos">🧾</button><button class="ghost" data-a="cfg" data-i="${u.id}" aria-label="Configurar alumno">⚙</button></div>${wa?`<div style="margin-top:8px">${wa}</div>`:''}</div>`}).join('')||'<p class="mut">No hay alumnos en este filtro.</p>');
}
