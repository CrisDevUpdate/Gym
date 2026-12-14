// ui.js: Componentes de interfaz compartidos: toast, modal (Esc + backdrop + Enter), confirmaciones y temporizador
function toast(m){const t=$('#t');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2400)}
function modal(title,body,ok,cb,opts){
 const danger=opts&&opts.danger;
 $('#m').innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="row"><h2>${title}</h2><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>${body}${cb?`<button class="btn${danger?' red':''}" data-a="ok">${ok||'Guardar'}</button>`:''}</div>`;
 $('#m').className='show';
 mcb=cb||null;
}
function confirmModal(title,msg,okLabel,onConfirm){
 modal(esc(title),`<p class="mut" style="margin:4px 0">${esc(msg)}</p><div class="row"><button class="ghost" style="flex:1" data-a="close">Cancelar</button><button class="btn red" style="flex:1" data-a="ok">${esc(okLabel||'Eliminar')}</button></div>`,null,null);
 mcb=async()=>{closeM();await onConfirm()};
}
const closeM=()=>{if(typeof hiitStop==='function')hiitStop();$('#m').className='';mcb=null;lg=null};
// Close modal on backdrop click
document.addEventListener('click',e=>{if(e.target&&e.target.id==='m')closeM()});
// Close modal on Escape and submit on Enter inside single-line modal inputs
document.addEventListener('keydown',e=>{
 const mEl=$('#m');
 if(!mEl||!mEl.classList.contains('show'))return;
 if(e.key==='Escape'){e.preventDefault();closeM();return}
 if(e.key==='Enter'&&mcb&&e.target&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){
  e.preventDefault();mcb();
 }
});
let rtI=null,rtLeft=0;
function paintRest(){
 const b=$('#rt');if(!b)return;
 b.innerHTML=`<span>Desc</span><button type="button" class="rt-btn" data-a="rdelta" data-i="-15" aria-label="Restar 15 segundos">-15s</button><b>${Math.floor(rtLeft/60)}:${String(rtLeft%60).padStart(2,'0')}</b><button type="button" class="rt-btn" data-a="rdelta" data-i="15" aria-label="Sumar 15 segundos">+15s</button><button type="button" class="x" data-a="rstop" aria-label="Saltar descanso">✕</button>`;
}
function startRest(s){
 clearInterval(rtI);rtLeft=Math.max(5,+s||60);const b=$('#rt');b.style.display='flex';
 paintRest();
 rtI=setInterval(()=>{
  rtLeft--;
  if(rtLeft<=0){
   stopRest();
   toast('¡Descanso terminado! Siguiente serie');
   if(typeof beepTone==='function')beepTone(960,240);
   try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
   return;
  }
  if(rtLeft<=3&&typeof beepTone==='function')beepTone(660,70);
  paintRest();
 },1000);
}
function adjustRest(delta){
 if(!rtI)return;
 rtLeft=Math.max(5,Math.min(1800,rtLeft+(+delta||0)));
 paintRest();
}
var subTabs={home:'today',rut:'week',prog:'strength',news:'feed',pay:'list',tpl:'list',cls:'list',more:'biz'};
function getSub(g,def){return subTabs[g]||def}
function subTabsHtml(g,items){
 const cur=getSub(g,items[0][0]);
 return `<div class="subtabs" role="tablist">${items.map(it=>{
  const id=it[0],lbl=it[1],cnt=it[2];
  return `<button type="button" role="tab" aria-selected="${cur===id}" class="${cur===id?'on':''}" data-a="subtab" data-g="${g}" data-i="${id}">${esc(lbl)}${cnt?` <span class="sub-cnt">${cnt}</span>`:''}</button>`;
 }).join('')}</div>`;
}
var NAV_SVG={
 home:'<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
 rut:'<svg viewBox="0 0 24 24"><path d="M14.4 14.4L9.6 9.6M18.6 7.5l-2.1-2.1M7.5 18.6l-2.1-2.1M20.5 9.5l-6-6M9.5 20.5l-6-6M16.5 11.5l-5 5M12.5 7.5l-5 5"/></svg>',
 prog:'<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
 cls:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 18h2"/></svg>',
 news:'<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 pay:'<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 tpl:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
 more:'<svg viewBox="0 0 24 24"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>',
 guide:'<svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
 plan:'<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
 timer:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>',
 plates:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
 base:'<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>'
};
var UI_SVG={
 warn:'<svg class="alert-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="1.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
 drop:'<svg class="q-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
 flame:'<svg class="q-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 3.2-1.8 5.2-1.8 7.5 0 1.4 1 2.5 2.3 2.5 1.7 0 2.7-1.6 2.7-3.4 2.3 1.7 3.8 4.4 3.8 7.2A7 7 0 0 1 5 15.8C5 11.4 8.2 7.4 12 2z"/></svg>',
 chat:'<svg class="q-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
};
function stopRest(){clearInterval(rtI);rtI=null;rtLeft=0;$('#rt').style.display='none'}
