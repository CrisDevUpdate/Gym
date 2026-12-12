// pwa.js: registro del service worker (requiere http/https, no file://)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
