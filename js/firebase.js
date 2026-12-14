// firebase.js: Firebase Auth (Google) + Cloud Firestore data layer for Forja Gym
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  increment,
  Timestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const BOOTSTRAP_ADMIN_EMAIL = 'cris.dev.update@gmail.com';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

const cfg = await fetch('/firebase-applet-config.json', { cache: 'no-store' }).then((r) => {
  if (!r.ok) throw new Error('No se pudo cargar firebase-applet-config.json');
  return r.json();
});

const app = initializeApp(cfg);
const auth = getAuth(app);
const fsDbId = cfg.firestoreDatabaseId || '(default)';
let fsDb;
try {
  fsDb = initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, fsDbId);
} catch {
  fsDb = getFirestore(app, fsDbId);
}
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  if (typeof window.toast === 'function') {
    const msg = String(errInfo.error || '');
    if (msg.includes('Quota exceeded')) {
      window.toast('Cuota diaria de Firestore alcanzada. Se reinicia mañana.');
    } else if (msg.includes('Missing or insufficient permissions')) {
      window.toast('Sin permisos para esta operación.');
    } else {
      window.toast('Error al sincronizar con Firebase.');
    }
  }
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(fsDb, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore no responde: verifica la conexión con ' + cfg.projectId + ' (' + fsDbId + ')');
      if (typeof window.toast === 'function') {
        window.toast('Sin conexión con Firestore en ' + cfg.projectId);
      }
    }
  }
}

// Helpers to sanitize payloads strictly per firebase-blueprint.json
const clampStr = (s, max) => String(s == null ? '' : s).trim().slice(0, max);
const clampInt = (n, min, max, fallback) => {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
};
const clampNum = (n, min, max, fallback) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
};
const cleanUrl = (u) => {
  const s = clampStr(u, 500);
  if (!s) return '';
  return /^https:\/\/.+/.test(s) ? s : '';
};
const slugify = (s) =>
  String(s || 'ex')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 60) || 'ex';

function routineToDoc(userId, r) {
  const days = {};
  for (let i = 0; i < 7; i++) {
    const list = Array.isArray(r?.d?.[i]) ? r.d[i] : [];
    days[String(i)] = list.slice(0, 25).map((x) => ({
      id: clampStr(x.id || window.uid(), 64),
      n: clampStr(x.n || 'Ejercicio', 100) || 'Ejercicio',
      s: clampInt(x.s, 1, 30, 3),
      r: clampInt(x.r, 1, 500, 10),
      t: clampInt(x.t, 0, 1800, 60),
    }));
  }
  const labels = Array.from({ length: 7 }, (_, i) => clampStr(r?.l?.[i] || '', 60));
  const payload = { days, labels, updatedAt: serverTimestamp() };
  if (userId) payload.userId = userId;
  return payload;
}

function docToRoutine(data) {
  if (!data || !data.days) return window.emptyR();
  const d = Array.from({ length: 7 }, (_, i) =>
    Array.isArray(data.days[String(i)]) ? data.days[String(i)] : []
  );
  const l = Array.from({ length: 7 }, (_, i) =>
    Array.isArray(data.labels) && typeof data.labels[i] === 'string' ? data.labels[i] : ''
  );
  return { d, l };
}

function tsToMs(t) {
  if (!t) return Date.now();
  if (typeof t.toMillis === 'function') return t.toMillis();
  return Number(t) || Date.now();
}

function userDocToApp(data) {
  return {
    id: data.uid,
    uid: data.uid,
    name: data.name,
    email: data.email,
    role: data.role,
    unit: data.unit || 'kg',
    days: data.days || 30,
    price: data.price || 0,
    method: data.method || 'Efectivo',
    plan: data.plan || '',
    phone: data.phone || '',
    last: data.lastPaymentDate || '',
    created: data.createdDate || window.td(),
    hist: [],
  };
}

