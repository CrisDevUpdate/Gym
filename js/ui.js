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
function stopRest(){clearInterval(rtI);$('#rt').style.display='none'}
