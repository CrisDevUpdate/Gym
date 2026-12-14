// attendance.js: check-in, QR de recepción, calendario visual de rachas, meta semanal configurable, logros y ranking
const dayCode=()=>String(Math.abs([...td()+'forja'].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))%10000).padStart(4,'0');
const wkOf=s=>{const d=pd(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const cks=u=>db.checkins[u]||[];
const monthCk=u=>cks(u).filter(d=>d.startsWith(td().slice(0,7))).length;

function activeTrainingDates(uid_){
 const set=new Set(cks(uid_));
 const L=db.logs[uid_]||{};
 Object.values(L).forEach(arr=>(arr||[]).forEach(e=>{if(e&&e.d)set.add(e.d)}));
 return set;
}
function streak(u){
 const goal=typeof getWeeklyGoal==='function'?getWeeklyGoal(u):3;
 const n={};
 activeTrainingDates(u).forEach(d=>{const w=wkOf(d);n[w]=(n[w]||0)+1});
 let w=wkOf(td()),s=0;
 if((n[w]||0)<goal)w=addD(w,-7);
 while((n[w]||0)>=goal){s++;w=addD(w,-7)}
 return s;
}
function thisWeekCount(u){
 const curW=wkOf(td());
 let c=0;
 activeTrainingDates(u).forEach(d=>{if(wkOf(d)===curW)c++});
 return c;
}
function badges(u){
 const L=db.logs[u]||{},H=Object.values(L),ses=H.reduce((n,h)=>n+h.length,0),vol=H.flat().reduce((n,e)=>n+e.sets.reduce((a,s)=>a+s.w*s.r,0),0);
 return[['Primer registro',ses>=1],['10 sesiones',ses>=10],['50 sesiones',ses>=50],['20 asistencias',cks(u).length>=20],['Racha de 4 semanas',streak(u)>=4],['10 toneladas levantadas',vol>=1e4]];
}
async function applyCheckInForUser(user){
 if(!user)return false;
 const d=td(),c=db.checkins[user.id]=db.checkins[user.id]||[];
 if(c.includes(d))return false;
 c.push(d);
 const mo=monthCk(user.id),st=streak(user.id);
 const existingRank=(db.rankings||[]).find(r=>r.userId===user.id);
 if(existingRank){existingRank.monthCount=mo;existingRank.streakWeeks=st}
 else{(db.rankings=db.rankings||[]).push({userId:user.id,displayName:user.name,monthCount:mo,streakWeeks:st})}
 db.rankings.sort((a,b)=>b.monthCount-a.monthCount);
 if(isCloud())await FB.recordCheckin(user.id,user.name,d,mo,st).catch(()=>{});else saveLocal();
 return true;
}
async function checkIn(overrideCode){
 const code=(overrideCode!=null?String(overrideCode):v('ck')).trim();
 if(code!==dayCode())return toast('Código incorrecto. Pídelo en recepción');
 const added=await applyCheckInForUser(me);
 render();
 toast(added?'Check-in registrado ✓':'Ya habías hecho check-in hoy');
}
async function manualCheckIn(studentId){
 const u=db.users.find(x=>x.id===studentId);
 if(!u)return toast('Elige un alumno');
 const added=await applyCheckInForUser(u);
 render();
 toast(added?'Asistencia registrada para '+u.name:u.name+' ya tiene check-in hoy');
}
function qrSvg(text){
 if(typeof window.qrcode!=='function')return '';
 const qr=window.qrcode(0,'M');
 qr.addData(text);
 qr.make();
 return qr.createSvgTag({cellSize:6,margin:4,scalable:true});
}
function qrModal(){
 const code=dayCode(),brand=getBrand();
 const url=location.origin+location.pathname+'?checkin='+code;
 const svg=qrSvg(url);
 modal('Check-in · '+esc(brand.name),`<div class="qr-box">${svg?`<div style="width:220px;height:220px">${svg}</div>`:''}<small style="color:#444">Escanea el QR o ingresa el código de hoy</small><div class="qr-code">${code}</div><small style="color:#666">${fmt(td())}</small></div>`);
}
function tryUrlCheckIn(){
 try{
  const p=new URLSearchParams(location.search),c=p.get('checkin');
  if(!c||!me||me.role!=='alumno')return;
  if(c.trim()===dayCode()&&!cks(me.id).includes(td())){
   checkIn(c);
  }
  if(history.replaceState)history.replaceState(null,'',location.pathname);
 }catch(e){}
}
function goalModal(){
 const cur=getWeeklyGoal(me.id);
 modal('Meta semanal de entrenamiento',`<small>Elige cuántos días por semana quieres entrenar para mantener activa tu racha.</small>
  <div class="goal-grid">${[1,2,3,4,5,6,7].map(n=>`<button type="button" class="goal-btn ${cur===n?'on':''}" data-a="pickgoal" data-i="${n}"><b>${n}</b><small>${n===1?'día':'días'}/sem</small></button>`).join('')}</div>`);
}
function streakCalendarHtml(uid_){
 const active=activeTrainingDates(uid_);
 const now=td(),curMon=wkOf(now),startMon=addD(curMon,-21);
 const headers=['L','M','X','J','V','S','D'].map(d=>`<span class="cal-h">${d}</span>`).join('');
 const cells=[];
 for(let i=0;i<28;i++){
  const d=addD(startMon,i);
  const isToday=d===now,isFuture=d>now,hit=active.has(d);
  const dayNum=parseInt(d.slice(8),10);
  cells.push(`<span class="cal-c ${hit?'hit':''} ${isToday?'tod':''} ${isFuture?'fut':''}" title="${fmt(d)}">${dayNum}</span>`);
 }
 return `<div class="cal-grid">${headers}${cells.join('')}</div>`;
}
function vAttend(){
 const done=cks(me.id).includes(td()),mo=monthCk(me.id),goal=getWeeklyGoal(me.id),wk=thisWeekCount(me.id),st=streak(me.id),monthGoal=goal*4;
 const rem=Math.max(0,goal-wk);
 const segs=Array.from({length:goal},(_,idx)=>`<div class="wk-seg ${idx<wk?'hit':''}"><i></i><span>D${idx+1}</span></div>`).join('');
 return `<article class="card-box">
  <div class="card-head">
   <h2 class="card-head-title">Constancia y asistencia</h2>
   <button type="button" class="card-tag neu" data-a="setgoal">Meta: ${goal}/sem</button>
  </div>
  <div class="card-body">
   <p class="mut" style="margin:0">Racha: <b class="num" style="color:var(--ac)">${st} ${st===1?'semana':'semanas'}</b> · ${rem?`faltan ${rem} esta semana`:'meta semanal cumplida'}</p>
   <div class="wk-segs" style="grid-template-columns:repeat(${goal},1fr)" aria-label="${Math.min(wk,goal)} de ${goal} días completados esta semana">${segs}</div>
   <details class="wk-more">
    <summary><span>Calendario y check-in (${mo}/${monthGoal} este mes)</span><span>${done?'Hoy ✓':'Código ›'}</span></summary>
    <div style="margin-top:10px">${streakCalendarHtml(me.id)}</div>
    ${done?'<p class="mut" style="margin:10px 0 0">Check-in de hoy registrado ✓</p>':'<div class="row" style="margin-top:10px"><input id="ck" inputmode="numeric" maxlength="4" placeholder="Código del día (recepción)"><button class="btn" style="width:auto;padding:10px 14px" data-a="ck">Check-in</button></div>'}
   </details>
  </div>
 </article>`;
}
const vBadges=()=>`<article class="card-box"><div class="card-head"><h2 class="card-head-title">Logros</h2><span class="card-tag">${badges(me.id).filter(b=>b[1]).length}/${badges(me.id).length}</span></div><div class="card-body"><div class="bdg" style="margin-top:0">${badges(me.id).map(b=>`<span class="${b[1]?'on':''}">${b[1]?'🏅':'🔒'} ${b[0]}</span>`).join('')}</div></div></article>`;
function vRank(){
 const r=(db.rankings||[]).slice().sort((a,b)=>b.monthCount-a.monthCount).slice(0,5);
 return `<article class="card-box"><div class="card-head"><h2 class="card-head-title">Ranking del mes</h2><span class="card-tag">Top ${r.length}</span></div><div class="card-body" style="gap:8px">${r.map((x,i)=>`<div class="row"><small>${i+1}. ${esc(x.displayName)}</small><b class="num" style="color:${i===0?'var(--ac)':'var(--tx)'}">${x.monthCount}</b></div>`).join('')||'<small class="mut">Sin asistencias registradas este mes.</small>'}</div></article>`;
}