async function checkIsAdmin(fbUser) {
  if (!fbUser || !fbUser.emailVerified) return false;
  if (fbUser.email === BOOTSTRAP_ADMIN_EMAIL) return true;
  const path = `admins/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(fsDb, 'admins', fbUser.uid));
    return snap.exists();
  } catch (error) {
    // Non-admins can still read their own /admins/{uid} doc per rules; ignore if missing
    if (String(error?.message || '').includes('permissions')) return false;
    handleFirestoreError(error, OperationType.GET, path);
  }
  return false;
}

async function ensureUserProfile(fbUser, isAdminUser) {
  const uid = fbUser.uid;
  const userPath = `users/${uid}`;
  let snap;
  try {
    snap = await getDoc(doc(fsDb, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!snap.exists()) {
    const displayName =
      clampStr(fbUser.displayName || (fbUser.email || '').split('@')[0] || 'Usuario', 80) ||
      'Usuario';
    const profile = {
      uid,
      name: displayName,
      email: clampStr(fbUser.email || '', 120),
      role: isAdminUser ? 'coach' : 'alumno',
      unit: 'kg',
      days: 30,
      price: 0,
      method: 'Efectivo',
      plan: '',
      phone: '',
      lastPaymentDate: '',
      createdDate: window.td(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(fsDb, 'users', uid), profile);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
    return userDocToApp(profile);
  }

  const data = snap.data();
  if (isAdminUser && data.role !== 'coach') {
    try {
      await updateDoc(doc(fsDb, 'users', uid), {
        role: 'coach',
        updatedAt: serverTimestamp(),
      });
      data.role = 'coach';
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }
  return userDocToApp(data);
}

function hydrateStudentCloudExtras(targetUid, messages, coachMeta, wellnessDoc) {
  if (Array.isArray(messages) && typeof window.getMsgStore === 'function' && typeof window.saveMsgStore === 'function') {
    const store = window.getMsgStore();
    store[targetUid] = messages.slice(-50);
    window.saveMsgStore(store);
  }
  if (coachMeta) {
    if (typeof window.getWellStore === 'function' && typeof window.getUserWell === 'function' && typeof window.saveWellStore === 'function') {
      const wStore = window.getWellStore();
      const uw = window.getUserWell(targetUid);
      uw.coachNote = coachMeta.nutNote || '';
      wStore[targetUid] = uw;
      window.saveWellStore(wStore);
    }
    if (typeof window.updateStudentClinic === 'function') {
      window.updateStudentClinic(targetUid, (cur) => {
        cur.injury = coachMeta.injury || '';
        cur.areas = Array.isArray(coachMeta.areas) ? coachMeta.areas.slice(0, 6) : [];
        cur.deloadActive = Boolean(coachMeta.deloadActive);
      });
    }
  }
  if (wellnessDoc) {
    if (typeof window.getWellStore === 'function' && typeof window.getUserWell === 'function' && typeof window.saveWellStore === 'function') {
      const wStore = window.getWellStore();
      const uw = window.getUserWell(targetUid);
      if (wellnessDoc.goals && typeof wellnessDoc.goals === 'object') {
        uw.goals = {
          kcal: Number(wellnessDoc.goals.kcal) || 2200,
          prot: Number(wellnessDoc.goals.prot) || 140,
          waterMl: Number(wellnessDoc.goals.waterMl) || 2500,
        };
      }
      if (wellnessDoc.todayDate) {
        uw.days = uw.days || {};
        uw.days[wellnessDoc.todayDate] = {
          waterMl: Number(wellnessDoc.todayWaterMl) || 0,
          meals: Array.isArray(wellnessDoc.todayMeals) ? wellnessDoc.todayMeals : [],
        };
      }
      wStore[targetUid] = uw;
      window.saveWellStore(wStore);
    }
    if (typeof window.updateUserPro === 'function') {
      window.updateUserPro(
        targetUid,
        (u) => {
          if (wellnessDoc.profileJson) {
            try { u.profile = JSON.parse(wellnessDoc.profileJson); } catch (e) {}
          }
          if (wellnessDoc.recoveryJson) {
            try {
              const rec = JSON.parse(wellnessDoc.recoveryJson);
              if (rec && typeof rec === 'object') u.recovery = Object.assign({}, u.recovery || {}, rec);
            } catch (e) {}
          }
          if (wellnessDoc.cardioJson) {
            try {
              const car = JSON.parse(wellnessDoc.cardioJson);
              if (Array.isArray(car)) u.cardio = car;
            } catch (e) {}
          }
        },
        true
      );
    }
  }
}

async function loadUserSubcollections(targetUid) {
  const [rutSnap, logsSnap, bodySnap, ckSnap, paySnap, msgSnap, metaSnap, wellSnap] = await Promise.all([
    getDoc(doc(fsDb, 'users', targetUid, 'routines', 'current')).catch((err) =>
      handleFirestoreError(err, OperationType.GET, `users/${targetUid}/routines/current`)
    ),
    getDocs(
      query(collection(fsDb, 'users', targetUid, 'workoutLogs'), where('userId', '==', targetUid), limit(120))
    ).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/workoutLogs`)
    ),
    getDocs(
      query(collection(fsDb, 'users', targetUid, 'bodyLogs'), where('userId', '==', targetUid), limit(60))
    ).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/bodyLogs`)
    ),
    getDocs(
      query(collection(fsDb, 'users', targetUid, 'checkins'), where('userId', '==', targetUid), limit(90))
    ).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/checkins`)
    ),
    getDocs(
      query(collection(fsDb, 'users', targetUid, 'payments'), where('userId', '==', targetUid), limit(50))
    ).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/payments`)
    ),
    getDocs(
      query(collection(fsDb, 'users', targetUid, 'messages'), where('userId', '==', targetUid), limit(50))
    ).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/messages`)
    ),
    getDoc(doc(fsDb, 'users', targetUid, 'coachMeta', 'current')).catch((err) =>
      handleFirestoreError(err, OperationType.GET, `users/${targetUid}/coachMeta/current`)
    ),
    getDoc(doc(fsDb, 'users', targetUid, 'wellness', 'current')).catch((err) =>
      handleFirestoreError(err, OperationType.GET, `users/${targetUid}/wellness/current`)
    ),
  ]);

  const routine = rutSnap && rutSnap.exists() ? docToRoutine(rutSnap.data()) : window.emptyR();

  const logsByExercise = {};
  if (logsSnap) {
    const entries = logsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    for (const e of entries) {
      const k = e.exerciseKey;
      logsByExercise[k] = logsByExercise[k] || [];
      logsByExercise[k].push({
        id: e.id,
        d: e.date,
        sets: e.sets || [],
        rpe: e.rpe || 0,
        note: e.note || '',
      });
    }
  }

  const bodyLogs = bodySnap
    ? bodySnap.docs
        .map((d) => ({ d: d.data().date, kg: d.data().kg, w: d.data().waist || 0 }))
        .sort((a, b) => a.d.localeCompare(b.d))
    : [];

  const checkins = ckSnap
    ? ckSnap.docs.map((d) => d.data().date).sort()
    : [];

  const payments = paySnap
    ? paySnap.docs
        .map((d) => ({
          id: d.id,
          d: d.data().date,
          amt: d.data().amount,
          m: d.data().method,
        }))
        .sort((a, b) => a.d.localeCompare(b.d))
    : [];

  const messages = msgSnap
    ? msgSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromRole: data.fromRole || 'alumno',
            by: data.authorName || 'Usuario',
            tag: data.tag || 'General',
            text: data.text || '',
            ts: tsToMs(data.createdAt),
            readByCoach: Boolean(data.readByCoach),
            readByAlumno: Boolean(data.readByAlumno),
          };
        })
        .sort((a, b) => a.ts - b.ts)
    : [];

  const coachMeta = metaSnap && metaSnap.exists() ? metaSnap.data() : null;
  const wellnessDoc = wellSnap && wellSnap.exists() ? wellSnap.data() : null;
  hydrateStudentCloudExtras(targetUid, messages, coachMeta, wellnessDoc);

  return { routine, logsByExercise, bodyLogs, checkins, payments, messages, coachMeta, wellnessDoc };
}

