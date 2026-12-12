// app.js: Arranque: render principal, acciones, eventos, init
function render(){
 const A=$('#app');
 if(!me){A.innerHTML=authView();return}
 const co=me.role==='coach',tabs=co?[['pay','💳','Alumnos'],['tpl','📋','Rutinas'],['cls','📅','Clases'],['rep','📊','Reportes'],['news','📰','Noticias'],['more','☰','Más']]:[['home','🏠','Inicio'],['rut','🏋️','Mi rutina'],['prog','📈','Progreso'],['cls','📅','Clases'],['news','📰','Noticias']];
 if(!tabs.some(t=>t[0]===tab)&&!(co&&tab==='cfg'))tab=tabs[0][0];
 const body={home:vHome,rut:vRut,prog:vProg,news:vNews,pay:vPay,tpl:vTpl,cls:vClasses,more:vMore,rep:vReports,cfg:vCfg}[tab]();
 A.innerHTML=`<header><span class="logo">FORJA GYM</span><span class="row">${co?`<button class="ghost" data-a="tab" data-i="cfg" aria-label="Configuración de cuenta">⚙ ${esc(me.name)}</button>`:`<small>${esc(me.name)}</small>`}<button class="ghost" data-a="out">Salir</button></span></header><main>${body}</main>
 <nav>${tabs.map(t=>`<button class="${t[0]===tab?'on':''}" data-a="tab" data-i="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</nav>`;
}
function act(a,d){const i=d.i;switch(a){
 case'am':am=i;break;
 case'login':login();return;case'reg':reg();return;
 case'out':me=null;ed=null;try{localStorage.removeItem(S)}catch(e){}break;
 case'tab':tab=i;ed=null;break;
 case'day':day=+i;break;
 case'close':closeM();return;case'ok':mcb&&mcb();return;
 case'addex':exModal(-1);return;case'editex':exModal(+i);return;
 case'delex':R().d[day].splice(+i,1);save();break;
 case'up':case'down':{const L=R().d[day],j=+i+(a==='up'?-1:1);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];save();break}
 case'label':modal('Grupo muscular del día',`<label>Ejemplo: Pecho, Espalda, Pierna<input id="lb" value="${esc(R().l[day])}"></label>`,'Guardar',()=>{R().l[day]=v('lb').trim();save();closeM();render()});return;
 case'log':{if(blocked())return toast(blockMsg());const x=R().d[day][+i];openLog(x.n,x.s,x.t);return}
 case'logk':if(blocked())return toast(blockMsg());openLog(cap(i),3);return;
 case'unit':me.unit=me.unit==='lb'?'kg':'lb';save();openLog(lg.name,lg.sets,lg.rest);render();return;
 case'base':modal('Rutinas base',`<small>Al cargar una, reemplaza tu rutina actual. Tu historial de pesos no se borra.</small>`+(db.templates.map(t=>`<button class="ghost" data-a="usebase" data-i="${t.id}">${esc(t.name)}</button>`).join('')||'<p class="mut">El coach aún no creó plantillas.</p>'));return;
 case'usebase':{const t=db.templates.find(x=>x.id===i),c=JSON.parse(JSON.stringify(t.routine));c.d.forEach(L=>L.forEach(x=>x.id=uid()));db.routines[me.id]=c;save();closeM();toast('Rutina cargada. Ya puedes personalizarla');break}
 case'pay':{const u=db.users.find(x=>x.id===i);u.last=td();u.extra=0;(u.hist=u.hist||[]).push({d:u.last,amt:+u.price||0,m:u.method||'Efectivo'});save();toast('Pago registrado. Vence el '+fmt(dueOf(u)));break}
 case'cfg':{const u=db.users.find(x=>x.id===i);modal('Configurar a '+esc(u.name),`<label>Días de membresía<input id="dd" type="number" min="1" value="${u.days||30}"></label><label>Plan<select id="dpl"><option value="">Personalizado</option>${db.plans.map(p=>`<option value="${p.id}" ${u.plan===p.id?'selected':''}>${esc(p.name)} (${p.days} d, ${money(p.price)})</option>`).join('')}</select></label><label>Mensualidad<input id="dp" type="number" min="0" step="any" value="${u.price||0}"></label><label>Método habitual<select id="dm">${['Efectivo','Transferencia','Tarjeta'].map(m=>`<option ${u.method===m?'selected':''}>${m}</option>`).join('')}</select></label><label>WhatsApp con código de país<input id="dw" type="tel" placeholder="5215512345678" value="${esc(u.phone||'')}"></label>`,'Guardar',()=>{u.days=Math.max(1,+v('dd')||30);u.price=+v('dp')||0;u.method=v('dm');const pl=db.plans.find(p=>p.id===v('dpl'));if(pl){u.plan=pl.id;u.days=pl.days;u.price=pl.price}else u.plan='';u.phone=v('dw').trim();save();closeM();render()});return}
 case'hist':{const u=db.users.find(x=>x.id===i),h=(u.hist||[]).slice().reverse();modal('Pagos de '+esc(u.name),h.length?`<table><tr><th>Fecha</th><th>Monto</th><th>Método</th></tr>${h.map(p=>`<tr><td>${fmt(p.d)}</td><td>${money(p.amt)}</td><td>${esc(p.m)}</td></tr>`).join('')}</table>`:'<p class="mut">Sin pagos registrados.</p>');return}
 case'ck':checkIn();break;
 case'bnew':bodyModal();return;
 case'book':bookClass(i);break;
 case'cnew':classModal();return;
 case'roster':rosterModal(i);return;
 case'cdel':db.classes=db.classes.filter(x=>x.id!==i);save();break;
 case'stu':stuModal(i);return;
 case'pnew':planModal();return;
 case'pdel':db.plans=db.plans.filter(x=>x.id!==i);save();break;
 case'lnew':libModal();return;
 case'ldel':db.lib=db.lib.filter(x=>x.id!==i);save();break;
 case'csv':csv();return;
 case'renew':renewModal();return;
 case'rqok':reqOk(i,true);break;case'rqno':reqOk(i,false);break;
 case'pimg':{const r=db.payreq.find(x=>x.id===i);modal('Comprobante',`<img src="${r.img}" alt="Comprobante" style="width:100%;border-radius:10px">`);return}
 case'rem':remModal();return;case'remk':{const u=db.users.find(x=>x.id===i);u.rem=td();save();return}
 case'bcast':bcastModal();return;case'inbox':inboxModal();return;case'chat':chatModal(i);return;
 case'notif':Notification.requestPermission().then(()=>{notifyDue();render()});return;
 case'frz':freezeModal(i);return;case'rsm':resume(i);break;
 case'phnew':photoModal();return;case'pview':photoView(i);return;
 case'cpay':setModal('Datos de pago','payInfo','text');return;
 case'per':rper=i;break;
 case'snew':newStudentModal();return;
 case'tg':db.settings[i]=!db.settings[i];save();break;
 case'cprof':profModal();return;
 case'cgym':setModal('Sede principal','gym','text');return;
 case'ccyc':setModal('Ciclo de renovación (días)','cycle','number',365);return;
 case'cwin':setModal('Ventana por vencer (días)','window','number',30);return;
 case'pf':pf=i;break;
 case'rest':startRest(i);return;case'rstop':stopRest();return;
 case'tnew':modal('Nueva plantilla',`<label>Nombre<input id="tnm"></label>`,'Crear',()=>{const n=v('tnm').trim();if(!n)return toast('Escribe un nombre');const t={id:uid(),name:n,routine:emptyR()};db.templates.push(t);ed=t.id;save();closeM();render()});return;
 case'tedit':ed=i;day=0;break;case'tback':ed=null;break;
 case'tdel':db.templates=db.templates.filter(x=>x.id!==i);ed=null;save();break;
 case'like':{const p=db.posts.find(x=>x.id===i),j=p.likes.indexOf(me.id);j<0?p.likes.push(me.id):p.likes.splice(j,1);save();break}
 case'pin':{const p=db.posts.find(x=>x.id===i);p.pin=!p.pin;save();break}
 case'delpost':db.posts=db.posts.filter(x=>x.id!==i);save();break;
 case'newpost':modal('Nueva publicación',`<label>Texto<textarea id="pt" rows="4"></textarea></label><label>Foto<input id="pi" type="file" accept="image/*"></label><label>Video corto (máx. 2.5 MB)<input id="pv" type="file" accept="video/*"></label><label style="flex-direction:row;align-items:center;gap:8px"><input id="pp" type="checkbox" style="width:auto"> Fijar arriba</label>`,'Publicar',async()=>{
  const f=$('#pi').files[0],g=$('#pv').files[0],p={id:uid(),by:me.name,ts:Date.now(),pin:$('#pp').checked,text:v('pt').trim(),likes:[]};
  if(g&&g.size>2.5e6)return toast('El video supera 2.5 MB');
  if(f)p.img=await img(f);if(g)p.vid=await rd(g);
  if(!p.text&&!p.img&&!p.vid)return toast('Agrega texto, foto o video');
  db.posts.push(p);save();closeM();render();toast('Publicado')});return;
 }render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset)});
document.addEventListener('change',e=>{if(e.target.id==='tn'&&ed){db.templates.find(t=>t.id===ed).name=e.target.value.trim()||'Sin nombre';save()}});
document.addEventListener('input',e=>{if(e.target.id==='ss'){pq=e.target.value;$('#slist').innerHTML=stuCards()}});
(async()=>{
 try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
 if(!db)await seed();
 norm();
 try{const s=localStorage.getItem(S);me=db.users.find(u=>u.id===s)}catch(e){}
 render();hashCk();notifyDue();window.addEventListener('hashchange',hashCk);
})();
