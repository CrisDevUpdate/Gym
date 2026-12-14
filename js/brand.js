// brand.js: Personalización de marca del gimnasio, preferencias del usuario (meta semanal) y utilidades de compresión de imágenes
const BRAND_KEY='forja_brand_v1',PREFS_KEY='forja_prefs_v1',BODY_EXT_KEY='forja_body_ext_v1';
const DEFAULT_BRAND={name:'FORJA GYM',accent:'#ff5a1f',hours:'Lun–Vie 6:00–22:00 · Sáb 8:00–14:00',whatsapp:'',logo:''};
const BRAND_SWATCHES=[
 {c:'#ff5a1f',n:'Forja'},
 {c:'#ef4444',n:'Rojo'},
 {c:'#f59e0b',n:'Ámbar'},
 {c:'#84cc16',n:'Lima'},
 {c:'#10b981',n:'Esmeralda'},
 {c:'#3b82f6',n:'Azul'}
];

function getBrand(){
 try{
  const raw=JSON.parse(localStorage.getItem(BRAND_KEY)||'null');
  if(raw&&typeof raw==='object')return Object.assign({},DEFAULT_BRAND,raw);
 }catch(e){}
 return Object.assign({},DEFAULT_BRAND);
}
function saveBrand(cfg,skipCloud){
 const clean={
  name:String(cfg.name||DEFAULT_BRAND.name).trim().slice(0,40)||DEFAULT_BRAND.name,
  accent:/^#[0-9a-fA-F]{6}$/.test(cfg.accent||'')?cfg.accent:DEFAULT_BRAND.accent,
  hours:String(cfg.hours||'').trim().slice(0,120),
  whatsapp:String(cfg.whatsapp||'').replace(/[^\d+ -]/g,'').trim().slice(0,25),
  logo:typeof cfg.logo==='string'&&cfg.logo.startsWith('data:image/')&&cfg.logo.length<=40000?cfg.logo:''
 };
 try{localStorage.setItem(BRAND_KEY,JSON.stringify(clean))}catch(e){toast('No se pudo guardar la marca (imagen muy grande)')}
 applyBrand();
 if(!skipCloud&&typeof isCloud==='function'&&isCloud()&&window.me&&window.me.role==='coach'&&window.FB&&FB.saveGymBrand){
  FB.saveGymBrand(clean).catch(()=>{});
 }
 return clean;
}
function applyBrand(){
 const b=getBrand();
 document.documentElement.style.setProperty('--ac',b.accent);
 document.title=b.name;
}

function getAllPrefs(){
 try{return JSON.parse(localStorage.getItem(PREFS_KEY)||'{}')||{}}catch(e){return{}}
}
function getWeeklyGoal(uid_){
 const p=getAllPrefs(),v_=p[uid_]&&p[uid_].weeklyGoal;
 return Number.isInteger(v_)&&v_>=1&&v_<=7?v_:3;
}
function setWeeklyGoal(uid_,days){
 const d=Math.max(1,Math.min(7,parseInt(days)||3));
 const p=getAllPrefs();
 p[uid_]=Object.assign({},p[uid_],{weeklyGoal:d});
 try{localStorage.setItem(PREFS_KEY,JSON.stringify(p))}catch(e){}
 return d;
}
function getBodyWeightGoal(uid_){
 const p=getAllPrefs(),v_=p[uid_]&&p[uid_].weightGoalKg;
 if(v_>0&&v_<=500)return +v_;
 if(typeof getUserPro==='function'){
  const pr=getUserPro(uid_).profile;
  if(pr&&pr.weightGoalKg>0&&pr.weightGoalKg<=500)return +pr.weightGoalKg;
 }
 return 0;
}
function setBodyWeightGoal(uid_,kg){
 const val=kg>0&&kg<=500?+(+kg).toFixed(1):0;
 const p=getAllPrefs();
 p[uid_]=Object.assign({},p[uid_],{weightGoalKg:val});
 try{localStorage.setItem(PREFS_KEY,JSON.stringify(p))}catch(e){}
 if(typeof updateUserPro==='function'){
  updateUserPro(uid_,u=>{u.profile=Object.assign({},u.profile||{},{weightGoalKg:val})});
 }
 return val;
}

function getBodyExtStore(){
 try{return JSON.parse(localStorage.getItem(BODY_EXT_KEY)||'{}')||{}}catch(e){return{}}
}
function saveBodyExtStore(store){
 try{localStorage.setItem(BODY_EXT_KEY,JSON.stringify(store));return true}
 catch(e){toast('Almacenamiento lleno. Elimina alguna foto antigua.');return false}
}
function getBodyExt(uid_){
 const s=getBodyExtStore()[uid_]||{};
 return{extra:s.extra||{},photos:Array.isArray(s.photos)?s.photos:[]};
}
function saveBodyExtraForDate(uid_,dateStr,fields){
 const all=getBodyExtStore();
 const cur=all[uid_]||{extra:{},photos:[]};
 cur.extra=cur.extra||{};
 cur.extra[dateStr]={
  chest:+(fields.chest||0)||0,
  arm:+(fields.arm||0)||0,
  leg:+(fields.leg||0)||0,
  note:String(fields.note||'').trim().slice(0,200)
 };
 all[uid_]=cur;
 saveBodyExtStore(all);
}
function addBodyPhoto(uid_,entry){
 const all=getBodyExtStore();
 const cur=all[uid_]||{extra:{},photos:[]};
 cur.photos=Array.isArray(cur.photos)?cur.photos:[];
 cur.photos.push(entry);
 cur.photos.sort((a,b)=>a.d.localeCompare(b.d));
 if(cur.photos.length>24)cur.photos=cur.photos.slice(-24);
 all[uid_]=cur;
 return saveBodyExtStore(all);
}
function deleteBodyPhoto(uid_,photoId){
 const all=getBodyExtStore();
 const cur=all[uid_];
 if(!cur||!Array.isArray(cur.photos))return;
 cur.photos=cur.photos.filter(p=>p.id!==photoId);
 all[uid_]=cur;
 saveBodyExtStore(all);
}

function compressImageFile(file,maxDim,quality){
 return new Promise((resolve,reject)=>{
  if(!file||!file.type.startsWith('image/'))return reject(new Error('Archivo inválido'));
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('No se pudo leer la imagen'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Imagen no compatible'));
   img.onload=()=>{
    const max=maxDim||720;
    let w=img.width,h=img.height;
    if(w>max||h>max){
     if(w>=h){h=Math.round(h*(max/w));w=max}
     else{w=Math.round(w*(max/h));h=max}
    }
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    ctx.drawImage(img,0,0,w,h);
    resolve(c.toDataURL('image/jpeg',quality||0.76));
   };
   img.src=reader.result;
  };
  reader.readAsDataURL(file);
 });
}
applyBrand();