async function loadAllData(fbUser) {
  const isAdminUser = await checkIsAdmin(fbUser);
  const currentUser = await ensureUserProfile(fbUser, isAdminUser);
  const uid = currentUser.id;
  const monthKey = window.td().slice(0, 7);

  const [myData, tplSnap, planSnap, libSnap, clsSnap, postSnap, rankSnap, chalSnap, brandSnap, usersSnap] =
    await Promise.all([
      loadUserSubcollections(uid),
      getDocs(query(collection(fsDb, 'templates'), where('name', '>=', ''), limit(30))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'templates')
      ),
      getDocs(query(collection(fsDb, 'plans'), where('name', '>=', ''), limit(20))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'plans')
      ),
      getDocs(query(collection(fsDb, 'exercises'), where('name', '>=', ''), limit(100))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'exercises')
      ),
      getDocs(query(collection(fsDb, 'classes'), where('name', '>=', ''), limit(30))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'classes')
      ),
      getDocs(
        query(
          collection(fsDb, 'posts'),
          where('createdAt', '>', Timestamp.fromMillis(0)),
          orderBy('createdAt', 'desc'),
          limit(30)
        )
      ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'posts')),
      getDocs(
        query(
          collection(fsDb, 'monthlyRankings', monthKey, 'entries'),
          where('monthCount', '>=', 0),
          orderBy('monthCount', 'desc'),
          limit(10)
        )
      ).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, `monthlyRankings/${monthKey}/entries`)
      ),
      getDocs(
        query(
          collection(fsDb, 'challenges'),
          where('createdAt', '>', Timestamp.fromMillis(0)),
          orderBy('createdAt', 'desc'),
          limit(20)
        )
      ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'challenges')),
      getDoc(doc(fsDb, 'gym', 'brand')).catch((err) =>
        handleFirestoreError(err, OperationType.GET, 'gym/brand')
      ),
      isAdminUser
        ? getDocs(
            query(collection(fsDb, 'users'), where('role', 'in', ['alumno', 'coach']), limit(100))
          ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'users'))
        : Promise.resolve(null),
    ]);

  if (brandSnap && brandSnap.exists() && typeof window.saveBrand === 'function') {
    window.saveBrand(brandSnap.data(), true);
  }

  currentUser.hist = myData.payments;

  const users = usersSnap
    ? usersSnap.docs.map((d) => userDocToApp(d.data()))
    : [currentUser];

  if (isAdminUser) {
    // Hydrate monthly payments & recent inbox messages for students
    const students = users.filter((u) => u.role === 'alumno');
    const paidThisMonth = students.filter((u) => u.last && u.last.startsWith(monthKey));
    await Promise.all([
      ...paidThisMonth.map(async (u) => {
        try {
          const ps = await getDocs(
            query(collection(fsDb, 'users', u.id, 'payments'), where('userId', '==', u.id), limit(30))
          );
          u.hist = ps.docs
            .map((d) => ({
              id: d.id,
              d: d.data().date,
              amt: d.data().amount,
              m: d.data().method,
            }))
            .sort((a, b) => a.d.localeCompare(b.d));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, `users/${u.id}/payments`);
        }
      }),
      ...students.slice(0, 25).map(async (u) => {
        try {
          const ms = await getDocs(
            query(collection(fsDb, 'users', u.id, 'messages'), where('userId', '==', u.id), limit(25))
          );
          const msgs = ms.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                fromRole: data.fromRole || 'alumno',
                by: data.authorName || 'Usuario',
                tag: data.tag || 'General',
                text: data.text || '',
                ts: tsToMs(data.createdAt),
                readByCoach: Boolean(data.readByCoach),
                readByAlumno: Boolean(data.readByAlumno),
              };
            })
            .sort((a, b) => a.ts - b.ts);
          hydrateStudentCloudExtras(u.id, msgs, null);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, `users/${u.id}/messages`);
        }
      }),
    ]);
  }

  // Hydrate monthly challenges from Firestore into local challenge store
  if (chalSnap && typeof window.saveChallenges === 'function') {
    const challenges = await Promise.all(
      chalSnap.docs.map(async (d) => {
        const data = d.data();
        let joinedByMe = false;
        if ((data.membersCount || 0) > 0) {
          try {
            const pDoc = await getDoc(doc(fsDb, 'challenges', d.id, 'participants', uid));
            joinedByMe = pDoc.exists();
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, `challenges/${d.id}/participants/${uid}`);
          }
        }
        return {
          id: d.id,
          month: data.month || monthKey,
          title: data.title || 'Reto',
          desc: data.desc || '',
          type: data.type === 'volume' ? 'volume' : 'checkins',
          target: data.target || 12,
          membersCount: data.membersCount || 0,
          members: joinedByMe ? [uid] : [],
        };
      })
    );
    window.saveChallenges(challenges);
  }

  const templates = tplSnap.docs.map((d) => ({
    id: d.id,
    name: d.data().name,
    routine: docToRoutine(d.data()),
  }));

  const plans = planSnap.docs.map((d) => ({
    id: d.id,
    name: d.data().name,
    days: d.data().days,
    price: d.data().price,
  }));

  const lib = libSnap.docs.map((d) => ({
    id: d.id,
    name: d.data().name,
    tip: d.data().tip || '',
    vid: d.data().videoUrl || '',
  }));

  // Load upcoming bookings for each class
  const classes = await Promise.all(
    clsSnap.docs.map(async (d) => {
      const c = { id: d.id, ...d.data(), res: [], wait: [], bookingNames: {} };
      const nextDate = window.nextD(c);
      try {
        const bSnap = await getDocs(
          query(
            collection(fsDb, 'classes', d.id, 'bookings'),
            where('date', '==', nextDate),
            limit(100)
          )
        );
        const bookings = bSnap.docs
          .map((b) => ({ id: b.id, ...b.data() }))
          .sort((a, b) => tsToMs(a.createdAt) - tsToMs(b.createdAt));
        for (const b of bookings) {
          const key = b.userId + '|' + b.date;
          c.bookingNames[b.userId] = b.userName;
          if (b.status === 'reserved') c.res.push(key);
          else if (b.status === 'waitlist') c.wait.push(key);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `classes/${d.id}/bookings`);
      }
      return c;
    })
  );

  // Load posts and check whether current user liked each post with likesCount > 0
  const posts = await Promise.all(
    postSnap.docs.map(async (d) => {
      const data = d.data();
      let likedByMe = false;
      if ((data.likesCount || 0) > 0) {
        try {
          const lk = await getDoc(doc(fsDb, 'posts', d.id, 'likes', uid));
          likedByMe = lk.exists();
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `posts/${d.id}/likes/${uid}`);
        }
      }
      return {
        id: d.id,
        authorId: data.authorId,
        by: data.authorName,
        ts: tsToMs(data.createdAt),
        pin: Boolean(data.pin),
        text: data.text || '',
        img: data.imageUrl || '',
        vid: data.videoUrl || '',
        likesCount: data.likesCount || 0,
        likedByMe,
      };
    })
  );

  const rankings = rankSnap.docs.map((d) => ({
    userId: d.data().userId,
    displayName: d.data().displayName,
    monthCount: d.data().monthCount || 0,
    streakWeeks: d.data().streakWeeks || 0,
  }));

  window.db = {
    users,
    routines: { [uid]: myData.routine },
    templates,
    logs: { [uid]: myData.logsByExercise },
    plans,
    classes,
    lib,
    checkins: { [uid]: myData.checkins },
    body: { [uid]: myData.bodyLogs },
    posts,
    rankings,
  };
  window.me = users.find((u) => u.id === uid) || currentUser;
  if (typeof window.restoreWkSess === 'function') window.restoreWkSess();
}

