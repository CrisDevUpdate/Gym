// ui.js: Componentes de interfaz compartidos: toast, modal, imágenes
function toast(m){const t=$('#t');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2200)}
function modal(title,body,ok,cb){$('#m').innerHTML=`<div class="sheet"><div class="row"><h2>${title}</h2><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>${body}${cb?`<button class="btn" data-a="ok">${ok||'Guardar'}</button>`:''}</div>`;$('#m').className='show';mcb=cb}
const closeM=()=>{$('#m').className='';mcb=null;lg=null};
function img(f,mx){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,(mx||800)/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.7))};i.src=fr.result};fr.readAsDataURL(f)})}
const rd=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});
let rtI=null;
function startRest(s){
 clearInterval(rtI);let n=+s||60;const b=$('#rt');b.style.display='flex';
 const paint=()=>{b.innerHTML=`<span>Descanso</span><b>${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}</b><button class="x" data-a="rstop" aria-label="Detener descanso">✕</button>`};paint();
 rtI=setInterval(()=>{n--;if(n<=0){stopRest();toast('¡Descanso terminado! Siguiente serie');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}return}paint()},1000);
}
function stopRest(){clearInterval(rtI);$('#rt').style.display='none'}
