// store.js: Capa de datos (localStorage). Punto único a reemplazar por Firebase
// ---- Capa de datos: reemplazar load/save por Firestore para producción ----
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch(e){toast('Almacenamiento lleno')}};
async function H(p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('forja'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return btoa(p)}}
async function seed(){
 const r=emptyR();r.l[0]='Pecho y espalda';r.d[0]=[{id:uid(),n:'Press de banca',s:4,r:8,t:90},{id:uid(),n:'Remo con barra',s:4,r:10,t:90},{id:uid(),n:'Fondos',s:3,r:12,t:60}];
 const t=emptyR();t.l[0]='Torso';t.l[2]='Pierna';t.l[4]='Full body';
 t.d[0]=[{id:uid(),n:'Press de banca',s:4,r:8,t:90},{id:uid(),n:'Dominadas',s:4,r:8,t:90}];
 t.d[2]=[{id:uid(),n:'Sentadilla',s:4,r:8,t:120},{id:uid(),n:'Peso muerto rumano',s:3,r:10,t:90}];
 t.d[4]=[{id:uid(),n:'Press militar',s:3,r:10,t:75},{id:uid(),n:'Remo con mancuerna',s:3,r:12,t:60}];
 const a=uid(),b=uid(),L=(w,r)=>({sets:[{w,r},{w,r},{w:w-2.5,r}]});
 db={users:[{id:b,name:'Coach Marcos',email:'coach@forja.com',pw:await H('coach123'),role:'coach'},{id:a,name:'Alumno Demo',email:'alumno@forja.com',pw:await H('alumno123'),role:'alumno',created:addD(td(),-60),last:addD(td(),-27),days:30,unit:'kg',price:350,method:'Efectivo',hist:[{d:addD(td(),-27),amt:350,m:'Efectivo'}]}],
 routines:{[a]:r},templates:[{id:uid(),name:'Base fuerza 3 días',routine:t}],
 logs:{[a]:{'press de banca':[{d:addD(td(),-21),...L(60,8)},{d:addD(td(),-14),...L(62.5,8)},{d:addD(td(),-7),...L(65,8)},{d:addD(td(),-1),...L(67.5,7)}]}},
 plans:[{id:uid(),name:'Mensual',days:30,price:350},{id:uid(),name:'Trimestral',days:90,price:900},{id:uid(),name:'Clase suelta',days:1,price:60}],
 classes:[{id:uid(),name:'Funcional',dow:0,time:'18:00',cap:12,res:[],wait:[]},{id:uid(),name:'Pierna y glúteo',dow:2,time:'19:00',cap:10,res:[],wait:[]},{id:uid(),name:'Cross',dow:4,time:'07:00',cap:2,res:[],wait:[]}],lib:[],
 checkins:{[a]:[-1,-2,-4,-8,-9,-11,-15,-16,-18].map(n=>addD(td(),n))},body:{[a]:[{d:addD(td(),-30),kg:82,w:90},{d:addD(td(),-15),kg:81,w:89},{d:addD(td(),-1),kg:80.2,w:88}]},
 posts:[{id:uid(),by:'Coach Marcos',ts:Date.now()-36e5,pin:true,text:'Bienvenidos a Forja. Horario de lunes a viernes de 6:00 a 22:00. Sábados de 8:00 a 14:00.',likes:[]}]};
 norm();
 const P=db.plans=[{id:uid(),name:'Fuerza 30d',days:30,price:1400},{id:uid(),name:'Full Access',days:30,price:1900},{id:uid(),name:'Asesoría Online',days:30,price:900},{id:uid(),name:'Trimestral',days:90,price:3600}],pw=await H('alumno123'),al=db.users.find(u=>u.role==='alumno');
 al.plan=P[1].id;al.price=1900;al.created=addD(td(),-170);al.hist=[0,1,2,3,4,5].map(k=>({d:addD(td(),-27-30*k),amt:1900,m:k%2?'Transferencia':'Efectivo'}));
 const mk=(n,pi,off,mo)=>{const p=P[pi],h=Array.from({length:Math.max(1,Math.round(mo*30/p.days))},(_,k)=>({d:addD(td(),-off-p.days*k),amt:p.price,m:k%2?'Transferencia':'Efectivo'}));return{id:uid(),name:n,email:n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'.')+'@forja.com',pw,role:'alumno',created:addD(td(),-30*mo),last:h[0].d,days:p.days,unit:'kg',price:p.price,method:'Efectivo',plan:p.id,hist:h}};
 [['Sofía Ramírez',0,7,6],['Mateo Herrera',2,34,4],['Valeria Ortiz',1,12,5],['Diego Salas',0,25,3],['Camila Núñez',0,3,1],['Andrés Peña',2,38,6],['Lucía Vega',3,20,6]].forEach((x,i)=>{const u=mk(...x);db.users.push(u);db.checkins[u.id]=Array.from({length:4+i*2},(_,k)=>addD(td(),-k-1))});
 const mt=db.users.find(u=>u.name==='Mateo Herrera'),co=db.users.find(u=>u.role==='coach');
 db.payreq.push({id:uid(),u:mt.id,plan:mt.plan,amt:mt.price,days:30,m:'Transferencia',img:'',ts:Date.now()-72e5,st:'pend'});
 db.msgs.push({id:uid(),ts:Date.now()-864e5,from:co.id,to:'all',text:'Aviso: el sábado cerramos a las 14:00. ¡Gracias!'},{id:uid(),ts:Date.now()-5e7,from:al.id,to:'coach',text:'Entendido, gracias coach.'});
 save();
}
function norm(){db.settings=Object.assign({gym:'FORJA GYM · Centro',cycle:30,window:3,remind:true,digest:true,block:true,payInfo:'Transferencia a la CLABE 0000 0000 0000 0000 00. Envía tu comprobante.'},db.settings||{});['plans','classes','lib','payreq','msgs'].forEach(k=>db[k]=db[k]||[]);['checkins','body','photos'].forEach(k=>db[k]=db[k]||{})}