const FB = {
  authReady: false,
  isBootstrapping: false,
  fbUser: null,
  config: cfg,

  async signInWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (
        error?.code === 'auth/popup-closed-by-user' ||
        error?.code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      console.error('Google Sign-In Error:', error);
      if (typeof window.toast === 'function') {
        if (error?.code === 'auth/popup-blocked') {
          window.toast('Tu navegador bloqueó la ventana emergente de Google. Permite pop-ups e intenta de nuevo.');
        } else if (error?.code === 'auth/unauthorized-domain') {
          window.toast('Este dominio no está autorizado para iniciar sesión con Google.');
        } else if (error?.code === 'auth/configuration-not-found') {
          window.toast('Autenticación con Google no está habilitada en la configuración de Firebase.');
        } else {
          window.toast('No se pudo iniciar sesión con Google.');
        }
      }
    }
  },

  async signOutUser() {
    await signOut(auth);
  },

  async refresh() {
    if (!auth.currentUser) return;
    await loadAllData(auth.currentUser);
    if (typeof window.render === 'function') window.render();
  },

  async loadStudentDetails(studentId) {
    const data = await loadUserSubcollections(studentId);
    window.db.routines[studentId] = data.routine;
    window.db.logs[studentId] = data.logsByExercise;
    window.db.body[studentId] = data.bodyLogs;
    window.db.checkins[studentId] = data.checkins;
    const u = window.db.users.find((x) => x.id === studentId);
    if (u) u.hist = data.payments;
  },

  async loadAllPaymentsForCsv() {
    const students = window.db.users.filter((u) => u.role === 'alumno');
    await Promise.all(
      students.map(async (u) => {
        try {
          const ps = await getDocs(
            query(collection(fsDb, 'users', u.id, 'payments'), where('userId', '==', u.id), limit(100))
          );
          u.hist = ps.docs
            .map((d) => ({
              id: d.id,
              d: d.data().date,
              amt: d.data().amount,
              m: d.data().method,
            }))
            .sort((a, b) => a.d.localeCompare(b.d));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, `users/${u.id}/payments`);
        }
      })
    );
  },

  async updateMyUnit(unit) {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(fsDb, 'users', uid), {
        unit: unit === 'lb' ? 'lb' : 'kg',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async updateMyProfile(name, phone) {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(fsDb, 'users', uid), {
        name: clampStr(name, 80) || 'Miembro',
        phone: clampStr(phone, 30),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async saveRoutine(targetUid, routine) {
    const path = `users/${targetUid}/routines/current`;
    const ref = doc(fsDb, 'users', targetUid, 'routines', 'current');
    const payload = routineToDoc(targetUid, routine);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          days: payload.days,
          labels: payload.labels,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, payload);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async saveWorkoutLog(targetUid, exerciseName, sets, rpe, note) {
    const dateStr = window.td();
    const cleanName = clampStr(exerciseName, 100) || 'Ejercicio';
    const exerciseKey = cleanName.toLowerCase();
    const docId = `${slugify(exerciseKey)}_${dateStr}`;
    const path = `users/${targetUid}/workoutLogs/${docId}`;
    const ref = doc(fsDb, 'users', targetUid, 'workoutLogs', docId);

    const cleanSets = sets.slice(0, 20).map((s) => ({
      w: clampNum(s.w, 0, 2000, 0),
      r: clampInt(s.r, 1, 500, 1),
    }));
    const maxWeight = Math.max(...cleanSets.map((s) => s.w));

    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          exerciseName: cleanName,
          sets: cleanSets,
          maxWeight,
          rpe: clampInt(rpe, 0, 10, 0),
          note: clampStr(note, 300),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          userId: targetUid,
          exerciseKey,
          exerciseName: cleanName,
          date: dateStr,
          sets: cleanSets,
          maxWeight,
          rpe: clampInt(rpe, 0, 10, 0),
          note: clampStr(note, 300),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async saveBodyLog(targetUid, kg, waist) {
    const dateStr = window.td();
    const path = `users/${targetUid}/bodyLogs/${dateStr}`;
    const ref = doc(fsDb, 'users', targetUid, 'bodyLogs', dateStr);
    const cleanKg = clampNum(kg, 1, 500, 70);
    const cleanWaist = clampNum(waist, 0, 300, 0);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          kg: cleanKg,
          waist: cleanWaist,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          userId: targetUid,
          date: dateStr,
          kg: cleanKg,
          waist: cleanWaist,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async recordCheckin(targetUid, displayName, dateStr, monthCount, streakWeeks) {
    const monthKey = dateStr.slice(0, 7);
    const ckPath = `users/${targetUid}/checkins/${dateStr}`;
    const rankRef = doc(fsDb, 'monthlyRankings', monthKey, 'entries', targetUid);
    const ckRef = doc(fsDb, 'users', targetUid, 'checkins', dateStr);

    try {
      const [ckSnap, rankSnap] = await Promise.all([getDoc(ckRef), getDoc(rankRef)]);
      if (ckSnap.exists()) return;
      const batch = writeBatch(fsDb);
      batch.set(ckRef, {
        userId: targetUid,
        date: dateStr,
        createdAt: serverTimestamp(),
      });
      const rankData = {
        userId: targetUid,
        monthKey,
        displayName: clampStr(displayName, 80) || 'Alumno',
        monthCount: clampInt(monthCount, 0, 31, 1),
        streakWeeks: clampInt(streakWeeks, 0, 500, 0),
        updatedAt: serverTimestamp(),
      };
      if (rankSnap.exists()) {
        batch.update(rankRef, {
          displayName: rankData.displayName,
          monthCount: rankData.monthCount,
          streakWeeks: rankData.streakWeeks,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(rankRef, rankData);
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, ckPath);
    }
  },

  async createStudent(student) {
    const path = `users/${student.id}`;
    const method = ['Efectivo', 'Transferencia', 'Tarjeta'].includes(student.method)
      ? student.method
      : 'Efectivo';
    try {
      await setDoc(doc(fsDb, 'users', student.id), {
        uid: student.id,
        name: clampStr(student.name, 80) || 'Alumno',
        email: clampStr(student.email, 120),
        role: 'alumno',
        unit: 'kg',
        days: clampInt(student.days, 1, 3650, 30),
        price: clampNum(student.price, 0, 1000000, 0),
        method,
        plan: clampStr(student.plan, 64),
        phone: clampStr(student.phone, 30),
        lastPaymentDate: '',
        createdDate: student.created || window.td(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async registerPayment(student, customPay) {
    const dateStr = (customPay && customPay.d) || window.td();
    const payId = (customPay && customPay.id) || `pay_${Date.now().toString(36)}_${window.uid()}`;
    const payPath = `users/${student.id}/payments/${payId}`;
    const amount = clampNum(customPay ? customPay.amt : student.price, 0, 1000000, 0);
    const rawMethod = customPay ? customPay.m : student.method;
    const method = ['Efectivo', 'Transferencia', 'Tarjeta'].includes(rawMethod)
      ? rawMethod
      : 'Efectivo';
    const nextLast = student.last || dateStr;
    try {
      const batch = writeBatch(fsDb);
      batch.set(doc(fsDb, 'users', student.id, 'payments', payId), {
        userId: student.id,
        date: dateStr,
        amount,
        method,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(fsDb, 'users', student.id), {
        lastPaymentDate: nextLast,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, payPath);
    }
  },

  async deletePayment(studentId, paymentId, nextLastDate) {
    const payPath = `users/${studentId}/payments/${paymentId}`;
    try {
      const batch = writeBatch(fsDb);
      batch.delete(doc(fsDb, 'users', studentId, 'payments', paymentId));
      batch.update(doc(fsDb, 'users', studentId), {
        lastPaymentDate: nextLastDate || '',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, payPath);
    }
  },

  async updateStudentConfig(studentId, cfgData) {
    const path = `users/${studentId}`;
    const method = ['Efectivo', 'Transferencia', 'Tarjeta'].includes(cfgData.method)
      ? cfgData.method
      : 'Efectivo';
    try {
      await updateDoc(doc(fsDb, 'users', studentId), {
        days: clampInt(cfgData.days, 1, 3650, 30),
        price: clampNum(cfgData.price, 0, 1000000, 0),
        method,
        plan: clampStr(cfgData.plan, 64),
        phone: clampStr(cfgData.phone, 30),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async toggleCoachRole(student) {
    const nextRole = student.role === 'coach' ? 'alumno' : 'coach';
    const path = `admins/${student.id}`;
    try {
      const batch = writeBatch(fsDb);
      if (nextRole === 'coach') {
        batch.set(doc(fsDb, 'admins', student.id), {
          uid: student.id,
          email: clampStr(student.email, 120),
          createdAt: serverTimestamp(),
        });
      } else {
        batch.delete(doc(fsDb, 'admins', student.id));
      }
      batch.update(doc(fsDb, 'users', student.id), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async createTemplate(tpl) {
    const path = `templates/${tpl.id}`;
    const rDoc = routineToDoc(null, tpl.routine);
    try {
      await setDoc(doc(fsDb, 'templates', tpl.id), {
        name: clampStr(tpl.name, 100) || 'Plantilla',
        days: rDoc.days,
        labels: rDoc.labels,
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateTemplate(tpl) {
    const path = `templates/${tpl.id}`;
    const rDoc = routineToDoc(null, tpl.routine);
    try {
      await updateDoc(doc(fsDb, 'templates', tpl.id), {
        name: clampStr(tpl.name, 100) || 'Plantilla',
        days: rDoc.days,
        labels: rDoc.labels,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteTemplate(templateId) {
    const path = `templates/${templateId}`;
    try {
      await deleteDoc(doc(fsDb, 'templates', templateId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createPlan(plan) {
    const path = `plans/${plan.id}`;
    try {
      await setDoc(doc(fsDb, 'plans', plan.id), {
        name: clampStr(plan.name, 80) || 'Plan',
        days: clampInt(plan.days, 1, 3650, 30),
        price: clampNum(plan.price, 0, 1000000, 0),
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async deletePlan(planId) {
    const path = `plans/${planId}`;
    try {
      await deleteDoc(doc(fsDb, 'plans', planId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createExerciseGuide(guide) {
    const path = `exercises/${guide.id}`;
    try {
      await setDoc(doc(fsDb, 'exercises', guide.id), {
        name: clampStr(guide.name, 100) || 'Ejercicio',
        tip: clampStr(guide.tip, 1000),
        videoUrl: cleanUrl(guide.vid),
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async deleteExerciseGuide(guideId) {
    const path = `exercises/${guideId}`;
    try {
      await deleteDoc(doc(fsDb, 'exercises', guideId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createClass(cls) {
    const path = `classes/${cls.id}`;
    try {
      await setDoc(doc(fsDb, 'classes', cls.id), {
        name: clampStr(cls.name, 100) || 'Clase',
        dow: clampInt(cls.dow, 0, 6, 0),
        time: /^\d{2}:\d{2}$/.test(cls.time) ? cls.time : '18:00',
        cap: clampInt(cls.cap, 1, 200, 12),
        coach: clampStr(cls.coach, 60),
        note: clampStr(cls.note, 140),
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateClass(cls) {
    const path = `classes/${cls.id}`;
    try {
      await updateDoc(doc(fsDb, 'classes', cls.id), {
        name: clampStr(cls.name, 100) || 'Clase',
        dow: clampInt(cls.dow, 0, 6, 0),
        time: /^\d{2}:\d{2}$/.test(cls.time) ? cls.time : '18:00',
        cap: clampInt(cls.cap, 1, 200, 12),
        coach: clampStr(cls.coach, 60),
        note: clampStr(cls.note, 140),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteClass(classId) {
    const path = `classes/${classId}`;
    try {
      await deleteDoc(doc(fsDb, 'classes', classId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createBooking(classId, dateStr, user, status) {
    const bookingId = `${user.id}_${dateStr}`;
    const path = `classes/${classId}/bookings/${bookingId}`;
    try {
      await setDoc(doc(fsDb, 'classes', classId, 'bookings', bookingId), {
        classId,
        userId: user.id,
        userName: clampStr(user.name, 80) || 'Alumno',
        date: dateStr,
        status: status === 'waitlist' ? 'waitlist' : 'reserved',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async cancelBooking(classId, dateStr, userId, promoteUserId) {
    const bookingId = `${userId}_${dateStr}`;
    const path = `classes/${classId}/bookings/${bookingId}`;
    try {
      const batch = writeBatch(fsDb);
      batch.delete(doc(fsDb, 'classes', classId, 'bookings', bookingId));
      if (promoteUserId) {
        const promoteId = `${promoteUserId}_${dateStr}`;
        batch.update(doc(fsDb, 'classes', classId, 'bookings', promoteId), {
          status: 'reserved',
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createPost(post) {
    const path = `posts/${post.id}`;
    try {
      await setDoc(doc(fsDb, 'posts', post.id), {
        authorId: auth.currentUser.uid,
        authorName: clampStr(post.by, 80) || 'Coach',
        pin: Boolean(post.pin),
        text: clampStr(post.text, 2000),
        imageUrl: cleanUrl(post.img),
        videoUrl: cleanUrl(post.vid),
        likesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async togglePinPost(postId, nextPin) {
    const path = `posts/${postId}`;
    try {
      await updateDoc(doc(fsDb, 'posts', postId), {
        pin: Boolean(nextPin),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deletePost(postId) {
    const path = `posts/${postId}`;
    try {
      await deleteDoc(doc(fsDb, 'posts', postId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async toggleLikePost(postId, currentlyLiked) {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const path = `posts/${postId}/likes/${uid}`;
    const likeRef = doc(fsDb, 'posts', postId, 'likes', uid);
    const postRef = doc(fsDb, 'posts', postId);
    try {
      const batch = writeBatch(fsDb);
      if (currentlyLiked) {
        batch.delete(likeRef);
        batch.update(postRef, {
          likesCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(likeRef, {
          postId,
          userId: uid,
          createdAt: serverTimestamp(),
        });
        batch.update(postRef, {
          likesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async sendFeedbackMessage(studentId, msg) {
    const uid = auth.currentUser?.uid;
    if (!uid || !studentId || !msg) return;
    const msgId = msg.id || `m_${Date.now().toString(36)}`;
    const path = `users/${studentId}/messages/${msgId}`;
    const role = msg.fromRole === 'coach' ? 'coach' : 'alumno';
    try {
      await setDoc(doc(fsDb, 'users', studentId, 'messages', msgId), {
        userId: studentId,
        fromRole: role,
        authorId: uid,
        authorName: clampStr(msg.by, 80) || 'Usuario',
        tag: clampStr(msg.tag, 40) || 'General',
        text: clampStr(msg.text, 500) || '.',
        readByCoach: role === 'coach',
        readByAlumno: role === 'alumno',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async markMessagesReadCloud(studentId, messageIds, readerRole) {
    if (!studentId || !Array.isArray(messageIds) || !messageIds.length) return;
    const field = readerRole === 'coach' ? 'readByCoach' : 'readByAlumno';
    const batch = writeBatch(fsDb);
    messageIds.slice(0, 25).forEach((mid) => {
      batch.update(doc(fsDb, 'users', studentId, 'messages', mid), {
        [field]: true,
        updatedAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${studentId}/messages`);
    }
  },

  async saveCoachMeta(studentId) {
    if (!studentId) return;
    const path = `users/${studentId}/coachMeta/current`;
    const ref = doc(fsDb, 'users', studentId, 'coachMeta', 'current');
    const well = typeof window.getUserWell === 'function' ? window.getUserWell(studentId) : { coachNote: '' };
    const clinic = typeof window.getStudentClinic === 'function' ? window.getStudentClinic(studentId) : { injury: '', areas: [], deloadActive: false };
    const allowedAreas = ['pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'abdomen'];
    const cleanAreas = (Array.isArray(clinic.areas) ? clinic.areas : [])
      .filter((a) => allowedAreas.includes(a))
      .slice(0, 6);
    const payload = {
      nutNote: clampStr(well.coachNote, 400),
      injury: clampStr(clinic.injury, 300),
      areas: cleanAreas,
      deloadActive: Boolean(clinic.deloadActive),
      updatedAt: serverTimestamp(),
    };
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { userId: studentId, ...payload });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async createChallenge(ch) {
    const uid = auth.currentUser?.uid;
    if (!uid || !ch) return;
    const path = `challenges/${ch.id}`;
    try {
      await setDoc(doc(fsDb, 'challenges', ch.id), {
        month: clampStr(ch.month, 7) || window.td().slice(0, 7),
        title: clampStr(ch.title, 70) || 'Reto mensual',
        desc: clampStr(ch.desc, 140) || 'Cumple la meta antes de terminar el mes.',
        type: ch.type === 'volume' ? 'volume' : 'checkins',
        target: clampInt(ch.target, 1, 500000, 12),
        membersCount: 0,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async deleteChallenge(chId) {
    if (!chId) return;
    const path = `challenges/${chId}`;
    try {
      await deleteDoc(doc(fsDb, 'challenges', chId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async toggleJoinChallengeCloud(chId, wasJoined) {
    const uid = auth.currentUser?.uid;
    if (!uid || !chId) return;
    const path = `challenges/${chId}/participants/${uid}`;
    const partRef = doc(fsDb, 'challenges', chId, 'participants', uid);
    const chRef = doc(fsDb, 'challenges', chId);
    try {
      const batch = writeBatch(fsDb);
      if (wasJoined) {
        batch.delete(partRef);
        batch.update(chRef, {
          membersCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(partRef, {
          challengeId: chId,
          userId: uid,
          createdAt: serverTimestamp(),
        });
        batch.update(chRef, {
          membersCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async saveGymBrand(brand) {
    const uid = auth.currentUser?.uid;
    if (!uid || !brand) return;
    const path = 'gym/brand';
    const ref = doc(fsDb, 'gym', 'brand');
    const cleanAccent = /^#[0-9a-fA-F]{6}$/.test(brand.accent || '') ? brand.accent : '#ff5a1f';
    const rawLogo = typeof brand.logo === 'string' && brand.logo.startsWith('data:image/') ? brand.logo : '';
    const payload = {
      name: clampStr(brand.name, 40) || 'FORJA GYM',
      accent: cleanAccent,
      hours: clampStr(brand.hours, 120),
      whatsapp: clampStr(brand.whatsapp, 25),
      logo: rawLogo.length <= 40000 ? rawLogo : '',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, payload);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async saveUserWellness(targetUid) {
    const uid = targetUid || auth.currentUser?.uid;
    if (!uid) return;
    const path = `users/${uid}/wellness/current`;
    const ref = doc(fsDb, 'users', uid, 'wellness', 'current');
    const todayStr = typeof window.td === 'function' ? window.td() : '';
    const tw = typeof window.getTodayWell === 'function'
      ? window.getTodayWell(uid)
      : { goals: { kcal: 2200, prot: 140, waterMl: 2500 }, waterMl: 0, meals: [] };
    const up = typeof window.getUserPro === 'function'
      ? window.getUserPro(uid)
      : { profile: null, recovery: {}, cardio: [] };
    const cleanMeals = (Array.isArray(tw.meals) ? tw.meals : []).slice(-20).map((m, idx) => ({
      id: clampStr(m.id || `ml_${idx}`, 64) || `ml_${idx}`,
      n: clampStr(m.n, 80) || 'Comida',
      kcal: Math.max(0, Math.min(5000, Number(m.kcal) || 0)),
      prot: Math.max(0, Math.min(300, Number(m.prot) || 0)),
    }));
    const recKeys = Object.keys(up.recovery || {}).sort().slice(-14);
    const trimmedRec = {};
    recKeys.forEach((k) => { trimmedRec[k] = up.recovery[k]; });
    const profileJson = up.profile ? JSON.stringify(up.profile).slice(0, 1500) : '';
    const recoveryJson = recKeys.length ? JSON.stringify(trimmedRec).slice(0, 3000) : '';
    const cardioList = (Array.isArray(up.cardio) ? up.cardio : []).slice(0, 20);
    const cardioJson = cardioList.length ? JSON.stringify(cardioList).slice(0, 4000) : '';
    const payload = {
      goals: {
        kcal: clampInt(tw.goals?.kcal, 800, 8000, 2200),
        prot: clampInt(tw.goals?.prot, 30, 400, 140),
        waterMl: clampInt(tw.goals?.waterMl, 500, 8000, 2500),
      },
      todayDate: todayStr,
      todayWaterMl: clampInt(tw.waterMl, 0, 10000, 0),
      todayMeals: cleanMeals,
      profileJson,
      recoveryJson,
      cardioJson,
      updatedAt: serverTimestamp(),
    };
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { userId: uid, ...payload });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async seedSampleGymData() {
    // Explicit user-triggered seed (<= 10 docs total)
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const batch = writeBatch(fsDb);

    // 3 plans
    const plans = [
      { id: 'plan_mensual', name: 'Mensual', days: 30, price: 350 },
      { id: 'plan_trimestral', name: 'Trimestral', days: 90, price: 900 },
      { id: 'plan_suelta', name: 'Clase suelta', days: 1, price: 60 },
    ];
    for (const p of plans) {
      batch.set(doc(fsDb, 'plans', p.id), {
        name: p.name,
        days: p.days,
        price: p.price,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }

    // 1 base routine template
    const t = window.emptyR();
    t.l[0] = 'Torso';
    t.l[2] = 'Pierna';
    t.l[4] = 'Full body';
    t.d[0] = [
      { id: 'ex1', n: 'Press de banca', s: 4, r: 8, t: 90 },
      { id: 'ex2', n: 'Dominadas', s: 4, r: 8, t: 90 },
    ];
    t.d[2] = [
      { id: 'ex3', n: 'Sentadilla', s: 4, r: 8, t: 120 },
      { id: 'ex4', n: 'Peso muerto rumano', s: 3, r: 10, t: 90 },
    ];
    t.d[4] = [
      { id: 'ex5', n: 'Press militar', s: 3, r: 10, t: 75 },
      { id: 'ex6', n: 'Remo con mancuerna', s: 3, r: 12, t: 60 },
    ];
    const tDoc = routineToDoc(null, t);
    batch.set(doc(fsDb, 'templates', 'tpl_fuerza_3d'), {
      name: 'Base fuerza 3 días',
      days: tDoc.days,
      labels: tDoc.labels,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 3 classes
    const classes = [
      { id: 'cls_funcional', name: 'Funcional', dow: 0, time: '18:00', cap: 12 },
      { id: 'cls_pierna', name: 'Pierna y glúteo', dow: 2, time: '19:00', cap: 10 },
      { id: 'cls_cross', name: 'Cross', dow: 4, time: '07:00', cap: 8 },
    ];
    for (const c of classes) {
      batch.set(doc(fsDb, 'classes', c.id), {
        name: c.name,
        dow: c.dow,
        time: c.time,
        cap: c.cap,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }

    // 1 welcome post (total = 8 docs)
    batch.set(doc(fsDb, 'posts', 'post_bienvenida'), {
      authorId: uid,
      authorName: clampStr(window.me?.name || 'Coach', 80),
      pin: true,
      text: 'Bienvenidos a Forja Gym. Horario de lunes a viernes de 6:00 a 22:00. Sábados de 8:00 a 14:00.',
      imageUrl: '',
      videoUrl: '',
      likesCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
    }
  },
};

window.FB = FB;

onAuthStateChanged(auth, async (fbUser) => {
  FB.fbUser = fbUser;
  FB.authReady = true;
  if (!fbUser) {
    if (!window.me && typeof window.bootLocalSession === 'function') {
      window.bootLocalSession();
    } else if (typeof window.render === 'function') {
      window.render();
    }
    return;
  }
  FB.isBootstrapping = true;
  if (typeof window.render === 'function') window.render();
  try {
    await testConnection();
    await loadAllData(fbUser);
  } catch (err) {
    console.error('Error cargando datos de Firebase:', err);
  } finally {
    FB.isBootstrapping = false;
    if (typeof window.render === 'function') window.render();
  }
});
