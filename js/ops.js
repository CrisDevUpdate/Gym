// ops.js: operación del gimnasio: solicitudes de pago, recordatorios, congelar membresía, fotos, avisos y chat
// ---- Cobros: el alumno avisa su pago y el coach lo confirma ----
function vNotif(){return ('Notification' in window&&Notification.permission==='default')?`<div class="card row"><small>Recibe avisos de vencimiento en este dispositivo</small><button class="ghost" data-a="notif">Activar</button></div>`:''}
function vRenew(){
 const rq=db.payreq.filter(r=>r.u===me.id).sort((a,b)=>b.ts-a.ts)[0],pend=rq&&rq.st==='pend';
 return vNotif()+(me.freeze?'':`<div class="card"><div class="row"><b>Renovar membresía</b>${rq?`<span class="pill ${pend?'warn':rq.st==='ok'?'ok':'bad'}">${pend?'En revisión':rq.st==='ok'?'Confirmado':'Rechazada'}</span>`:''}</div>
 <small>${pend?'Tu coach confirmará el pago en cuanto lo reciba.':'Elige tu plan y avisa tu pago. Tu coach lo confirma y se actualiza tu fecha.'}</small>${pend?'':'<div style="margin-top:8px"><button class="btn" data-a="renew">Renovar ahora</button></div>'}</div>`)}
function renewModal(){
 modal('Renovar membresía',`<label>Plan<select id="rn">${db.plans.map(p=>`<option value="${p.id}" ${p.id===me.plan?'selected':''}>${esc(p.name)}: ${money(p.price)} · ${p.days} días</option>`).join('')}</select></label><label>Método<select id="rm"><option>Transferencia</option><option>Efectivo en recepción</option><option>Tarjeta en recepción</option></select></label><div class="hint">${esc(db.settings.payInfo)}</div><label>Comprobante (opcional)<input id="rf" type="file" accept="image/*"></label>`,'Enviar solicitud',async()=>{
  const p=db.plans.find(x=>x.id===v('rn'));if(!p)return toast('Aún no hay planes. Habla con tu coach');
  const f=$('#rf').files[0];db.payreq.push({id:uid(),u:me.id,plan:p.id,amt:p.price,days:p.days,m:v('rm'),img:f?await img(f,600):'',ts:Date.now(),st:'pend'});save();closeM();render();toast('Solicitud enviada')})}
function vReqs(){const L=db.payreq.filter(r=>r.st==='pend');
 return L.length?`<div class="card"><b>Pagos por confirmar (${L.length})</b>${L.map(r=>{const u=db.users.find(x=>x.id===r.u),p=db.plans.find(x=>x.id===r.plan);return `<div class="req"><div class="row"><div><b>${esc(u?u.name:'—')}</b><br><small>${esc(p?p.name:'Plan')} · ${money(r.amt)} · ${esc(r.m)}</small></div>${r.img?`<img class="th" src="${r.img}" alt="Ver comprobante" data-a="pimg" data-i="${r.id}">`:''}</div><div class="row" style="gap:6px;margin-top:6px"><button class="btn" data-a="rqok" data-i="${r.id}">Confirmar</button><button class="ghost" data-a="rqno" data-i="${r.id}">Rechazar</button></div></div>`}).join('')}</div>`:''}
function reqOk(i,ok){const r=db.payreq.find(x=>x.id===i),u=db.users.find(x=>x.id===r.u);
 if(ok&&u){const p=db.plans.find(x=>x.id===r.plan);u.last=td();u.extra=0;if(p){u.plan=p.id;u.days=p.days;u.price=p.price}(u.hist=u.hist||[]).push({d:td(),amt:r.amt,m:r.m})}
 r.st=ok?'ok':'rech';save();toast(ok?'Pago confirmado y membresía renovada':'Solicitud rechazada')}
