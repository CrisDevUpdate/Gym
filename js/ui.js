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
let rtI=null;
function startRest(s){
 clearInterval(rtI);let n=Math.max(5,+s||60);const b=$('#rt');b.style.display='flex';
 const paint=()=>{b.innerHTML=`<span>Descanso</span><b>${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}</b><button class="x" data-a="rstop" aria-label="Detener descanso">✕</button>`};paint();
 rtI=setInterval(()=>{n--;if(n<=0){stopRest();toast('¡Descanso terminado! Siguiente serie');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}return}paint()},1000);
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
 home:'<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
 rut:'<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
 prog:'<svg viewBox="0 0 24 24"><path d="M3 19h18"/><path d="M5 15l4-4 4 3 6-7"/></svg>',
 cls:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
 news:'<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 pay:'<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 tpl:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
 more:'<svg viewBox="0 0 24 24"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>',
 guide:'<svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
 plan:'<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
 timer:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>',
 plates:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
 base:'<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>'
};
function stopRest(){clearInterval(rtI);$('#rt').style.display='none'}
