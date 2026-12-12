// utils.js: Utilidades, constantes y estado global
const K='forja_db_v2',S='forja_sess',DN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const $=s=>document.querySelector(s),v=id=>($('#'+id)||{}).value||'';
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const td=()=>ymd(new Date()),pd=s=>new Date(s+'T00:00:00');
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const fmt=s=>pd(s).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'});
const cvt=(w,u)=>+(u==='lb'?w*2.2046:w).toFixed(1),cap=k=>k.charAt(0).toUpperCase()+k.slice(1);
const emptyR=()=>({d:[[],[],[],[],[],[],[]],l:['','','','','','','']});
const today=()=>(new Date().getDay()+6)%7;
let db,me,tab,day=today(),ed=null,am='in',mcb=null,lg=null;
const money=n=>'$'+(+n||0).toLocaleString('es-MX');
const ini=n=>String(n).split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const fmt2=s=>pd(s).toLocaleDateString('es',{day:'2-digit',month:'short',year:'numeric'}).replace(/\./g,'');
const dueOf=u=>addD(u.last,(u.days||30)+(u.extra||0));
