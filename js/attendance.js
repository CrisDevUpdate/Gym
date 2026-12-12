// attendance.js: check-in con código del día, rachas semanales, reto mensual, logros y ranking
const dayCode=()=>String(Math.abs([...td()+'forja'].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))%10000).padStart(4,'0');
const wkOf=s=>{const d=pd(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const cks=u=>db.checkins[u]||[];
const monthCk=u=>cks(u).filter(d=>d.startsWith(td().slice(0,7))).length;
function streak(u){const n={};cks(u).forEach(d=>{const w=wkOf(d);n[w]=(n[w]||0)+1});let w=wkOf(td()),s=0;if((n[w]||0)<3)w=addD(w,-7);while((n[w]||0)>=3){s++;w=addD(w,-7)}return s}
function badges(u){const L=db.logs[u]||{},H=Object.values(L),ses=H.reduce((n,h)=>n+h.length,0),vol=H.flat().reduce((n,e)=>n+e.sets.reduce((a,s)=>a+s.w*s.r,0),0);
 return[['Primer registro',ses>=1],['10 sesiones',ses>=10],['50 sesiones',ses>=50],['20 asistencias',cks(u).length>=20],['Racha de 4 semanas',streak(u)>=4],['10 toneladas levantadas',vol>=1e4]]}
function checkIn(k){k=k||v('ck').trim();if(blocked())return toast(blockMsg());if(k!==dayCode())return toast('Código incorrecto. Pídelo en recepción');const c=db.checkins[me.id]=db.checkins[me.id]||[];if(!c.includes(td()))c.push(td());save();toast('Check-in registrado')}
function vAttend(){const done=cks(me.id).includes(td()),mo=monthCk(me.id),g=12;
 return `<div class="card"><div class="row"><b>Asistencia</b><small>Racha: ${streak(me.id)} sem. (3+ por semana)</small></div>
 ${done?'<p class="mut" style="margin:8px 0 0">Ya hiciste check-in hoy ✓</p>':'<div class="row" style="margin-top:8px"><input id="ck" inputmode="numeric" maxlength="4" placeholder="Código del día (recepción)"><button class="btn" style="width:auto" data-a="ck">Check-in</button></div>'}
 <div style="margin-top:10px"><small>Reto del mes: ${mo} de ${g} asistencias</small><div class="bar"><i style="width:${Math.min(100,mo/g*100)}%"></i></div></div></div>`}
const vBadges=()=>`<div class="card"><b>Logros</b><div class="bdg">${badges(me.id).map(b=>`<span class="${b[1]?'on':''}">${b[1]?'🏅':'🔒'} ${b[0]}</span>`).join('')}</div></div>`;
function vRank(){const r=db.users.filter(u=>u.role==='alumno').map(u=>[u.name,monthCk(u.id)]).sort((a,b)=>b[1]-a[1]).slice(0,5);return `<div class="card"><b>Ranking del mes</b>${r.map((x,i)=>`<div class="row"><small>${i+1}. ${esc(x[0])}</small><b>${x[1]}</b></div>`).join('')}</div>`}
