// sw.js: caché offline del shell de la app (cache-first, versionado)
const CACHE='forja-v5',SHELL=["./", "index.html", "manifest.json", "css/styles.css", "icons/icon.svg", "js/utils.js", "js/store.js", "js/ui.js", "js/auth.js", "js/membership.js", "js/routines.js", "js/tracking.js", "js/news.js","js/attendance.js","js/classes.js","js/admin.js","js/reports.js","js/settings.js","js/qr.js","js/ops.js", "js/app.js", "js/pwa.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>caches.match('index.html'))))});