// ---- Recordatorios ----
const remList=()=>db.users.filter(u=>u.role==='alumno'&&u.last&&['warn','bad'].includes(status(u).c)&&u.rem!==td());
const waUrl=u=>{const pl=db.plans.find(p=>p.id===u.plan);return 'https://wa.me/'+(u.phone||'').replace(/\D/g,'')+'?text='+encodeURIComponent('Hola '+u.name.split(' ')[0]+', tu plan '+(pl?pl.name+' ':'')+(status(u).c==='bad'?'venció':'vence')+' el '+fmt(dueOf(u))+'. Para renovar son '+money(u.price||0)+'. ¿Te esperamos?')};
function remModal(){const L=remList();modal('Recordatorios de pago',L.length?`<small>Toca WhatsApp en cada alumno. Queda marcado como avisado hoy.</small>${L.map(u=>`<div class="row"><div><b>${esc(u.name)}</b><br><small>${esc(status(u).t)}</small></div>${u.phone?`<a class="ghost" target="_blank" rel="noopener" href="${waUrl(u)}" data-a="remk" data-i="${u.id}">WhatsApp</a>`:'<small>Sin teléfono (agrégalo en ⚙)</small>'}</div>`).join('')}`:'<p class="mut">Todos los avisos de hoy están al día.</p>')}
function notifyDue(){
 if(!me||me.role!=='alumno'||!('Notification' in window)||Notification.permission!=='granted'||!db.settings.remind)return;
 const s=status(me);if(s.c!=='warn'&&s.c!=='bad')return;
 try{if(localStorage.getItem('forja_notif')===td())return;localStorage.setItem('forja_notif',td())}catch(e){}
 const b=s.c==='bad'?'Tu membresía venció. Renueva para seguir entrenando.':s.t.replace('Por vencer - f','F')+' para que venza tu membresía.';
 if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification('Forja Gym',{body:b,icon:'icons/icon-192.png',tag:'due'}):new Notification('Forja Gym',{body:b})).catch(()=>{})}
// ---- Congelar membresía ----
function freezeModal(i){const u=db.users.find(x=>x.id===i);modal('Congelar membresía',`<p>${esc(u.name)} dejará de contar días. Al reanudar, los días congelados se suman a su vencimiento.</p>`,'Congelar',()=>{u.freeze={since:td()};save();closeM();render();toast('Membresía congelada')})}
function resume(i){const u=db.users.find(x=>x.id===i),d=diff(u.freeze.since,td());u.extra=(u.extra||0)+d;(u.freezes=u.freezes||[]).push({from:u.freeze.since,days:d});delete u.freeze;save();toast('Reanudada. Se sumaron '+d+(d===1?' día':' días')+' al vencimiento')}
// ---- Fotos de progreso ----
function vPhotos(){const L=db.photos[me.id]||[];
 return `<div class="card"><div class="row"><b>Fotos de progreso</b><button class="ghost" data-a="phnew">Agregar</button></div>${L.length>1?`<div class="cmp"><figure><img src="${L[0].img}" alt="Antes"><figcaption>Antes · ${fmt(L[0].d)}</figcaption></figure><figure><img src="${L[L.length-1].img}" alt="Ahora"><figcaption>Ahora · ${fmt(L[L.length-1].d)}</figcaption></figure></div>`:''}${L.length?`<div class="pg">${L.map(p=>`<img src="${p.img}" alt="Foto del ${fmt(p.d)}" data-a="pview" data-i="${p.id}">`).join('')}</div>`:'<small>Sube una foto cada 2 semanas para ver tu cambio.</small>'}</div>`}
const cmpHtml=id=>{const L=db.photos[id]||[];return L.length>1?`<div class="cmp"><figure><img src="${L[0].img}" alt="Antes"><figcaption>Antes · ${fmt(L[0].d)}</figcaption></figure><figure><img src="${L[L.length-1].img}" alt="Ahora"><figcaption>Ahora · ${fmt(L[L.length-1].d)}</figcaption></figure></div>`:''};
function photoModal(){modal('Nueva foto',`<label>Foto<input id="phf" type="file" accept="image/*"></label>`,'Guardar',async()=>{const f=$('#phf').files[0],L=db.photos[me.id]=db.photos[me.id]||[];if(!f)return toast('Elige una foto');if(L.length>=12)return toast('Máximo 12 fotos. Elimina alguna');L.push({id:uid(),d:td(),img:await img(f,480)});save();closeM();render()})}
function photoView(i){const L=db.photos[me.id],p=L.find(x=>x.id===i);modal(fmt(p.d),`<img src="${p.img}" alt="Foto de progreso" style="width:100%;border-radius:10px">`,'Eliminar foto',()=>{db.photos[me.id]=L.filter(x=>x.id!==i);save();closeM();render()})}
// ---- Avisos y chat ----
const mine=(u,m)=>m.from===u.id||m.to===u.id||m.to==='all'||(m.to==='warn'&&status(u).c==='warn')||(m.to==='bad'&&status(u).c==='bad');
function vMsgs(){const L=db.msgs.filter(m=>mine(me,m)).sort((a,b)=>a.ts-b.ts),un=L.filter(m=>m.from!==me.id&&m.ts>(me.seen||0)).length,l=L[L.length-1];
 return `<div class="card"><div class="row"><b>Avisos y chat</b>${un?`<span class="pill warn">${un} nuevo${un>1?'s':''}</span>`:''}</div><small>${l?esc(l.text.slice(0,80)):'Escríbele a tu coach desde aquí.'}</small><div style="margin-top:8px"><button class="ghost" data-a="chat" data-i="${me.id}">Abrir chat</button></div></div>`}
