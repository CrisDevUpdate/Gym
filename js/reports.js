// reports.js: reportes y estadísticas del coach (ingresos, renovación, activos, por cobrar, plan)
const MS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],capw=s=>s.charAt(0).toUpperCase()+s.slice(1);
let rper='mes';
const rng=(p,o=0)=>{const n=new Date(),y=n.getFullYear(),m=n.getMonth(),a=p==='mes'?[y,m-o,1,y,m-o+1,0]:p==='tri'?[y,m-2-3*o,1,y,m+1-3*o,0]:[y-o,0,1,y-o,12,0];return[ymd(new Date(a[0],a[1],a[2])),ymd(new Date(a[3],a[4],a[5]))]};
const inR=(d,g)=>d>=g[0]&&d<=g[1],kf=n=>'$'+(n/1000).toFixed(1)+'k';
function vReports(){
 const al=db.users.filter(u=>u.role==='alumno'),P=al.flatMap(u=>(u.hist||[]).map(p=>({id:u.id,d:p.d,amt:p.amt}))),sum=g=>P.filter(p=>inR(p.d,g)).reduce((n,p)=>n+p.amt,0),
 g=rng(rper),rev=sum(g),prev=sum(rng(rper,1)),y=new Date().getFullYear(),m=new Date().getMonth(),pct=prev?Math.round((rev-prev)/prev*100):null,
 vs=rper==='mes'?'vs '+MS[(m+11)%12].slice(0,3):rper==='tri'?'vs trim ant':'vs '+(y-1),
 enr=al.filter(u=>!u.created||u.created<=g[1]).length,paid=new Set(P.filter(p=>inR(p.d,g)).map(p=>p.id)).size,ret=enr?Math.round(paid/enr*100):0,
 nw=al.filter(u=>u.created&&inR(u.created,g)).length,pend=al.filter(u=>['warn','bad'].includes(status(u).c)),owed=pend.reduce((n,u)=>n+(+u.price||0),0),
 mo=[5,4,3,2,1,0].map(o=>({m:(m-o+12)%12,v:sum(rng('mes',o))})),mx=Math.max(...mo.map(x=>x.v),1),pc={};
 al.forEach(u=>{const p=db.plans.find(x=>x.id===u.plan),n=p?p.name:'Personalizado';pc[n]=(pc[n]||0)+1});
 const kp=(t,ic,val,sub,c)=>`<div class="card kpi"><div class="row"><small>${t}</small><span>${ic}</span></div><div><div class="v mono">${val}</div><small class="${c||''}">${sub}</small></div></div>`;
 return `<div><h1>Reportes y estadísticas</h1><small>Rendimiento de cobros y retención</small></div>
 <div class="seg">${[['mes',capw(MS[m])],['tri','Trimestre'],['anual','Año '+y]].map(x=>`<button class="${rper===x[0]?'on':''}" data-a="per" data-i="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="kpis">${kp('Ingresos','💰',money(rev),pct==null?'Sin periodo previo':(pct>=0?'+':'')+pct+'% '+vs,pct==null?'':pct>=0?'up':'dn')}${kp('Renovación','🔁',ret+'%',paid+' de '+enr+' renovaron')}${kp('Activos','👥',al.filter(u=>status(u).c!=='bad').length,'+'+nw+' nuevos '+(rper==='mes'?'este mes':'en el periodo'),'up')}${kp('Por cobrar','⏳',money(owed),pend.length+' alumnos pendientes')}</div>
 <div class="card"><div class="row"><div><b>Ingresos mensuales</b><br><small>${capw(MS[mo[0].m])} – ${capw(MS[m])} ${y}</small></div><b class="mono" style="color:var(--ac)">${kf(mo[5].v)}</b></div>
 <div class="bars" style="margin-top:10px">${mo.map((x,i)=>`<div class="${i===5?'cur':''}"><i style="height:${Math.max(4,Math.round(x.v/mx*96))}%" title="${money(x.v)}"></i><small>${capw(MS[x.m].slice(0,3))}</small></div>`).join('')}</div></div>
 <div class="card"><b>Distribución por plan</b>${Object.entries(pc).sort((a,b)=>b[1]-a[1]).map(([n,c])=>{const p=Math.round(c/al.length*100);return `<div style="margin-top:12px"><div class="row"><span>${esc(n)}</span><small class="mono">${c} alumnos · ${p}%</small></div><div class="pbar"><i style="width:${p}%"></i></div></div>`}).join('')}</div>
 <button class="ghost" data-a="csv">Exportar pagos a CSV</button>`;
}
