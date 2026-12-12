# Forja Gym (PWA mobile-first)

App de gimnasio con roles Alumno y Coach. HTML + CSS + JavaScript sin dependencias ni build.
Hoy guarda los datos en localStorage; la capa de datos está aislada en `js/store.js` para cambiarla por Firebase al final.

## Cómo ejecutarla
```
cd forja-gym
python3 -m http.server 8080      # o: npx serve
```
Abre http://localhost:8080 en el navegador (modo móvil). El service worker requiere http(s), no `file://`.

Cuentas demo: `coach@forja.com / coach123`, `alumno@forja.com / alumno123`.
Código para registrarse como coach: `FORJA-COACH` (cámbialo antes de producción).

## Funciones destacadas
- Temporizador de descanso flotante por ejercicio (usa el descanso configurado).
- Aviso de sobrecarga progresiva tras 3 sesiones con la misma carga.
- Pagos con monto y método, historial por alumno e ingresos del mes.
- Recordatorio por WhatsApp para alumnos por vencer o vencidos (requiere teléfono en la configuración del alumno).
- Filtros por estado y orden por urgencia en el panel del coach; aviso de renovación en el inicio del alumno.

## Estructura
```
forja-gym/
├── index.html          Shell: carga CSS, scripts (en orden) y manifest
├── manifest.json       Datos de instalación PWA
├── sw.js               Service worker: caché offline del shell
├── css/styles.css      Tema oscuro, tokens de color y componentes
├── icons/              icon.svg, icon-192.png, icon-512.png
└── js/                 (se cargan en este orden)
    ├── utils.js        Fechas, escape HTML, conversión kg/lb, estado global
    ├── store.js        Capa de datos: save(), hash, datos semilla   <- Firebase va aquí
    ├── ui.js           toast, modal, procesado de imagen/video
    ├── auth.js         Login, registro, sesión, pantalla de acceso
    ├── membership.js   Estado de membresía, dashboard alumno, pagos del coach
    ├── routines.js     Editor de rutina por día, plantillas, formulario de ejercicio
    ├── tracking.js     Registro de series, récord personal, gráfica, progreso
    ├── news.js         Muro de noticias, me gusta, fijados
    ├── app.js          render() principal, acciones (act), eventos, arranque
    └── pwa.js          Registro del service worker
```

## Esquema de datos
```
users      {id, name, email, pw(hash), role: alumno|coach, last, days, unit}
routines   {uid: {d: [7 días × [{id, n, s, r, t}]], l: [7 etiquetas de grupo]}}
templates  {id, name, routine}
logs       {uid: {ejercicio_en_minúsculas: [{d: fecha, sets: [{w: kg, r: reps}]}]}}
posts      {id, by, ts, pin, text, img, vid, likes: [uid]}
```
Equivalente en Firestore: `users/{uid}`, `routines/{uid}`, `templates/{id}`,
`logs/{uid}/exercises/{key}/sessions/{id}`, `posts/{id}`. Los pesos siempre se guardan en kg.

## Pendiente (último paso): Firebase
1. Crear proyecto y activar Auth (correo/contraseña), Firestore y Storage.
2. Reescribir `store.js` y las funciones `login`/`reg` de `auth.js` con el SDK modular.
3. Mover la validación de roles a `firestore.rules` (alumno solo lee y escribe lo suyo; solo coach publica, cobra y edita plantillas).
4. Subir fotos y videos a Storage y guardar solo la URL en `posts`.
5. Quitar el código de coach del cliente y asignar el rol con custom claims.

## Módulos agregados en la v3
- `attendance.js`: check-in con código del día (visible para el coach en Más), racha semanal (3+ asistencias por semana), reto mensual, logros y ranking.
- `classes.js`: clases semanales con cupo, reservas, lista de espera con promoción automática y bloqueo si la membresía está vencida.
- `admin.js`: planes de membresía, biblioteca de técnica (consejo y video), reportes, exportación CSV y ficha del alumno con asignación de plantilla.
- `tracking.js`: medidas corporales, RPE y notas por sesión, 1RM estimado (Epley) y calculadora de discos.
Pendiente para el paso de Firebase: QR real del check-in y fotos de progreso (requieren Storage).

## Módulos agregados en la v4 (diseños aplicados)
- `membership.js`: pantalla Gestión de alumnos (búsqueda, filtros Todos/Activos/Vence/Vencido, tarjetas con plan, próximo cobro y asistencia, alta de alumno).
- `reports.js`: Reportes y estadísticas (periodo mes, trimestre, año; ingresos, renovación, activos, por cobrar, gráfica de 6 meses y distribución por plan). Calculado con los pagos reales.
- `settings.js`: Configuración de cuenta (perfil, sede, ciclo de renovación, ventana “Por vencer”, recordatorio, resumen diario y bloqueo tras vencimiento). Se abre desde el nombre del coach en la barra superior.
- Las alertas funcionan dentro de la app. El envío real de recordatorios y del corte diario requiere el backend del paso de Firebase.
- La clave de datos local cambió a `forja_db_v2`, así que arranca con datos de demostración nuevos.

## Módulos agregados en la v5 (operación del gimnasio)
- `qr.js`: generador de QR propio. El QR del coach abre la app con `#ck=código` y registra la asistencia, con cualquier cámara de teléfono.
- `ops.js`: solicitudes de pago con comprobante y confirmación del coach, cola de recordatorios por WhatsApp, avisos del navegador, congelar y reanudar membresía, fotos de progreso, avisos masivos y chat alumno-coach.
- Requiere backend (paso de Firebase): cobro con tarjeta en línea, notificaciones push con la app cerrada y validar el código de asistencia del lado del servidor.
