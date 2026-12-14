// classes.js: clases semanales con cupo, edición por coach, reservas y lista de espera
function nextD(c){return addD(td(),(c.dow-today()+7)%7)}
const onD=(a,d)=>(a||[]).filter(x=>x.endsWith('|'+d));
function vClasses(){
 const co=me.role==='coach'&&!viewAsAlumno;
 const sub=co?getSub('cls','list'):'list';
 const head=co
  ?`<div class="pg-head"><h2>Clases</h2>${sub==='list'?'<button class="ghost sm" data-a="cnew">+ Nueva clase</button>':'<button class="ghost sm" data-a="qr">Pantalla QR</button>'}</div>${subTabsHtml('cls',[['list','Horarios'],['checkin','Asistencia QR']])}`
  :`<div class="pg-head"><h2>Clases</h2><small>${db.classes.length} semanales</small></div>`;

 if(co&&sub==='checkin'){
  const al=db.users.filter(u=>u.role==='alumno');
  const hoy=al.filter(u=>cks(u.id).includes(td())).map(u=>u.name);
  const pendientes=al.filter(u=>!cks(u.id).includes(td()));
  return head+`<div class="card">
   <div class="row"><div><b>Código de hoy</b><br><small>Muéstralo en recepción para el check-in</small></div><b class="num" style="font-size:32px;color:var(--ac);letter-spacing:.12em">${dayCode()}</b></div>
   <button class="btn" style="margin-top:12px" data-a="qr">Mostrar QR en pantalla grande</button>
  </div>
  <div class="card">
   <div class="row"><b>Asistencias de hoy</b><small class="num">${hoy.length} de ${al.length}</small></div>
   <p class="mut" style="margin:8px 0 0">${hoy.length?esc(hoy.join(', ')):'Nadie ha hecho check-in todavía.'}</p>
   ${pendientes.length?`<div class="row" style="margin-top:12px"><select id="mck-u"><option value="">Marcar asistencia manual...</option>${pendientes.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select><button class="ghost" data-a="mck">Marcar</button></div>`:''}
  </div>`;
 }

 return head+(db.classes.slice().sort((a,b)=>nextD(a).localeCompare(nextD(b))||a.time.localeCompare(b.time)).map(c=>{
  const d=nextD(c),r=onD(c.res,d),k=me.id+'|'+d,inR=r.includes(k),inW=onD(c.wait,d).includes(k);
  return `<div class="card"><div class="row"><div><b>${esc(c.name)}</b><br><small>${DN[c.dow]} ${fmt(d)} · ${esc(c.time)}</small></div><span class="pill ${r.length>=c.cap?'bad':'ok'}">${r.length}/${c.cap}</span></div>
  <div class="row" style="margin-top:12px">${co?`<button class="ghost" data-a="roster" data-i="${c.id}">Ver inscritos</button><span class="btns"><button data-a="cedit" data-i="${c.id}" aria-label="Editar clase">✎</button><button class="ghost red" style="width:auto;padding:0 10px" data-a="cdel" data-i="${c.id}">Eliminar</button></span>`:`<button class="${inR||inW?'ghost':'btn'}" data-a="book" data-i="${c.id}">${inR?'Cancelar reserva':inW?'Salir de la lista de espera':r.length>=c.cap?'Unirme a la lista de espera':'Reservar cupo'}</button>`}</div></div>`}).join('')||'<div class="card"><small>No hay clases programadas.</small></div>');
}
async function bookClass(i){
 const c=db.classes.find(x=>x.id===i);if(!c)return;
 const d=nextD(c),k=me.id+'|'+d;c.wait=c.wait||[];c.bookingNames=c.bookingNames||{};
 if(c.res.includes(k)){
  c.res=c.res.filter(x=>x!==k);
  const p=onD(c.wait,d)[0];
  let promoteUid=null;
  if(p){c.wait=c.wait.filter(x=>x!==p);c.res.push(p);promoteUid=p.split('|')[0]}
  render();toast('Reserva cancelada');
  if(isCloud())await FB.cancelBooking(c.id,d,me.id,promoteUid).catch(()=>{});else saveLocal();
 }else if(c.wait.includes(k)){
  c.wait=c.wait.filter(x=>x!==k);
  render();toast('Saliste de la lista de espera');
  if(isCloud())await FB.cancelBooking(c.id,d,me.id,null).catch(()=>{});else saveLocal();
 }else if(status(me).c==='bad'&&me.role!=='coach'){
  return toast('Renueva tu membresía para reservar');
 }else if(onD(c.res,d).length>=c.cap){
  c.wait.push(k);c.bookingNames[me.id]=me.name;
  render();toast('Estás en la lista de espera');
  if(isCloud())await FB.createBooking(c.id,d,me,'waitlist').catch(()=>{});else saveLocal();
 }else{
  c.res.push(k);c.bookingNames[me.id]=me.name;
  render();toast('Reserva confirmada');
  if(isCloud())await FB.createBooking(c.id,d,me,'reserved').catch(()=>{});else saveLocal();
 }
}
function classModal(existingId){
 const cur=existingId?db.classes.find(x=>x.id===existingId):null;
 modal(cur?'Editar clase':'Nueva clase',`<label>Nombre<input id="cn" maxlength="100" value="${esc(cur?cur.name:'')}"></label><div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Día<select id="cd">${DN.map((n,i)=>`<option value="${i}" ${cur&&cur.dow===i?'selected':''}>${n}</option>`).join('')}</select></label><label>Hora<input id="ch" type="time" value="${esc(cur?cur.time:'18:00')}"></label><label>Cupo<input id="cc" type="number" min="1" max="200" value="${cur?cur.cap:12}"></label></div>`,cur?'Guardar cambios':'Crear',async()=>{
  const n=v('cn').trim().slice(0,100);if(!n)return toast('Escribe un nombre');
  const dow=+v('cd'),time=v('ch')||'18:00',cap=Math.max(1,Math.min(200,parseInt(v('cc'))||1));
  if(cur){
   cur.name=n;cur.dow=dow;cur.time=time;cur.cap=cap;
   closeM();render();toast('Clase actualizada');
   if(isCloud())await FB.updateClass(cur).catch(()=>{});else saveLocal();
  }else{
   const cls={id:'cls_'+uid(),name:n,dow,time,cap,res:[],wait:[],bookingNames:{}};
   db.classes.push(cls);closeM();render();toast('Clase creada');
   if(isCloud())await FB.createClass(cls).catch(()=>{});else saveLocal();
  }
 });
}
function rosterModal(i){const c=db.classes.find(x=>x.id===i),d=nextD(c),nm=k=>{const id=k.split('|')[0];const u=db.users.find(x=>x.id===id);const name=(c.bookingNames&&c.bookingNames[id])||(u?u.name:'—');return `<div>${esc(name)}</div>`},r=onD(c.res,d),w=onD(c.wait,d);
 modal(esc(c.name),`<small>${DN[c.dow]} ${fmt(d)}</small><b>Inscritos (${r.length}/${c.cap})</b>${r.map(nm).join('')||'<small>Nadie aún.</small>'}<b>Lista de espera</b>${w.map(nm).join('')||'<small>Vacía.</small>'}`)}
