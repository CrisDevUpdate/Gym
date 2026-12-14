// store.js: Capa de datos híbrida (localStorage instantáneo + Cloud Firestore opcional)
function isCloud(){return Boolean(window.FB&&window.FB.fbUser)}
function syncLocalRankings(){
 if(!db||!db.users)return;
 const mo=td().slice(0,7);
 db.rankings=db.users.filter(u=>u.role==='alumno').map(u=>{
  const arr=(db.checkins&&db.checkins[u.id])||[];
  return{userId:u.id,displayName:u.name,monthCount:arr.filter(d=>d.startsWith(mo)).length,streakWeeks:typeof streak==='function'?streak(u.id):0};
 }).sort((a,b)=>b.monthCount-a.monthCount);
}
function saveLocal(){
 if(isCloud())return;
 syncLocalRankings();
 try{localStorage.setItem(K,JSON.stringify(db))}catch(e){toast('Almacenamiento lleno')}
}
const save=saveLocal;
function saveCurrentRoutineOrTemplate(){
 if(isCloud()){
  if(ed){
   const t=db.templates.find(x=>x.id===ed);
   if(t)FB.updateTemplate(t).catch(()=>{});
  }else if(edStu){
   FB.saveRoutine(edStu,R()).catch(()=>{});
  }else if(me){
   FB.saveRoutine(me.id,R()).catch(()=>{});
  }
 }else{
  saveLocal();
 }
}
function seedLocal(){
 const r=emptyR();
 const tdIdx=today();
 r.l[tdIdx]='Empuje y tracción';
 r.d[tdIdx]=[{id:uid(),n:'Press de banca',s:4,r:8,t:90},{id:uid(),n:'Remo con barra',s:4,r:10,t:90},{id:uid(),n:'Fondos en paralelas',s:3,r:12,t:60},{id:uid(),n:'Plancha',s:3,r:45,t:45}];
 const nextIdx=(tdIdx+2)%7;
 r.l[nextIdx]='Pierna y glúteo';
 r.d[nextIdx]=[{id:uid(),n:'Sentadilla',s:4,r:8,t:120},{id:uid(),n:'Peso muerto rumano',s:3,r:10,t:90},{id:uid(),n:'Zancadas',s:3,r:12,t:60}];
 const t=emptyR();t.l[0]='Torso';t.l[2]='Pierna';t.l[4]='Full body';
 t.d[0]=[{id:uid(),n:'Press inclinado con mancuernas',s:4,r:8,t:90},{id:uid(),n:'Dominadas',s:4,r:8,t:90}];
 t.d[2]=[{id:uid(),n:'Sentadilla',s:4,r:8,t:120},{id:uid(),n:'Peso muerto',s:3,r:6,t:120}];
 t.d[4]=[{id:uid(),n:'Press militar',s:3,r:10,t:75},{id:uid(),n:'Remo con mancuerna',s:3,r:12,t:60}];
 const a='demo_alumno',a2='demo_sofia',a3='demo_diego',b='demo_coach',L=(w,r_)=>({sets:[{w,r:r_},{w,r:r_},{w:w-2.5,r:r_}]});
 db={
  users:[
   {id:b,uid:b,name:'Coach Marcos',email:'coach@forja.com',role:'coach',unit:'kg',days:30,price:0,method:'Efectivo',plan:'',phone:'',last:'',created:addD(td(),-90),hist:[]},
   {id:a,uid:a,name:'Alumno Demo',email:'alumno@forja.com',role:'alumno',created:addD(td(),-60),last:addD(td(),-27),days:30,unit:'kg',price:350,method:'Efectivo',plan:'',phone:'5215511112222',hist:[{id:'p1',d:addD(td(),-58),amt:350,m:'Efectivo'},{id:'p2',d:addD(td(),-27),amt:350,m:'Efectivo'}]},
   {id:a2,uid:a2,name:'Sofía Reyes',email:'sofia@forja.com',role:'alumno',created:addD(td(),-95),last:addD(td(),-6),days:30,unit:'kg',price:450,method:'Transferencia',plan:'plan_m',phone:'5215533334444',hist:[{id:'p3',d:addD(td(),-92),amt:450,m:'Transferencia'},{id:'p4',d:addD(td(),-62),amt:450,m:'Transferencia'},{id:'p5',d:addD(td(),-34),amt:450,m:'Transferencia'},{id:'p6',d:addD(td(),-6),amt:450,m:'Transferencia'}]},
   {id:a3,uid:a3,name:'Diego Morales',email:'diego@forja.com',role:'alumno',created:addD(td(),-45),last:addD(td(),-14),days:30,unit:'kg',price:350,method:'Tarjeta',plan:'plan_m',phone:'5215555556666',hist:[{id:'p7',d:addD(td(),-44),amt:350,m:'Tarjeta'},{id:'p8',d:addD(td(),-14),amt:350,m:'Tarjeta'}]}
  ],
  routines:{[a]:r,[b]:JSON.parse(JSON.stringify(r))},
  templates:[{id:'tpl_base',name:'Base fuerza 3 días',routine:t}],
  logs:{[a]:{'press de banca':[{d:addD(td(),-21),...L(60,8)},{d:addD(td(),-14),...L(62.5,8)},{d:addD(td(),-7),...L(65,8)},{d:addD(td(),-1),...L(67.5,7)}]}},
  plans:[{id:'plan_m',name:'Mensual',days:30,price:350},{id:'plan_t',name:'Trimestral',days:90,price:900},{id:'plan_c',name:'Clase suelta',days:1,price:60}],
  classes:[{id:'cls_1',name:'Funcional',dow:0,time:'18:00',cap:12,res:[a,a2],wait:[],bookingNames:{[a]:'Alumno Demo',[a2]:'Sofía Reyes'}},{id:'cls_2',name:'Pierna y glúteo',dow:2,time:'19:00',cap:10,res:[a2],wait:[],bookingNames:{[a2]:'Sofía Reyes'}},{id:'cls_3',name:'Cross',dow:4,time:'07:00',cap:8,res:[a],wait:[],bookingNames:{[a]:'Alumno Demo'}}],
  lib:[],
  checkins:{
   [a]:[-1,-2,-4,-8,-9,-11,-15,-16,-18].map(n=>addD(td(),n)),
   [a2]:[-1,-3,-5,-7,-10,-12].map(n=>addD(td(),n)),
   [a3]:[-11,-14,-19].map(n=>addD(td(),n))
  },
  body:{[a]:[{d:addD(td(),-30),kg:82,w:90},{d:addD(td(),-15),kg:81,w:89},{d:addD(td(),-1),kg:80.2,w:88}]},
  posts:[{id:'post_1',authorId:b,by:'Coach Marcos',ts:Date.now()-36e5,pin:true,text:'Bienvenidos a Forja. Horario de lunes a viernes de 6:00 a 22:00. Sábados de 8:00 a 14:00.',img:'',vid:'',likesCount:0,likedByMe:false}],
  rankings:[]
 };
 syncLocalRankings();
 saveLocal();
}
function bootLocalSession(preferredRole){
 let saved=null;
 try{saved=JSON.parse(localStorage.getItem(K))}catch(e){}
 if(saved&&Array.isArray(saved.users)&&saved.users.length){
  db=saved;
  ['plans','classes','lib','templates','posts','rankings'].forEach(k=>db[k]=db[k]||[]);
  ['checkins','body','routines','logs'].forEach(k=>db[k]=db[k]||{});
  db.posts.forEach(p=>{if(typeof p.likesCount!=='number')p.likesCount=(p.likes||[]).length});
  syncLocalRankings();
 }else{
  seedLocal();
 }
 let sid=null;
 try{sid=localStorage.getItem(S)}catch(e){}
 if(preferredRole){
  me=db.users.find(u=>u.role===preferredRole)||db.users[0];
 }else{
  me=db.users.find(u=>u.id===sid)||db.users.find(u=>u.role==='coach')||db.users[0];
 }
 viewAsAlumno=false;
 try{if(me)localStorage.setItem(S,me.id)}catch(e){}
 if(typeof restoreWkSess==='function')restoreWkSess();
 if(typeof render==='function')render();
}
