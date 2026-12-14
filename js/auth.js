// auth.js: Acceso directo sin cuenta o inicio de sesión opcional con Google (Firebase)
function authView(){
 if(window.FB&&FB.isBootstrapping){
  return `<div class="auth"><div class="logo" style="font-size:44px">FORJA GYM</div><small>Sincronizando con Firebase...</small><div class="card"><p class="mut" style="margin:0">Cargando tu cuenta en la nube...</p></div></div>`;
 }
 return `<div class="auth"><div class="logo" style="font-size:44px">FORJA GYM</div>
 <small>Entra directo sin cuenta o inicia sesión con Google para guardar en la nube.</small>
 <button class="btn" data-a="local" data-i="coach">Entrar como Coach</button>
 <button class="ghost" data-a="local" data-i="alumno">Entrar como Alumno</button>
 <button class="ghost" data-a="glogin">Conectar con Google (nube)</button>
 <div class="hint">En modo directo tus cambios se guardan en este navegador. Cuando quieras sincronizar con tu base de datos Firebase, usa "Conectar con Google".</div></div>`;
}
async function loginWithGoogle(){
 if(!window.FB)return toast('Cargando Firebase...');
 await FB.signInWithGoogle();
}
