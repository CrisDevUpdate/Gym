// pwa.js: registro del service worker, botón de instalación PWA y avisos de conexión
var deferredInstallPrompt=null;
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});

if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredInstallPrompt=e;
  if(typeof render==='function')render();
 });
 window.addEventListener('appinstalled',()=>{
  deferredInstallPrompt=null;
  if(typeof toast==='function')toast('App instalada en tu dispositivo');
  if(typeof render==='function')render();
 });
 window.addEventListener('offline',()=>{
  if(typeof toast==='function')toast('Sin conexión · tus cambios locales siguen disponibles');
 });
 window.addEventListener('online',()=>{
  if(typeof toast==='function')toast('Conexión restablecida');
 });
}

function canInstallApp(){
 return Boolean(deferredInstallPrompt);
}
async function triggerInstallApp(){
 if(!deferredInstallPrompt)return;
 try{
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
 }catch(e){}
 deferredInstallPrompt=null;
 if(typeof render==='function')render();
}
