// news.js: Comunidad del gimnasio organizada en Muro, Retos mensuales y Ranking con tarjetas Forged Industrial
function vNews(){
 const c=me.role==='coach'&&!viewAsAlumno;
 const sub=getSub('news','feed');
 const tabList=c?[['feed','Muro'],['chal','Retos y ranking']]:[['feed','Muro'],['chal','Retos'],['rank','Ranking']];
 const actBtn=c?(sub==='feed'?'<button class="ghost sm" data-a="newpost">+ Publicar</button>':'<button class="ghost sm" data-a="chnew">+ Nuevo reto</button>'):'';
 const head=`<div class="pg-head"><h2>Comunidad</h2>${actBtn}</div>${subTabsHtml('news',tabList)}`;

 if(sub==='chal'){
  if(c)return head+vChallengesCard(true)+vRank();
  return head+(vChallengesCard(false)||'<article class="card-box"><div class="card-head"><h2 class="card-head-title">Retos del gimnasio</h2></div><div class="card-body"><small>No hay retos activos este mes.</small></div></article>');
 }
 if(sub==='rank'){
  return head+vRank();
 }

 const ps=[...db.posts].sort((a,b)=>((b.pin?1:0)-(a.pin?1:0))||b.ts-a.ts);
 return head+(ps.map(p=>{
  const lk=Boolean(p.likedByMe);
  const cnt=p.likesCount||0;
  return `<article class="card-box post">
   <div class="card-head">
    <div style="min-width:0"><h2 class="card-head-title">${esc(p.by)}</h2><small>${new Date(p.ts).toLocaleDateString('es',{day:'numeric',month:'short'})}</small></div>
    ${p.pin?'<span class="card-tag">Fijado</span>':''}
   </div>
   <div class="card-body">
    ${p.text?`<p style="margin:0">${esc(p.text)}</p>`:''}${p.img?`<img src="${esc(p.img)}" alt="Foto del gimnasio" loading="lazy" referrerpolicy="no-referrer">`:''}${p.vid?`<div><a class="ghost sm" target="_blank" rel="noopener noreferrer" href="${esc(p.vid)}">Ver video ↗</a></div>`:''}
    <div class="row"><button class="like ${lk?'on':''}" data-a="like" data-i="${p.id}">${lk?'♥':'♡'} Me gusta ${cnt}</button>
    ${c?`<span class="btns" style="width:auto"><button style="width:auto;padding:0 10px" data-a="pin" data-i="${p.id}">${p.pin?'Desfijar':'Fijar'}</button><button data-a="delpost" data-i="${p.id}" aria-label="Eliminar">✕</button></span>`:''}</div>
   </div>
  </article>`;
 }).join('')||'<div class="card"><small>Aún no hay publicaciones en el muro.</small></div>');
}
