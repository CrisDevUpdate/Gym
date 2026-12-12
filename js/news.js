// news.js: Muro de noticias
function vNews(){
 const c=me.role==='coach',ps=[...db.posts].sort((a,b)=>((b.pin?1:0)-(a.pin?1:0))||b.ts-a.ts);
 return (c?'<button class="btn" data-a="newpost">Nueva publicación</button>':'<h2>Noticias</h2>')+(ps.map(p=>{
  const lk=p.likes.includes(me.id);
  return `<div class="card post"><div class="row"><small><b>${esc(p.by)}</b> · ${new Date(p.ts).toLocaleDateString('es',{day:'numeric',month:'short'})}</small>${p.pin?'<span class="pill warn">Fijado</span>':''}</div>
  ${p.text?`<p>${esc(p.text)}</p>`:''}${p.img?`<img src="${p.img}" alt="Foto del gimnasio">`:''}${p.vid?`<video src="${p.vid}" controls playsinline preload="metadata"></video>`:''}
  <div class="row" style="margin-top:10px"><button class="like ${lk?'on':''}" data-a="like" data-i="${p.id}">${lk?'♥':'♡'} Me gusta ${p.likes.length}</button>
  ${c?`<span class="btns" style="width:auto"><button style="width:auto;padding:0 10px" data-a="pin" data-i="${p.id}">${p.pin?'Desfijar':'Fijar'}</button><button data-a="delpost" data-i="${p.id}" aria-label="Eliminar">✕</button></span>`:''}</div></div>`}).join('')||'<p class="mut">Aún no hay publicaciones.</p>');
}
