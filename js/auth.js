// auth.js: Acceso directo sin cuenta o inicio de sesión opcional con Google (Firebase)
function authView(){
 const brand=typeof getBrand==='function'?getBrand():{name:'FORJA GYM',logo:''};
 const logoSrc=brand.logo||'icons/forja-avatar.svg';
 if(window.FB&&FB.isBootstrapping){
  return `<div class="auth">
   <div class="auth-hero">
    <img class="auth-logo" src="${logoSrc}" alt="${esc(brand.name)}" referrerpolicy="no-referrer">
    <div><div class="auth-title">${esc(brand.name)}</div><div class="auth-sub">Sincronizando nube</div></div>
   </div>
   <article class="card-box">
    <div class="card-head"><h2 class="card-head-title">Conectando cuenta</h2><span class="card-tag">Firebase</span></div>
    <div class="card-body"><p class="mut" style="margin:0">Cargando tu perfil, rutinas y progreso desde la nube...</p></div>
   </article>
  </div>`;
 }
 return `<div class="auth">
  <div class="auth-hero">
   <img class="auth-logo" src="${logoSrc}" alt="${esc(brand.name)}" referrerpolicy="no-referrer">
   <div><div class="auth-title">${esc(brand.name)}</div><div class="auth-sub">Sistema de entrenamiento y gestión</div></div>
  </div>
  <article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Acceso directo</h2><span class="card-tag">Sin registro</span></div>
   <div class="card-body">
    <small>Elige cómo quieres entrar ahora. Tus datos se guardan al instante en este dispositivo.</small>
    <div class="auth-roles">
     <button type="button" class="auth-role primary" data-a="local" data-i="alumno">
      <b>Soy Alumno</b>
      <small>Rutina, series, progreso, clases y bienestar</small>
     </button>
     <button type="button" class="auth-role" data-a="local" data-i="coach">
      <b>Soy Coach</b>
      <small>Alumnos, pagos, plantillas, QR y métricas</small>
     </button>
    </div>
   </div>
  </article>
  <article class="card-box">
   <div class="card-head"><h2 class="card-head-title">Sincronización en la nube</h2><span class="card-tag neu">Opcional</span></div>
   <div class="card-body">
    <small>Inicia sesión con Google para respaldar tus datos en Firestore y acceder desde cualquier dispositivo.</small>
    <button type="button" class="btn" data-a="glogin">Conectar con Google</button>
   </div>
  </article>
 </div>`;
}
async function loginWithGoogle(){
 if(!window.FB)return toast('Cargando Firebase...');
 await FB.signInWithGoogle();
}
