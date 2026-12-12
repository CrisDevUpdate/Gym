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
 save();
}
