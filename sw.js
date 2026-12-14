// sw.js: caché offline del shell de la app (network-first para reflejar actualizaciones y datos en vivo)
const CACHE = 'forja-v18';
const SHELL = [
  './',
  'index.html',
  'manifest.json',
  'css/styles.css',
  'icons/icon.svg',
  'icons/forja-avatar.svg',
  'vendor/qrcode.js',
  'js/utils.js',
  'js/brand.js',
  'js/ex-diagrams.js',
  'js/guides.js',
  'js/wellness.js',
  'js/pro.js',
  'js/elite.js',
  'js/store.js',
  'js/ui.js',
  'js/auth.js',
  'js/membership.js',
  'js/routines.js',
  'js/tracking.js',
  'js/news.js',
  'js/attendance.js',
  'js/classes.js',
  'js/admin.js',
  'js/app.js',
  'js/firebase.js',
  'js/pwa.js',
  'src/assets/images/chest_bench_press_1797127584399.jpg',
  'src/assets/images/back_barbell_row_1797127584313.jpg',
  'src/assets/images/legs_barbell_squat_1797127584517.jpg',
  'src/assets/images/shoulders_overhead_press_1797127585351.jpg',
  'src/assets/images/arms_bicep_curl_1797127585876.jpg',
  'src/assets/images/core_ab_crunch_1797127587129.jpg',
  'src/assets/images/ex_deadlift_1797128024466.jpg',
  'src/assets/images/ex_pullups_1797128026326.jpg',
  'src/assets/images/ex_lunges_1797128025455.jpg',
  'src/assets/images/ex_incline_press_1797128027068.jpg',
  'src/assets/images/ex_plank_1797128025859.jpg',
  'src/assets/images/ex_dips_1797128028884.jpg',
  'src/assets/images/ex_barbell_row_1797129628322.jpg',
  'src/assets/images/ex_military_press_1797129629723.jpg',
  'src/assets/images/ex_barbell_curl_1797129630078.jpg',
  'src/assets/images/ex_tricep_pushdown_1797129632283.jpg',
  'src/assets/images/ex_lat_pulldown_1797129632542.jpg',
  'src/assets/images/ex_leg_press_1797129633484.jpg',
  'src/assets/images/ex_hip_thrust_1797129985177.jpg',
  'src/assets/images/ex_lateral_raise_1797129984134.jpg',
  'src/assets/images/ex_cable_crossover_1797129991714.jpg',
  'src/assets/images/ex_leg_curl_1797129985320.jpg',
  'src/assets/images/ex_seated_cable_row_1797129987187.jpg',
  'src/assets/images/ex_dumbbell_fly_1797217245829.jpg',
  'src/assets/images/ex_face_pull_1797217247352.jpg',
  'src/assets/images/ex_leg_extension_1797217247086.jpg',
  'src/assets/images/ex_calf_raise_1797217248848.jpg',
  'src/assets/images/ex_cable_crunch_1797217248682.jpg',
  'src/assets/images/ex_kettlebell_swing_1797217250830.jpg',
  'src/assets/images/ex_decline_bench_1797217995050.jpg',
  'src/assets/images/ex_front_squat_1797217989676.jpg',
  'src/assets/images/ex_rear_delt_fly_1797217989746.jpg',
  'src/assets/images/ex_skullcrusher_clean_1797217991254.jpg',
  'src/assets/images/ex_leg_raises_1797217991679.jpg',
  'src/assets/images/ex_burpee_jump_1797217993337.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/firebase-applet-config.json' || url.pathname === '/firebase-config.json') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});
