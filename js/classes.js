// classes.js: clases semanales con cupo, reservas y lista de espera
const nextD=c=>addD(td(),(c.dow-today()+7)%7);
const onD=(a,d)=>(a||[]).filter(x=>x.endsWith('|'+d));
function vClasses(){const co=me.role==='coach';
 return `<h2>Clases</h2>${co?'<button class="btn" data-a="cnew">Nueva clase</button>':''}`+(db.classes.slice().sort((a,b)=>nextD(a).localeCompare(nextD(b))||a.time.localeCompare(b.time)).map(c=>{
  const d=nextD(c),r=onD(c.res,d),k=me.id+'|'+d,inR=r.includes(k),inW=onD(c.wait,d).includes(k);
  return `<div class="card"><div class="row"><div><b>${esc(c.name)}</b><br><small>${DN[c.dow]} ${fmt(d)}, ${esc(c.time)}</small></div><span class="pill ${r.length>=c.cap?'bad':'ok'}">${r.length}/${c.cap}</span></div>
  <div class="row" style="margin-top:10px">${co?`<button class="ghost" data-a="roster" data-i="${c.id}">Ver inscritos</button><button class="ghost red" data-a="cdel" data-i="${c.id}">Eliminar</button>`:`<button class="${inR||inW?'ghost':'btn'}" data-a="book" data-i="${c.id}">${inR?'Cancelar reserva':inW?'Salir de la lista de espera':r.length>=c.cap?'Unirme a la lista de espera':'Reservar'}</button>`}</div></div>`}).join('')||'<p class="mut">No hay clases programadas.</p>');}
function bookClass(i){const c=db.classes.find(x=>x.id===i),d=nextD(c),k=me.id+'|'+d;c.wait=c.wait||[];
 if(c.res.includes(k)){c.res=c.res.filter(x=>x!==k);const p=onD(c.wait,d)[0];if(p){c.wait=c.wait.filter(x=>x!==p);c.res.push(p)}toast('Reserva cancelada')}
 else if(c.wait.includes(k)){c.wait=c.wait.filter(x=>x!==k);toast('Saliste de la lista de espera')}
 else if(status(me).c==='bad')return toast('Renueva tu membresía para reservar');
 else if(onD(c.res,d).length>=c.cap){c.wait.push(k);toast('Estás en la lista de espera')}
 else{c.res.push(k);toast('Reserva confirmada')}save()}
function classModal(){modal('Nueva clase',`<label>Nombre<input id="cn"></label><div class="set" style="grid-template-columns:1fr 1fr 1fr"><label>Día<select id="cd">${DN.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label><label>Hora<input id="ch" type="time" value="18:00"></label><label>Cupo<input id="cc" type="number" min="1" value="12"></label></div>`,'Crear',()=>{const n=v('cn').trim();if(!n)return toast('Escribe un nombre');db.classes.push({id:uid(),name:n,dow:+v('cd'),time:v('ch')||'18:00',cap:Math.max(1,+v('cc')||1),res:[],wait:[]});save();closeM();render()})}
function rosterModal(i){const c=db.classes.find(x=>x.id===i),d=nextD(c),nm=k=>{const u=db.users.find(x=>x.id===k.split('|')[0]);return `<div>${esc(u?u.name:'—')}</div>`},r=onD(c.res,d),w=onD(c.wait,d);
 modal(esc(c.name),`<small>${DN[c.dow]} ${fmt(d)}</small><b>Inscritos (${r.length}/${c.cap})</b>${r.map(nm).join('')||'<small>Nadie aún.</small>'}<b>Lista de espera</b>${w.map(nm).join('')||'<small>Vacía.</small>'}`)}
