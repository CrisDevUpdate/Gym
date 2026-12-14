// classes.js: Clases semanales con filtros, instructor/nota, pase de lista en 1 toque, tarjeta en Hoy y exportación .ics
var clsFilter='all';
function nextD(c){return addD(td(),(c.dow-today()+7)%7)}
const onD=(a,d)=>(a||[]).filter(x=>x.endsWith('|'+d));

function downloadClassIcs(classId){
 const c=db.classes.find(x=>x.id===classId);if(!c)return;
 const d=nextD(c),brand=getBrand();
 const [hh,mm]=String(c.time||'18:00').split(':').map(n=>parseInt(n,10)||0);
 const dt=pd(d);
 dt.setHours(hh,mm,0,0);
 const end=new Date(dt.getTime()+60*60000);
 const pad=n=>String(n).padStart(2,'0');
 const fmtIcs=x=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';
 const cleanTxt=s=>String(s||'').replace(/[\\,;]/g,' ').replace(/\r?\n/g,' ');
 const desc=[c.coach?'Instructor: '+c.coach:'',c.note||'',brand.name].filter(Boolean).join(' - ');
 const ics=[
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Forja Gym//Clases//ES',
  'BEGIN:VEVENT',
  'UID:'+c.id+'-'+d+'@forjagym',
  'DTSTAMP:'+fmtIcs(new Date()),
  'DTSTART:'+fmtIcs(dt),
  'DTEND:'+fmtIcs(end),
  'SUMMARY:'+cleanTxt(c.name+' · '+brand.name),
  'DESCRIPTION:'+cleanTxt(desc),
  'LOCATION:'+cleanTxt(brand.name),
  'END:VEVENT',
  'END:VCALENDAR'
 ].join('\r\n');
 const blob=new Blob([ics],{type:'text/calendar;charset=utf-8'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);
 a.download='clase-'+slugSafe(c.name)+'-'+d+'.ics';
 a.click();
 toast('Evento de calendario descargado (.ics)');
}
function slugSafe(s){return String(s||'clase').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'clase'}

function vNextClassCard(){
 if(!me||!db.classes||!db.classes.length)return '';
 const mine=db.classes
  .map(c=>{
   const d=nextD(c),k=me.id+'|'+d;
   const inR=onD(c.res,d).includes(k),inW=onD(c.wait,d).includes(k);
   return (inR||inW)?{c,d,inR,inW}:null;
  })
  .filter(Boolean)
  .sort((a,b)=>a.d.localeCompare(b.d)||a.c.time.localeCompare(b.c.time));
 if(!mine.length)return '';
 const {c,d,inR}=mine[0];
 const whenLbl=d===td()?'Hoy':DN[c.dow]+' '+fmtShort(d);
 return `<article class="card-box">
  <div class="card-head">
   <div class="card-head-l">${UI_SVG.cal}<h2 class="card-head-title">Tu próxima clase</h2></div>
   <span class="pill ${inR?'ok':'warn'}">${inR?'Reservada':'En espera'}</span>
  </div>
  <div class="card-body">
   <div class="row">
    <div style="min-width:0">
     <b style="font-size:14px">${esc(c.name)}</b><br>
     <small>${whenLbl} · ${esc(c.time)}${c.coach?' · '+esc(c.coach):''}</small>
    </div>
    <span style="display:flex;gap:6px;flex-shrink:0">
     <button type="button" class="ghost sm" data-a="clscal" data-i="${c.id}">Calendario</button>
     <button type="button" class="ghost sm" data-a="tab" data-i="cls">Ver</button>
    </span>
   </div>
  </div>
 </article>`;
}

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
  return head+`<article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Código de hoy</h2><span class="card-tag">Recepción</span></div>
   <div class="card-body">
    <div class="row"><small>Muéstralo en recepción para el check-in diario</small><b class="num" style="font-size:32px;color:var(--ac);letter-spacing:.12em">${dayCode()}</b></div>
    <button type="button" class="btn" data-a="qr">Mostrar QR en pantalla grande</button>
   </div>
  </article>
  <article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Asistencias de hoy</h2><span class="card-tag">${hoy.length}/${al.length}</span></div>
   <div class="card-body">
    <p class="mut" style="margin:0">${hoy.length?esc(hoy.join(', ')):'Nadie ha hecho check-in todavía.'}</p>
    ${pendientes.length?`<div class="row"><select id="mck-u"><option value="">Marcar asistencia manual...</option>${pendientes.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select><button type="button" class="ghost" data-a="mck">Marcar</button></div>`:''}
   </div>
  </article>`;
 }

 const sorted=db.classes.slice().sort((a,b)=>nextD(a).localeCompare(nextD(b))||a.time.localeCompare(b.time));
 const myCount=sorted.filter(c=>{const d=nextD(c),k=me.id+'|'+d;return onD(c.res,d).includes(k)||onD(c.wait,d).includes(k)}).length;
 const todayCount=sorted.filter(c=>c.dow===today()).length;
 const filterBar=!co?`<div class="subtabs" role="tablist">
  <button type="button" role="tab" aria-selected="${clsFilter==='all'}" class="${clsFilter==='all'?'on':''}" data-a="clsfilter" data-i="all">Todas <span class="sub-cnt">${sorted.length}</span></button>
  <button type="button" role="tab" aria-selected="${clsFilter==='today'}" class="${clsFilter==='today'?'on':''}" data-a="clsfilter" data-i="today">Hoy${todayCount?` <span class="sub-cnt">${todayCount}</span>`:''}</button>
  <button type="button" role="tab" aria-selected="${clsFilter==='mine'}" class="${clsFilter==='mine'?'on':''}" data-a="clsfilter" data-i="mine">Mis reservas${myCount?` <span class="sub-cnt">${myCount}</span>`:''}</button>
 </div>`:'';

 const visible=co?sorted:sorted.filter(c=>{
  const d=nextD(c),k=me.id+'|'+d;
  if(clsFilter==='today')return c.dow===today();
  if(clsFilter==='mine')return onD(c.res,d).includes(k)||onD(c.wait,d).includes(k);
  return true;
 });

 const emptyMsg=clsFilter==='today'?'No hay clases programadas para hoy.':clsFilter==='mine'?'Aún no tienes reservas activas.':'No hay clases programadas.';

 return head+filterBar+(visible.map(c=>{
  const d=nextD(c),r=onD(c.res,d),k=me.id+'|'+d,inR=r.includes(k),inW=onD(c.wait,d).includes(k);
  const metaParts=[DN[c.dow]+' '+fmt(d),esc(c.time)];
  if(c.coach)metaParts.push('Coach '+esc(c.coach));
  return `<article class="card-box">
   <div class="card-head">
    <div class="card-head-l">${UI_SVG.cal}<h2 class="card-head-title">${esc(c.name)}</h2></div>
    <span class="pill ${r.length>=c.cap?'bad':'ok'}">${r.length}/${c.cap}</span>
   </div>
   <div class="card-body">
    <div class="row"><small>${metaParts.join(' · ')}</small>${inR?'<span class="st-lbl ok">Reservada</span>':inW?'<span class="st-lbl warn">En espera</span>':''}</div>
    ${c.note?`<small style="color:var(--tx)">${esc(c.note)}</small>`:''}
    <div class="row">${co?`<button type="button" class="ghost" data-a="roster" data-i="${c.id}">Pase de lista (${r.length})</button><span class="btns"><button type="button" data-a="cedit" data-i="${c.id}" aria-label="Editar clase">✎</button><button type="button" class="ghost red" style="width:auto;padding:0 10px" data-a="cdel" data-i="${c.id}">Eliminar</button></span>`:`<button type="button" class="${inR||inW?'ghost':'btn'}" style="flex:1" data-a="book" data-i="${c.id}">${inR?'Cancelar reserva':inW?'Salir de la lista de espera':r.length>=c.cap?'Unirme a la lista de espera':'Reservar cupo'}</button>${inR?`<button type="button" class="ghost" data-a="clscal" data-i="${c.id}" aria-label="Guardar en calendario">Calendario</button>`:''}`}</div>
   </div>
  </article>`;
 }).join('')||`<div class="card"><small>${emptyMsg}</small></div>`);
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
 modal(cur?'Editar clase':'Nueva clase',`
  <label>Nombre<input id="cn" maxlength="100" value="${esc(cur?cur.name:'')}" placeholder="Ej: Funcional"></label>
  <div class="set" style="grid-template-columns:1fr 1fr 1fr">
   <label>Día<select id="cd">${DN.map((n,i)=>`<option value="${i}" ${cur&&cur.dow===i?'selected':''}>${n}</option>`).join('')}</select></label>
   <label>Hora<input id="ch" type="time" value="${esc(cur?cur.time:'18:00')}"></label>
   <label>Cupo<input id="cc" type="number" min="1" max="200" value="${cur?cur.cap:12}"></label>
  </div>
  <label>Instructor / Coach (opcional)<input id="cco" maxlength="60" placeholder="Ej: Coach Carlos" value="${esc(cur&&cur.coach?cur.coach:'')}"></label>
  <label>Nota o nivel (opcional)<input id="cnt" maxlength="140" placeholder="Ej: Traer toalla · Todos los niveles" value="${esc(cur&&cur.note?cur.note:'')}"></label>
 `,cur?'Guardar cambios':'Crear',async()=>{
  const n=v('cn').trim().slice(0,100);if(!n)return toast('Escribe un nombre');
  const dow=+v('cd'),time=v('ch')||'18:00',cap=Math.max(1,Math.min(200,parseInt(v('cc'))||1));
  const coach=v('cco').trim().slice(0,60),note=v('cnt').trim().slice(0,140);
  if(cur){
   cur.name=n;cur.dow=dow;cur.time=time;cur.cap=cap;cur.coach=coach;cur.note=note;
   closeM();render();toast('Clase actualizada');
   if(isCloud())await FB.updateClass(cur).catch(()=>{});else saveLocal();
  }else{
   const cls={id:'cls_'+uid(),name:n,dow,time,cap,coach,note,res:[],wait:[],bookingNames:{}};
   db.classes.push(cls);closeM();render();toast('Clase creada');
   if(isCloud())await FB.createClass(cls).catch(()=>{});else saveLocal();
  }
 });
}
function rosterModal(i){
 const c=db.classes.find(x=>x.id===i);if(!c)return;
 const d=nextD(c),r=onD(c.res,d),w=onD(c.wait,d);
 const renderRow=(k,allowCheck)=>{
  const uid_=k.split('|')[0];
  const u=db.users.find(x=>x.id===uid_);
  const name=(c.bookingNames&&c.bookingNames[uid_])||(u?u.name:'—');
  const attended=cks(uid_).includes(td());
  const btn=allowCheck
   ?(attended?'<span class="pill ok">Asistió ✓</span>':`<button type="button" class="ghost sm" data-a="rosterck" data-i="${esc(c.id)}|${esc(uid_)}">Marcar asistencia</button>`)
   :'<span class="pill warn">Espera</span>';
  return `<div class="alert-row"><b style="font-size:13.5px">${esc(name)}</b>${btn}</div>`;
 };
 modal('Pase de lista · '+esc(c.name),`
  <small>${DN[c.dow]} ${fmt(d)} · ${esc(c.time)}${c.coach?' · '+esc(c.coach):''}</small>
  <div style="margin-top:4px"><b>Inscritos (${r.length}/${c.cap})</b></div>
  <div>${r.map(k=>renderRow(k,true)).join('')||'<small>Nadie inscrito aún.</small>'}</div>
  ${w.length?`<div style="margin-top:6px"><b>Lista de espera (${w.length})</b></div><div>${w.map(k=>renderRow(k,false)).join('')}</div>`:''}
 `);
}