function chatModal(id){const u=db.users.find(x=>x.id===id),co=me.role==='coach',L=db.msgs.filter(m=>mine(u,m)).sort((a,b)=>a.ts-b.ts);
 if(co)(me.seenBy=me.seenBy||{})[id]=Date.now();else me.seen=Date.now();save();
 modal(co?esc(u.name):'Chat con tu coach',`<div class="chat">${L.map(m=>`<div class="msg ${m.from===me.id?'me':''}"><small>${m.from===me.id?'Tú':m.from===id?esc(u.name):'Coach'} · ${new Date(m.ts).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small><div>${esc(m.text)}</div></div>`).join('')||'<small>Aún no hay mensajes.</small>'}</div><label>Mensaje<textarea id="cm" rows="2"></textarea></label>`,'Enviar',()=>{
  const t=v('cm').trim();if(!t)return toast('Escribe un mensaje');db.msgs.push({id:uid(),ts:Date.now(),from:me.id,to:co?id:'coach',text:t});save();chatModal(id)})}
const unreadBy=()=>{const o={};db.msgs.filter(m=>m.to==='coach').forEach(m=>{if(m.ts>((me.seenBy||{})[m.from]||0))o[m.from]=(o[m.from]||0)+1});return o};
function inboxModal(){const ids=[...new Set(db.msgs.filter(m=>m.to==='coach').map(m=>m.from))],un=unreadBy();
 modal('Mensajes de alumnos',ids.length?ids.map(id=>{const u=db.users.find(x=>x.id===id),l=db.msgs.filter(m=>m.from===id&&m.to==='coach').pop();return `<div class="card row" data-a="chat" data-i="${id}"><div style="min-width:0"><b>${esc(u?u.name:'—')}</b><br><small>${esc(l.text.slice(0,60))}</small></div>${un[id]?`<span class="pill warn">${un[id]}</span>`:''}</div>`}).join(''):'<p class="mut">Nadie ha escrito todavía.</p>')}
function bcastModal(){modal('Enviar aviso',`<label>Para<select id="bt"><option value="all">Todos los alumnos</option><option value="warn">Alumnos por vencer</option><option value="bad">Alumnos vencidos</option>${db.users.filter(u=>u.role==='alumno').map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label><label>Mensaje<textarea id="bm" rows="3"></textarea></label>`,'Enviar',()=>{
 const t=v('bm').trim();if(!t)return toast('Escribe el mensaje');db.msgs.push({id:uid(),ts:Date.now(),from:me.id,to:v('bt'),text:t});save();closeM();toast('Aviso enviado')})}
function vOps(){const n=remList().length,un=Object.keys(unreadBy()).length;
 return vReqs()+`<div class="card row" style="gap:6px;flex-wrap:wrap"><button class="ghost" data-a="rem">Recordatorios${n?' ('+n+')':''}</button><button class="ghost" data-a="bcast">Enviar aviso</button><button class="ghost" data-a="inbox">Mensajes${un?' ('+un+')':''}</button></div>`}
// ---- Check-in por QR: el QR abre la app con #ck=código ----
function hashCk(){const m=/^#ck=(\d{4})$/.exec(location.hash||'');let c=null;
 try{if(m){sessionStorage.setItem('ck',m[1]);history.replaceState(null,'',location.pathname+location.search)}c=sessionStorage.getItem('ck')}catch(e){}
 if(!c||!me)return;try{sessionStorage.removeItem('ck')}catch(e){}if(me.role==='alumno'){checkIn(c);render()}}
