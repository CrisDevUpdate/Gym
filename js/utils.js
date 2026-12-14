// utils.js: Utilidades, constantes, catálogo base de ejercicios y estado global
const K='forja_db_v1',S='forja_sess',DN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const BASE_EXERCISES=[
 'Press de banca','Press inclinado con mancuernas','Press declinado','Aperturas con mancuernas','Fondos en paralelas','Cruce en polea',
 'Dominadas','Remo con barra','Remo con mancuerna','Jalón al pecho','Remo en polea baja','Face pull',
 'Sentadilla','Sentadilla frontal','Prensa de pierna','Peso muerto','Peso muerto rumano','Hip thrust','Zancadas','Extensión de cuádriceps','Curl femoral','Elevación de talones',
 'Press militar','Press de hombro con mancuernas','Elevaciones laterales','Pájaros con mancuernas',
 'Curl de bíceps con barra','Curl martillo','Extensión de tríceps en polea','Press francés',
 'Plancha','Crunch abdominal','Crunch en polea','Elevación de piernas','Burpees','Kettlebell swing'
];
const $=s=>document.querySelector(s),v=id=>($('#'+id)||{}).value||'';
function uid(){return Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4)}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function td(){return ymd(new Date())}
const pd=s=>new Date(s+'T00:00:00');
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const fmt=s=>pd(s).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'});
const fmtShort=s=>pd(s).toLocaleDateString('es',{day:'numeric',month:'short'});
const cvt=(w,u)=>+(u==='lb'?w*2.2046:w).toFixed(1),cap=k=>k.charAt(0).toUpperCase()+k.slice(1);
function emptyR(){return{d:[[],[],[],[],[],[],[]],l:['','','','','','','']}}
function emptyDb(){return{users:[],routines:{},templates:[],logs:{},plans:[],classes:[],lib:[],checkins:{},body:{},posts:[],rankings:[]}}
function exerciseCatalog(){
 const seen=new Map();
 const add=name=>{const clean=String(name||'').trim();if(!clean)return;const k=norm(clean);if(!seen.has(k))seen.set(k,clean)};
 BASE_EXERCISES.forEach(add);
 (db.lib||[]).forEach(l=>add(l.name));
 (db.templates||[]).forEach(t=>(t.routine?.d||[]).forEach(dayL=>dayL.forEach(x=>add(x.n))));
 Object.values(db.routines||{}).forEach(r=>(r?.d||[]).forEach(dayL=>dayL.forEach(x=>add(x.n))));
 if(me&&db.logs&&db.logs[me.id])Object.keys(db.logs[me.id]).forEach(k=>add(cap(k)));
 return[...seen.values()].sort((a,b)=>a.localeCompare(b,'es'));
}
const today=()=>(new Date().getDay()+6)%7;
var db=emptyDb(),me=null,tab=null,day=today(),ed=null,edStu=null,am='in',mcb=null,lg=null,viewAsAlumno=false,stuSearch='',chartMode='weight';
const money=n=>'$'+(+n||0).toLocaleString('es');
