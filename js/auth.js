// auth.js: Autenticación: login, registro, sesión
const ss=()=>{try{localStorage.setItem(S,me.id)}catch(e){}};
function authView(){
 const up=am==='up';
 return `<div class="auth"><div class="logo" style="font-size:44px">FORJA GYM</div><small>${up?'Crea tu cuenta de alumno':'Entra para ver tu rutina y tu membresía'}</small>
 ${up?'<label>Nombre<input id="n" autocomplete="name"></label>':''}
 <label>Correo<input id="e" type="email" autocomplete="email"></label>
 <label>Contraseña<input id="p" type="password" autocomplete="${up?'new-password':'current-password'}"></label>
 ${up?'<label>Código de coach (opcional)<input id="c" placeholder="Solo para el personal"></label>':''}
 <button class="btn" data-a="${up?'reg':'login'}">${up?'Crear cuenta':'Entrar'}</button>
 <button class="ghost" data-a="am" data-i="${up?'in':'up'}">${up?'Ya tengo cuenta':'Crear cuenta nueva'}</button>
 ${up?'':'<div class="hint">Demo: coach@forja.com / coach123<br>Alumno: alumno@forja.com / alumno123<br>Código de coach para registro: FORJA-COACH</div>'}</div>`;
}
async function login(){
 const e=v('e').trim().toLowerCase(),h=await H(v('p')),u=db.users.find(x=>x.email===e&&x.pw===h);
 if(!u)return toast('Correo o contraseña incorrectos');me=u;tab=null;ss();render();hashCk();notifyDue();
}
async function reg(){
 const n=v('n').trim(),e=v('e').trim().toLowerCase(),p=v('p');
 if(!n||!e.includes('@')||p.length<6)return toast('Completa los datos. Contraseña de 6+ caracteres');
 if(db.users.some(x=>x.email===e))return toast('Ese correo ya está registrado');
 const co=v('c').trim()==='FORJA-COACH',u={id:uid(),name:n,email:e,pw:await H(p),role:co?'coach':'alumno',unit:'kg',days:db.settings.cycle||30,created:td()};
 db.users.push(u);save();me=u;tab=null;ss();render();hashCk();notifyDue();
}
