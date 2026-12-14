// app.js: Arranque: render principal, acciones, confirmaciones de borrado, buscador y eventos
function render(){
 const A=$('#app');
 if(!me){A.innerHTML=authView();return}
 const cloud=isCloud();
 const isRealCoach=me.role==='coach';
 const co=isRealCoach&&!viewAsAlumno;
 const tabs=co
  ?[['pay','Alumnos'],['tpl','Rutinas'],['cls','Clases'],['news','Comunidad'],['more','Gestión']]
  :[['home','Hoy'],['rut','Rutina'],['prog','Progreso'],['cls','Clases'],['news','Comunidad']];
 if(!tabs.some(t=>t[0]===tab))tab=tabs[0][0];
 const body={home:vHome,rut:vRut,prog:vProg,news:vNews,pay:vPay,tpl:vTpl,cls:vClasses,more:vMore}[tab]();
 const roleBtn=cloud
  ?(isRealCoach?`<button class="ghost sm" data-a="toggleview">${viewAsAlumno?'Ver Coach':'Ver Alumno'}</button>`:`<small>${esc(me.name)}</small>`)
  :`<button class="ghost sm" data-a="switchlocal">${me.role==='coach'?'Ver Alumno':'Ver Coach'}</button>`;
 const authBtn=cloud
  ?`<button class="ghost sm mut-btn" data-a="out">Salir</button>`
  :`<button class="ghost sm mut-btn" data-a="glogin">Google</button>`;
 const brand=getBrand();
 const logoSrc=brand.logo||'icons/forja-avatar.svg';
 const roleSub=co?'Panel coach':'Panel miembro';
 const brandHtml=`<div class="logo-wrap"><img class="logo-img" src="${logoSrc}" alt="${esc(brand.name)}" referrerpolicy="no-referrer"><div class="logo-txt"><span class="logo">${esc(brand.name)}</span><span class="logo-sub">${roleSub}</span></div></div>`;
 const activeId=document.activeElement&&document.activeElement.id;
 const selPos=activeId==='stu-search'?document.activeElement.selectionStart:null;
 A.innerHTML=`<header>${brandHtml}<div class="hdr-acts">${roleBtn}${authBtn}</div></header><main>${body}</main>
 <nav>${tabs.map(t=>`<button class="${t[0]===tab?'on':''}" data-a="tab" data-i="${t[0]}"><i class="nav-ind" aria-hidden="true"></i>${NAV_SVG[t[0]]||''}<span>${t[1]}</span></button>`).join('')}</nav>`;
 if(activeId==='stu-search'){
  const inp=$('#stu-search');
  if(inp){inp.focus();if(selPos!=null)inp.setSelectionRange(selPos,selPos)}
 }
}
async function act(a,d){const i=d.i;switch(a){
 case'local':bootLocalSession(i);tryUrlCheckIn();return;
 case'switchlocal':{
  const targetRole=me&&me.role==='coach'?'alumno':'coach';
  const next=db.users.find(u=>u.role===targetRole);
  if(next){me=next;tab=null;ed=null;edStu=null;viewAsAlumno=false;try{localStorage.setItem(S,me.id)}catch(e){}if(typeof restoreWkSess==='function')restoreWkSess()}
  break;
 }
 case'glogin':loginWithGoogle();return;
 case'out':if(isCloud()){await FB.signOutUser();me=null;ed=null;edStu=null;viewAsAlumno=false}else{me=null;ed=null;edStu=null}break;
 case'toggleview':viewAsAlumno=!viewAsAlumno;tab=null;ed=null;edStu=null;break;
 case'tab':tab=i;ed=null;edStu=null;break;
 case'subtab':if(d.g)subTabs[d.g]=i;break;
 case'day':day=+i;break;
 case'close':closeM();return;case'ok':mcb&&mcb();return;
 case'addex':exModal(-1);return;case'editex':exModal(+i);return;
 case'guide':guideModal(i,false);return;
 case'guideadd':guideModal(i,true);return;
 case'areas':focusAreasModal(i||'');return;
 case'pickarea':{
  exModalArea=exModalArea===i?'':i;
  document.querySelectorAll('.area-pill').forEach(el=>el.classList.toggle('on',el.dataset.i===exModalArea));
  filterExSuggestions(v('xn'),'xn');
  return;
 }
 case'addfromguide':{
  const L=R().d[day];
  if(L.length>=25)return toast('Máximo 25 ejercicios por día');
  L.push({id:uid(),n:i,s:3,r:10,t:60});
  saveCurrentRoutineOrTemplate();
  closeM();render();toast('Agregado a '+DN[day]);
  return;
 }
 case'pickex':{
  const target=$('#'+(d.t||'xn'));
  if(target){target.value=i;filterExSuggestions(i,d.t||'xn');target.focus()}
  return;
 }
 case'delex':{
  const ex=R().d[day][+i];
  if(!ex)return;
  confirmModal('Eliminar ejercicio','¿Quitar "'+ex.n+'" de este día?','Eliminar',()=>{
   R().d[day].splice(+i,1);saveCurrentRoutineOrTemplate();render();toast('Ejercicio eliminado');
  });
  return;
 }
 case'up':case'down':{
  const L=R().d[day],idx=+i,j=idx+(a==='up'?-1:1);
  if(j<0||j>=L.length)return;
  [L[idx],L[j]]=[L[j],L[idx]];
  saveCurrentRoutineOrTemplate();
  if($('#xn'))exModal(j);
  break;
 }
 case'label':modal('Grupo muscular del día',`<label>Ejemplo: Pecho, Espalda, Pierna<input id="lb" maxlength="60" value="${esc(R().l[day])}"></label>`,'Guardar',()=>{R().l[day]=v('lb').trim().slice(0,60);saveCurrentRoutineOrTemplate();closeM();render()});return;
 case'copyday':copyDayModal();return;
 case'log':{const x=R().d[day][+i];openLog(x.n,x.s,x.t);return}
 case'logtab':{if(lg){syncLgDraft();logTab=i==='info'?'info':'sets';openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided)}return}
 case'startwk':startGuidedWorkout(i);return;
 case'wkresume':if(wkSess)openGuidedExercise(wkSess.idx);return;
 case'wkprev':if(wkSess&&wkSess.idx>0){syncLgDraft();openGuidedExercise(wkSess.idx-1)}return;
 case'wknext':if(wkSess){syncLgDraft();if(wkSess.idx<wkSess.exercises.length-1)openGuidedExercise(wkSess.idx+1);else showWorkoutSummary()}return;
 case'wkcancel':{
  confirmModal('Cancelar entrenamiento','¿Finalizar la sesión guiada actual? Las series ya guardadas se conservan.','Finalizar',()=>{wkSess=null;saveWkSess();if(typeof releaseWakeLock==='function')releaseWakeLock();render();toast('Sesión finalizada')});
  return;
 }
 case'quickck':{
  const added=await applyCheckInForUser(me);
  closeM();render();toast(added?'Asistencia de hoy registrada ✓':'Ya tenías asistencia hoy');
  return;
 }
 case'homeex':{const r=db.routines[me.id],x=r&&r.d[today()]&&r.d[today()][+i];if(x)openLog(x.n,x.s,x.t);return}
 case'logk':openLog(cap(i),3,60);return;
 case'toggleguide':{if(lg){syncLgDraft();lg.guideOpen=!lg.guideOpen;openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided)}return}
 case'setdone':toggleSetDone(+i);return;
 case'stepw':{const [idx,dir]=String(i||'').split('|');stepLiveSet(+idx,'w',+dir);return}
 case'stepr':{const [idx,dir]=String(i||'').split('|');stepLiveSet(+idx,'r',+dir);return}
 case'addset':addLiveSet();return;
 case'rmset':removeLiveSet(+i);return;
 case'chmode':chartMode=i;if(lg){syncLgDraft();openLog(lg.name,lg.rows.length,lg.rest,true,lg.guided)}return;
 case'unit':switchUnitInLog();return;
 case'clsfilter':clsFilter=i;break;
 case'progunit':me.unit=me.unit==='lb'?'kg':'lb';if(isCloud())FB.updateMyUnit(me.unit).catch(()=>{});else saveLocal();toast('Unidad cambiada a '+me.unit.toUpperCase());break;
 case'setgoal':goalModal();return;
 case'pickgoal':{setWeeklyGoal(me.id,+i);closeM();render();toast('Meta actualizada a '+i+(+i===1?' día':' días')+' por semana');return}
 case'addphoto':addPhotoModal();return;
 case'viewphoto':viewPhotoModal(i);return;
 case'delphoto':{
  confirmModal('Eliminar foto','¿Borrar esta foto de progreso de tu dispositivo?','Eliminar',()=>{
   deleteBodyPhoto(me.id,i);render();toast('Foto eliminada');
  });
  return;
 }
 case'editbrand':brandModal();return;
 case'copyinvite':copyGymInviteLink();return;
 case'editprofile':editMyProfileModal();return;
 case'pickaccent':{
  const ci=$('#br-c');
  if(ci)ci.value=i;
  document.querySelectorAll('.swatch').forEach(el=>el.classList.toggle('on',el.dataset.i.toLowerCase()===String(i).toLowerCase()));
  return;
 }
 case'resetbrand':{
  saveBrand(DEFAULT_BRAND);closeM();render();toast('Marca restaurada');
  return;
 }
 case'base':modal('Rutinas base',`<small>Al cargar una, reemplaza tu rutina actual. Tu historial de pesos no se borra.</small>`+(db.templates.map(t=>`<button class="ghost" data-a="usebase" data-i="${t.id}">${esc(t.name)}</button>`).join('')||'<p class="mut">El coach aún no creó plantillas.</p>'));return;
 case'usebase':{const t=db.templates.find(x=>x.id===i);if(!t)return;const c=JSON.parse(JSON.stringify(t.routine));c.d.forEach(L=>L.forEach(x=>x.id=uid()));db.routines[me.id]=c;closeM();toast('Rutina cargada. Ya puedes personalizarla');if(isCloud())FB.saveRoutine(me.id,c).catch(()=>{});else saveLocal();break}
 case'addwater':addWaterToday(me.id,+i);break;
 case'addmeal':mealModal();return;
 case'pickmeal':{const m=QUICK_MEALS[+i];if(m){if($('#ml-n'))$('#ml-n').value=m.n;if($('#ml-k'))$('#ml-k').value=m.kcal;if($('#ml-p'))$('#ml-p').value=m.prot}return}
 case'delmeal':removeMealToday(me.id,i);toast('Comida eliminada');break;
 case'nutgoals':nutGoalsModal();return;
 case'cnote':coachNutNoteModal(i);return;
 case'hiit':timerModal(i||'tabata');return;
 case'hiitpre':timerModal(i);return;
 case'hiitplay':hiitTogglePlay();return;
 case'hiitreset':hiitReset();return;
 case'hiitsnd':{if(hiitState){hiitState.sound=!hiitState.sound;const b=$('#ht-snd');if(b)b.textContent=hiitState.sound?'🔊':'🔇'}return}
 case'presets':presetsModal(false);return;
 case'presets-tpl':presetsModal(true);return;
 case'usepreset':{const p=PRESET_PLANS.find(x=>x.id===i);if(!p)return;const c=buildRoutineFromPreset(p);db.routines[me.id]=c;day=0;closeM();toast('Plan "'+p.name+'" cargado');if(isCloud())FB.saveRoutine(me.id,c).catch(()=>{});else saveLocal();break}
 case'preset2tpl':{const p=PRESET_PLANS.find(x=>x.id===i);if(!p)return;const t={id:'tpl_'+uid(),name:p.name,routine:buildRoutineFromPreset(p)};db.templates.push(t);ed=t.id;edStu=null;day=0;closeM();toast('Plantilla importada');if(isCloud())FB.createTemplate(t).catch(()=>{});else saveLocal();break}
 case'openchat':openFeedbackChat(i);return;
 case'settype':cycleSetType(+i);return;
 case'applyov':applyOverloadToLog();return;
 case'swapex':if(lg)swapExerciseModal(lg.name);return;
 case'doswap':applyLiveSwap(i);return;
 case'onboard':onboardingModal();return;
 case'sharewk':shareWorkoutCardModal();return;
 case'chjoin':toggleJoinChallenge(i);break;
 case'chnew':newChallengeModal();return;
 case'chdel':{
  confirmModal('Eliminar reto','¿Eliminar este reto mensual del gimnasio?','Eliminar',()=>{
   saveChallenges(getChallenges().filter(c=>c.id!==i));
   if(isCloud()&&window.FB&&FB.deleteChallenge)FB.deleteChallenge(i).catch(()=>{});
   render();toast('Reto eliminado');
  });
  return;
 }
 case'recmodal':recoveryModal();return;
 case'cardiomodal':cardioModal();return;
 case'delcardio':updateUserPro(me.id,u=>{u.cardio=u.cardio.filter(c=>c.id!==i)});toast('Cardio eliminado');break;
 case'theme':toggleTheme();return;
 case'installapp':if(typeof triggerInstallApp==='function')triggerInstallApp();return;
 case'backup':backupModal();return;
 case'expbak':exportFullBackup();return;
 case'plates':{const w=(lg&&lg.rows&&parseFloat((lg.rows.find(r=>r.type!=='W')||lg.rows[0])?.w))||0;warmupPlateModal(w,Boolean(lg));return}
 case'addwarmups':insertWarmupsIntoLog();return;
 case'sessdet':sessionDetailModal(i);return;
 case'sharesess':shareSessionByDate(i);return;
 case'injury':injuryModal(i);return;
 case'deload':toggleDeloadForStudent(i);return;
 case'newstu':newStudentModal();return;
 case'paym':payModal(i);return;
 case'delpay':{
  const [sid,pid,pdate,pamt]=String(i||'').split('|');
  const u=db.users.find(x=>x.id===sid);
  if(!u)return;
  confirmModal('Anular pago','¿Anular el pago de '+money(+pamt||0)+' del '+fmt(pdate)+'?','Anular pago',async()=>{
   u.hist=(u.hist||[]).filter((p,idx)=>p.id?p.id!==pid:String(idx)!==pid);
   u.hist.sort((a,b)=>a.d.localeCompare(b.d));
   u.last=u.hist.length?u.hist[u.hist.length-1].d:'';
   render();toast('Pago anulado');
   if(isCloud()&&pid)await FB.deletePayment(u.id,pid,u.last).catch(()=>{});else saveLocal();
  });
  return;
 }
 case'cfg':{const u=db.users.find(x=>x.id===i);if(!u)return;modal('Configurar a '+esc(u.name),`<label>Días de membresía<input id="dd" type="number" min="1" max="3650" value="${u.days||30}"></label><label>Plan<select id="dpl"><option value="">Personalizado</option>${db.plans.map(p=>`<option value="${p.id}" ${u.plan===p.id?'selected':''}>${esc(p.name)} (${p.days} d, ${money(p.price)})</option>`).join('')}</select></label><label>Mensualidad<input id="dp" type="number" min="0" max="1000000" step="any" value="${u.price||0}"></label><label>Método habitual<select id="dm">${['Efectivo','Transferencia','Tarjeta'].map(m=>`<option ${u.method===m?'selected':''}>${m}</option>`).join('')}</select></label><label>WhatsApp con código de país<input id="dw" type="tel" maxlength="30" placeholder="5215512345678" value="${esc(u.phone||'')}"></label>`,'Guardar',async()=>{
  u.days=Math.max(1,Math.min(3650,parseInt(v('dd'))||30));u.price=Math.max(0,+v('dp')||0);u.method=v('dm');
  const pl=db.plans.find(p=>p.id===v('dpl'));if(pl){u.plan=pl.id;u.days=pl.days;u.price=pl.price}else u.plan='';
  u.phone=v('dw').trim().slice(0,30);closeM();render();toast('Alumno actualizado');
  if(isCloud())await FB.updateStudentConfig(u.id,u).catch(()=>{});else saveLocal();
 });return}
 case'hist':openHistModal(i);return;
 case'ck':checkIn();return;
 case'qr':qrModal();return;
 case'mck':manualCheckIn(v('mck-u'));return;
 case'bnew':bodyModal();return;
 case'bwgoal':bodyGoalModal();return;
 case'book':bookClass(i);return;
 case'clscal':downloadClassIcs(i);return;
 case'rosterck':{
  const [cid,uid_]=String(i||'').split('|');
  const u=db.users.find(x=>x.id===uid_);
  if(!u){toast('Alumno no encontrado en directorio');return}
  const added=await applyCheckInForUser(u);
  render();
  rosterModal(cid);
  toast(added?'Asistencia registrada para '+u.name:u.name+' ya tiene check-in hoy');
  return;
 }
 case'cnew':classModal();return;
 case'cedit':classModal(i);return;
 case'roster':rosterModal(i);return;
 case'cdel':{
  const c=db.classes.find(x=>x.id===i);
  confirmModal('Eliminar clase','¿Eliminar la clase "'+(c?c.name:'')+'"? Se perderán sus reservas.','Eliminar',()=>{
   db.classes=db.classes.filter(x=>x.id!==i);
   if(isCloud())FB.deleteClass(i).catch(()=>{});else saveLocal();
   render();toast('Clase eliminada');
  });
  return;
 }
 case'stu':stuModal(i);return;
 case'sturut':{
  ed=null;edStu=i;day=0;tab='tpl';closeM();break;
 }
 case'stuback':{
  edStu=null;tab='pay';break;
 }
 case'role':{const u=db.users.find(x=>x.id===i);if(!u)return;if(isCloud())await FB.toggleCoachRole(u).catch(()=>{});u.role=u.role==='coach'?'alumno':'coach';if(!isCloud())saveLocal();closeM();toast('Rol actualizado a '+u.role);break}
 case'seed':{if(!isCloud())return;toast('Cargando datos de ejemplo...');await FB.seedSampleGymData().catch(()=>{});await FB.refresh();toast('Datos de ejemplo creados');return}
 case'pnew':planModal();return;
 case'pdel':{
  const p=db.plans.find(x=>x.id===i);
  confirmModal('Eliminar plan','¿Eliminar el plan "'+(p?p.name:'')+'"?','Eliminar',()=>{
   db.plans=db.plans.filter(x=>x.id!==i);
   if(isCloud())FB.deletePlan(i).catch(()=>{});else saveLocal();
   render();toast('Plan eliminado');
  });
  return;
 }
 case'lnew':libModal();return;
 case'ldel':{
  const l=db.lib.find(x=>x.id===i);
  confirmModal('Eliminar técnica','¿Eliminar el consejo de "'+(l?l.name:'')+'"?','Eliminar',()=>{
   db.lib=db.lib.filter(x=>x.id!==i);
   if(isCloud())FB.deleteExerciseGuide(i).catch(()=>{});else saveLocal();
   render();toast('Técnica eliminada');
  });
  return;
 }
 case'csv':csv();return;
 case'pf':pf=i;break;
 case'rest':startRest(i);return;case'rdelta':adjustRest(+i);return;case'rstop':stopRest();return;
 case'tnew':modal('Nueva plantilla',`<label>Nombre<input id="tnm" maxlength="100"></label>`,'Crear',async()=>{const n=v('tnm').trim().slice(0,100);if(!n)return toast('Escribe un nombre');const t={id:'tpl_'+uid(),name:n,routine:emptyR()};db.templates.push(t);ed=t.id;edStu=null;closeM();render();if(isCloud())await FB.createTemplate(t).catch(()=>{});else saveLocal()});return;
 case'tedit':ed=i;edStu=null;day=0;break;case'tback':ed=null;break;
 case'tdel':{
  const t=db.templates.find(x=>x.id===i);
  confirmModal('Eliminar plantilla','¿Eliminar la plantilla "'+(t?t.name:'')+'"?','Eliminar',()=>{
   db.templates=db.templates.filter(x=>x.id!==i);ed=null;
   if(isCloud())FB.deleteTemplate(i).catch(()=>{});else saveLocal();
   render();toast('Plantilla eliminada');
  });
  return;
 }
 case'like':{const p=db.posts.find(x=>x.id===i);if(!p)return;const was=Boolean(p.likedByMe);p.likedByMe=!was;p.likesCount=Math.max(0,(p.likesCount||0)+(was?-1:1));if(isCloud())FB.toggleLikePost(p.id,was).catch(()=>{});else saveLocal();break}
 case'pin':{const p=db.posts.find(x=>x.id===i);if(!p)return;p.pin=!p.pin;if(isCloud())FB.togglePinPost(p.id,p.pin).catch(()=>{});else saveLocal();break}
 case'delpost':{
  confirmModal('Eliminar publicación','¿Seguro que quieres borrar esta publicación del muro?','Eliminar',()=>{
   db.posts=db.posts.filter(x=>x.id!==i);
   if(isCloud())FB.deletePost(i).catch(()=>{});else saveLocal();
   render();toast('Publicación eliminada');
  });
  return;
 }
 case'newpost':modal('Nueva publicación',`<label>Texto<textarea id="pt" rows="4" maxlength="2000"></textarea></label><label>Enlace de imagen HTTPS (opcional)<input id="pi" type="url" maxlength="500" placeholder="https://..."></label><label>Enlace de video HTTPS (opcional)<input id="pv" type="url" maxlength="500" placeholder="https://..."></label><label style="flex-direction:row;align-items:center;gap:8px"><input id="pp" type="checkbox" style="width:auto"> Fijar arriba</label>`,'Publicar',async()=>{
  const text=v('pt').trim().slice(0,2000),imgUrl=v('pi').trim(),vidUrl=v('pv').trim();
  if(imgUrl&&!/^https:\/\/.+/.test(imgUrl))return toast('La imagen debe ser un enlace https://');
  if(vidUrl&&!/^https:\/\/.+/.test(vidUrl))return toast('El video debe ser un enlace https://');
  if(!text&&!imgUrl&&!vidUrl)return toast('Agrega texto o un enlace de imagen/video');
  const p={id:'post_'+uid(),authorId:me.id,by:me.name,ts:Date.now(),pin:$('#pp').checked,text,img:imgUrl,vid:vidUrl,likesCount:0,likedByMe:false};
  db.posts.unshift(p);closeM();render();toast('Publicado');
  if(isCloud())await FB.createPost(p).catch(()=>{});else saveLocal();
 });return;
 }render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset)});
document.addEventListener('input',e=>{
 if(e.target&&e.target.id==='stu-search'){stuSearch=e.target.value;render()}
});
document.addEventListener('change',e=>{
 if(!e.target)return;
 if(e.target.id==='tn'&&ed){const t=db.templates.find(x=>x.id===ed);if(!t)return;t.name=e.target.value.trim().slice(0,100)||'Sin nombre';if(isCloud())FB.updateTemplate(t).catch(()=>{});else saveLocal()}
 if(e.target.id==='cmp-a'){photoBeforeId=e.target.value;render()}
 if(e.target.id==='cmp-b'){photoAfterId=e.target.value;render()}
});
bootLocalSession();
tryUrlCheckIn();
