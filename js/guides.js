// guides.js: Biblioteca visual de ejercicios con correspondencia 1-a-1 exacta (18 ilustraciones .jpg + 17 diagramas vectoriales exactos + silueta anatómica para personalizados)
const IMG_BENCH_BAR='/src/assets/images/chest_bench_press_1797127584399.jpg';
const IMG_INCLINE_DB='/src/assets/images/ex_incline_press_1797128027068.jpg';
const IMG_DIPS='/src/assets/images/ex_dips_1797128028884.jpg';
const IMG_ROW_BAR='/src/assets/images/ex_barbell_row_1797129628322.jpg';
const IMG_ROW_DB='/src/assets/images/back_barbell_row_1797127584313.jpg';
const IMG_PULLUPS='/src/assets/images/ex_pullups_1797128026326.jpg';
const IMG_LAT_PULLDOWN='/src/assets/images/ex_lat_pulldown_1797129632542.jpg';
const IMG_SQUAT_BAR='/src/assets/images/legs_barbell_squat_1797127584517.jpg';
const IMG_LEG_PRESS='/src/assets/images/ex_leg_press_1797129633484.jpg';
const IMG_DEADLIFT='/src/assets/images/ex_deadlift_1797128024466.jpg';
const IMG_LUNGES='/src/assets/images/ex_lunges_1797128025455.jpg';
const IMG_MILITARY_BAR='/src/assets/images/ex_military_press_1797129629723.jpg';
const IMG_SHOULDER_DB='/src/assets/images/shoulders_overhead_press_1797127585351.jpg';
const IMG_CURL_BAR='/src/assets/images/ex_barbell_curl_1797129630078.jpg';
const IMG_CURL_DB='/src/assets/images/arms_bicep_curl_1797127585876.jpg';
const IMG_TRICEP_CABLE='/src/assets/images/ex_tricep_pushdown_1797129632283.jpg';
const IMG_PLANK='/src/assets/images/ex_plank_1797128025859.jpg';
const IMG_CRUNCH_FLOOR='/src/assets/images/core_ab_crunch_1797127587129.jpg';
const IMG_HIP_THRUST='/src/assets/images/ex_hip_thrust_1797129985177.jpg';
const IMG_LATERAL_RAISE='/src/assets/images/ex_lateral_raise_1797129984134.jpg';
const IMG_CABLE_CROSS='/src/assets/images/ex_cable_crossover_1797129991714.jpg';
const IMG_LEG_CURL='/src/assets/images/ex_leg_curl_1797129985320.jpg';
const IMG_SEATED_ROW='/src/assets/images/ex_seated_cable_row_1797129987187.jpg';
const IMG_DB_FLY='/src/assets/images/ex_dumbbell_fly_1797217245829.jpg';
const IMG_FACE_PULL='/src/assets/images/ex_face_pull_1797217247352.jpg';
const IMG_LEG_EXT='/src/assets/images/ex_leg_extension_1797217247086.jpg';
const IMG_CALF_RAISE='/src/assets/images/ex_calf_raise_1797217248848.jpg';
const IMG_CABLE_CRUNCH='/src/assets/images/ex_cable_crunch_1797217248682.jpg';
const IMG_KB_SWING='/src/assets/images/ex_kettlebell_swing_1797217250830.jpg';
const IMG_DECLINE_BAR='/src/assets/images/ex_decline_bench_1797217995050.jpg';
const IMG_FRONT_SQUAT='/src/assets/images/ex_front_squat_1797217989676.jpg';
const IMG_REAR_DELT='/src/assets/images/ex_rear_delt_fly_1797217989746.jpg';
const IMG_SKULLCRUSHER='/src/assets/images/ex_skullcrusher_clean_1797217991254.jpg';
const IMG_LEG_RAISES='/src/assets/images/ex_leg_raises_1797217991679.jpg';
const IMG_BURPEES='/src/assets/images/ex_burpee_jump_1797217993337.jpg';

const FOCUS_AREAS=[
 {id:'pecho',label:'Pecho',sub:'Pectorales y empuje',img:IMG_BENCH_BAR},
 {id:'espalda',label:'Espalda',sub:'Dorsales y tracción',img:IMG_ROW_BAR},
 {id:'piernas',label:'Piernas',sub:'Cuádriceps, femoral y glúteos',img:IMG_SQUAT_BAR},
 {id:'hombros',label:'Hombros',sub:'Deltoides y estabilidad',img:IMG_MILITARY_BAR},
 {id:'brazos',label:'Brazos',sub:'Bíceps y tríceps',img:IMG_CURL_BAR},
 {id:'abdomen',label:'Abdomen',sub:'Core y resistencia',img:IMG_CRUNCH_FLOOR}
];
const AREA_MAP=Object.fromEntries(FOCUS_AREAS.map(a=>[a.id,a]));

const AREA_DEFAULTS={
 pecho:{
  muscles:'Pectoral mayor, deltoides anterior y tríceps',
  breath:'Inhala al bajar controlado y exhala al empujar.',
  steps:[
   'Retrae y baja los omóplatos apoyando firme la espalda.',
   'Desciende el peso de forma controlada manteniendo codos a 45°.',
   'Empuja con fuerza hasta casi extender sin perder la tensión en el pecho.'
  ],
  avoid:['Abrir los codos a 90° sobrecargando los hombros.','Rebotar el peso abajo o despegar los glúteos del banco.']
 },
 espalda:{
  muscles:'Dorsal ancho, romboides, trapecio y bíceps',
  breath:'Exhala al jalar hacia tu cuerpo e inhala al extender.',
  steps:[
   'Mantén el pecho erguido y la columna neutra sin encorvar la zona lumbar.',
   'Inicia el tirón llevando los codos hacia atrás y juntando los omóplatos.',
   'Controla el retorno extendiendo los brazos por completo sin soltar la postura.'
  ],
  avoid:['Encorvar la espalda baja o dar tirones con impulso.','Subir los hombros hacia las orejas en lugar de retraer escápulas.']
 },
 piernas:{
  muscles:'Cuádriceps, glúteos, isquiotibiales y core',
  breath:'Inhala y aprieta el abdomen al bajar; exhala fuerte al subir.',
  steps:[
   'Apoya toda la planta del pie con las rodillas alineadas a las puntas.',
   'Desciende controlando la cadera sin redondear la espalda baja.',
   'Empuja el suelo con los talones y contrae glúteos al extender arriba.'
  ],
  avoid:['Dejar que las rodillas se metan hacia adentro al subir.','Levantar los talones o redondear la zona lumbar.']
 },
 hombros:{
  muscles:'Deltoides anterior, lateral y posterior',
  breath:'Exhala al elevar el peso e inhala al bajar lento.',
  steps:[
   'Activa el abdomen y evita arquear en exceso la zona lumbar.',
   'Eleva el peso siguiendo una línea limpia sin encoger los hombros.',
   'Desciende lentamente resistiendo la gravedad para proteger la articulación.'
  ],
  avoid:['Balancear el torso hacia atrás para impulsar el peso.','Encoger los trapecios durante la elevación.']
 },
 brazos:{
  muscles:'Bíceps braquial, braquiorradial y tríceps',
  breath:'Exhala en el esfuerzo y controla la bajada en 2 segundos.',
  steps:[
   'Fija los codos cerca del torso para aislar el brazo sin balancearte.',
   'Completa el recorrido contrayendo fuerte el músculo objetivo arriba.',
   'Regresa de manera lenta y controlada sin dejar caer el peso.'
  ],
  avoid:['Mover los codos hacia adelante o balancear la espalda.','Recortar el rango de movimiento por cargar peso excesivo.']
 },
 abdomen:{
  muscles:'Recto abdominal, oblicuos y core profundo',
  breath:'Exhala largo al contraer el abdomen e inhala al volver.',
  steps:[
   'Activa el ombligo hacia adentro manteniendo la espalda baja estable.',
   'Realiza el movimiento desde el abdomen evitando jalar del cuello.',
   'Sostén 1 segundo la contracción máxima y regresa con control.'
  ],
  avoid:['Tirar del cuello con las manos o arquear la zona lumbar.','Aguantar la respiración en lugar de exhalar en la contracción.']
 }
};

const EXERCISE_GUIDES={
 'press de banca':{area:'pecho',img:IMG_BENCH_BAR,muscles:'Pectoral mayor, tríceps y hombro anterior',breath:'Inhala al bajar al pecho; exhala al empujar arriba.',steps:['Acuéstate con pies firmes en el suelo, omóplatos juntos y ligera curvatura lumbar.','Baja la barra controlada hasta la línea media del pecho con codos a unos 45°.','Empuja hacia arriba y ligeramente hacia atrás hasta bloquear sin despegar hombros.'],avoid:['Rebotar la barra contra el pecho.','Abrir los codos en línea recta con los hombros (90°).']},
 'press inclinado con mancuernas':{area:'pecho',img:IMG_INCLINE_DB,muscles:'Pectoral superior, deltoides anterior y tríceps',breath:'Inhala en la bajada; exhala al juntar arriba.',steps:['Ajusta el banco a 30°–45° y apoya la cabeza, espalda alta y pies firmes.','Baja las mancuernas a los lados del pecho superior sintiendo el estiramiento.','Empuja arriba en arco suave acercando las mancuernas sin chocarlas.'],avoid:['Poner el banco demasiado vertical (más de 45° trabaja más hombro que pecho).','Chocar las mancuernas arriba perdiendo tensión.']},
 'press declinado':{area:'pecho',img:IMG_DECLINE_BAR,muscles:'Pectoral inferior y tríceps',breath:'Inhala al bajar; exhala al extender.',steps:['Asegura bien las piernas en el banco declinado y retrae los omóplatos.','Desciende la barra hacia la parte baja del pecho con control.','Empuja en línea recta hasta casi extender los codos manteniendo el pecho arriba.'],avoid:['Bajar la barra hacia el cuello en vez de la parte baja del pecho.','Dejar caer el peso rápido por la inclinación.']},
 'aperturas con mancuernas':{area:'pecho',img:IMG_DB_FLY,muscles:'Pectoral mayor (estiramiento)',breath:'Inhala al abrir brazos; exhala al cerrar.',steps:['Sostén las mancuernas sobre el pecho con palmas enfrentadas y codos semiflexionados.','Abre los brazos en arco amplio hasta sentir estiramiento cómodo en el pecho.','Cierra como dando un abrazo manteniendo el mismo ángulo en los codos.'],avoid:['Bajar demasiado forzando la cápsula del hombro.','Flexionar tanto los codos que se convierta en un press.']},
 'fondos':{area:'pecho',img:IMG_DIPS,muscles:'Pectoral inferior, tríceps y deltoides anterior',breath:'Inhala al bajar; exhala al empujar.',steps:['Sujeta las paralelas con brazos extendidos e inclina ligeramente el torso adelante.','Baja despacio flexionando codos hasta que los hombros queden a la altura del codo.','Empuja con firmeza hacia arriba sin balancear las piernas.'],avoid:['Encoger los hombros hacia las orejas al bajar.','Bajar de golpe más allá de tu movilidad cómoda de hombro.']},
 'fondos en paralelas':{area:'pecho',img:IMG_DIPS,muscles:'Pectoral inferior, tríceps y deltoides anterior',breath:'Inhala al bajar; exhala al empujar.',steps:['Sujeta las paralelas con brazos extendidos e inclina ligeramente el torso adelante.','Baja despacio flexionando codos hasta que los hombros queden a la altura del codo.','Empuja con firmeza hacia arriba sin balancear las piernas.'],avoid:['Encoger los hombros hacia las orejas al bajar.','Balancear las piernas para tomar impulso.']},
 'cruce en polea':{area:'pecho',img:IMG_CABLE_CROSS,muscles:'Pectoral medio e interno',breath:'Exhala al juntar las manos; inhala al abrir.',steps:['Da un paso al frente con el torso firme y codos ligeramente flexionados.','Lleva los agarres hacia el centro del pecho apretando 1 segundo los pectorales.','Regresa controlado sintiendo el estiramiento sin dejar que la polea te jale atrás.'],avoid:['Usar el peso del cuerpo hacia adelante para mover las placas.','Dejar que los brazos se vayan demasiado atrás de la línea del hombro.']},

 'dominadas':{area:'espalda',img:IMG_PULLUPS,muscles:'Dorsal ancho, bíceps y espalda alta',breath:'Exhala al subir el pecho; inhala al bajar.',steps:['Cuelga con agarre ligeramente más ancho que los hombros y activa los omóplatos.','Jala llevando los codos hacia abajo y el pecho hacia la barra sin balancearte.','Baja controlado en 2–3 segundos hasta extender casi por completo los brazos.'],avoid:['Patear o balancear el cuerpo para subir la barbilla.','Hacer repeticiones a medias sin bajar a extensión controlada.']},
 'remo con barra':{area:'espalda',img:IMG_ROW_BAR,muscles:'Dorsal ancho, romboides, trapecio y lumbar',breath:'Exhala al llevar la barra al abdomen; inhala al bajar.',steps:['Inclina el torso unos 45° con rodillas semiflexionadas y espalda completamente recta.','Jala la barra hacia el ombligo pegando los codos cerca del cuerpo y juntando escápulas.','Baja la barra de forma controlada manteniendo el abdomen tenso todo el tiempo.'],avoid:['Redondear la espalda baja bajo carga.','Levantarte casi vertical en cada repetición usando impulso lumbar.']},
 'remo con mancuerna':{area:'espalda',img:IMG_ROW_DB,muscles:'Dorsal unilateral, romboides y bíceps',breath:'Exhala al subir la mancuerna; inhala al extender.',steps:['Inclina el torso firme manteniendo la espalda plana y el cuello neutro.','Jala la mancuerna hacia tu cadera dirigiendo el codo atrás, no hacia afuera.','Desciende despacio estirando el dorsal sin rotar la cintura.'],avoid:['Rotar el torso hacia arriba para levantar más peso.','Jalar en vertical hacia el hombro en vez de hacia la cadera.']},
 'jalon al pecho':{area:'espalda',img:IMG_LAT_PULLDOWN,muscles:'Dorsal ancho, redondo mayor y bíceps',breath:'Exhala al bajar la barra; inhala al subirla.',steps:['Fija los muslos bajo el cojín, saca pecho e inclina ligeramente el torso atrás.','Jala la barra hacia la parte alta del pecho bajando los codos hacia los costados.','Regresa arriba lentamente manteniendo los hombros alejados de las orejas.'],avoid:['Jalar la barra detrás de la nuca (riesgo de hombro).','Inclinarse demasiado atrás convirtiéndolo en un remo.']},
 'remo en polea baja':{area:'espalda',img:IMG_SEATED_ROW,muscles:'Espalda media, dorsal y romboides',breath:'Exhala al jalar; inhala al extender.',steps:['Siéntate erguido con rodillas semiflexionadas y espalda recta sin encorvarte.','Jala el agarre hacia el abdomen juntando los omóplatos al final del recorrido.','Extiende los brazos con control evitando inclinarte demasiado hacia adelante.'],avoid:['Balancear el torso como si remaras un bote.','Encorvar los hombros al frente cuando estiras los brazos.']},
 'face pull':{area:'espalda',img:IMG_FACE_PULL,muscles:'Deltoides posterior, trapecio medio y manguito rotador',breath:'Exhala al jalar hacia la frente; inhala al volver.',steps:['Coloca la cuerda a la altura de tu cara y da un paso atrás para tensar el cable.','Jala separando las manos hacia las orejas con codos altos y pulgares atrás.','Sostén 1 segundo apretando espalda alta y regresa despacio.'],avoid:['Cargar demasiado peso y terminar arqueando la espalda baja.','Dejar caer los codos por debajo de las muñecas.']},

 'sentadilla':{area:'piernas',img:IMG_SQUAT_BAR,muscles:'Cuádriceps, glúteos, aductores y core',breath:'Inhala profundo arriba; exhala al subir.',steps:['Coloca los pies al ancho de hombros con puntas ligeramente afuera y pecho firme.','Baja llevando cadera atrás y abajo, manteniendo las rodillas alineadas a los pies.','Sube empujando con toda la planta del pie sin inclinar el torso de más.'],avoid:['Juntar las rodillas hacia adentro al empujar arriba.','Despegar los talones del piso o redondear la zona lumbar abajo.']},
 'sentadilla frontal':{area:'piernas',img:IMG_FRONT_SQUAT,muscles:'Cuádriceps, core y espalda alta',breath:'Inhala al bajar; exhala fuerte al extender.',steps:['Apoya la barra sobre la parte frontal de los hombros con los codos bien altos.','Desciende manteniendo el torso lo más vertical posible hasta romper paralelo.','Empuja arriba liderando con los codos altos para no perder la barra adelante.'],avoid:['Bajar los codos dejando que la barra ruede hacia adelante.','Soportar todo el peso con las muñecas en vez de los hombros.']},
 'prensa de pierna':{area:'piernas',img:IMG_LEG_PRESS,muscles:'Cuádriceps y glúteos',breath:'Inhala al flexionar; exhala al empujar.',steps:['Apoya espalda y glúteos pegados al respaldo; pies al ancho de hombros en la plataforma.','Baja el carro controlado sin despegar la zona lumbar del asiento.','Empuja con toda la planta y detente justo antes de bloquear las rodillas.'],avoid:['Bloquear por completo (hiperextender) las rodillas arriba.','Despegar el sacro del respaldo al bajar demasiado.']},
 'peso muerto':{area:'piernas',img:IMG_DEADLIFT,muscles:'Isquiotibiales, glúteos, espalda baja y trapecio',breath:'Inhala y bloquea core antes de despegar; exhala arriba.',steps:['Coloca la barra pegada a las espinillas, cadera atrás, pecho alto y espalda neutra.','Empuja el suelo con las piernas manteniendo la barra rozando el cuerpo al subir.','Extiende cadera y rodillas a la vez sin hiperextender la lumbar; baja controlado.'],avoid:['Separar la barra de las piernas (aumenta mucho la palanca lumbar).','Redondear la espalda o dar un tirón seco al despegar.']},
 'peso muerto rumano':{area:'piernas',img:IMG_DEADLIFT,muscles:'Isquiotibiales y glúteos',breath:'Inhala al bajar; exhala al subir cadera.',steps:['De pie con rodillas apenas flexionadas y hombros atrás, mantén la barra pegada a tus muslos.','Lleva la cadera hacia atrás inclinando el torso hasta sentir estiramiento en femorales.','Regresa arriba empujando la cadera al frente y apretando glúteos.'],avoid:['Bajar flexionando la espalda en vez de llevar la cadera atrás.','Doblar demasiado las rodillas convirtiéndolo en sentadilla.']},
 'hip thrust':{area:'piernas',img:IMG_HIP_THRUST,muscles:'Glúteo mayor e isquiotibiales',breath:'Exhala al elevar la cadera; inhala al bajar.',steps:['Apoya la espalda alta en el banco y coloca los pies para que espinillas queden verticales arriba.','Empuja por los talones elevando la cadera hasta alinear hombros, cadera y rodillas.','Aprieta fuerte los glúteos 1 segundo arriba con la barbilla recogida y baja controlado.'],avoid:['Arquear la espalda baja arriba mirando al techo.','Colocar los pies muy cerca o muy lejos perdiendo activación glútea.']},
 'zancadas':{area:'piernas',img:IMG_LUNGES,muscles:'Cuádriceps, glúteos y estabilidad',breath:'Inhala al bajar; exhala al empujar arriba.',steps:['Da un paso firme hacia adelante manteniendo el torso erguido y el abdomen activo.','Flexiona ambas rodillas a ~90° bajando la rodilla trasera cerca del suelo.','Empuja fuerte con el talón delantero para volver al inicio sin tambalearte.'],avoid:['Caminar en una sola línea (pierdes equilibrio; mantén ancho de caderas).','Golpear la rodilla trasera contra el piso.']},
 'extension de cuadriceps':{area:'piernas',img:IMG_LEG_EXT,muscles:'Cuádriceps (aislado)',breath:'Exhala al extender; inhala al bajar.',steps:['Ajusta el respaldo para que tus rodillas coincidan con el eje de la máquina y rodillo sobre tobillos.','Extiende las piernas de forma controlada hasta contraer fuerte los cuádriceps 1 segundo.','Baja lentamente sin soltar la tensión ni golpear las placas.'],avoid:['Patear explosivamente usando inercia.','Despegar la cadera del asiento al levantar el peso.']},
 'curl femoral':{area:'piernas',img:IMG_LEG_CURL,muscles:'Isquiotibiales (femoral)',breath:'Exhala al flexionar; inhala al extender.',steps:['Alinea las rodillas con el eje de la máquina y fija la cadera contra el asiento.','Flexiona las rodillas llevando el rodillo hacia los glúteos sin levantar la cadera.','Regresa despacio resistiendo el peso hasta casi estirar por completo.'],avoid:['Levantar los glúteos del banco al flexionar.','Soltar el peso bruscamente en la bajada.']},
 'elevacion de talones':{area:'piernas',img:IMG_CALF_RAISE,muscles:'Gemelos y sóleo',breath:'Exhala al subir; inhala al bajar.',steps:['Apoya la punta de los pies en el borde dejando los talones libres con rodillas firmes.','Eleva los talones lo más alto posible y mantén la contracción 1 segundo arriba.','Baja lento hasta sentir un buen estiramiento en la pantorrilla.'],avoid:['Rebotar rápido abajo aprovechando el tendón de Aquiles.','Recortar el recorrido sin subir hasta la punta máxima.']},

 'press militar':{area:'hombros',img:IMG_MILITARY_BAR,muscles:'Deltoides anterior y lateral, tríceps y core',breath:'Inhala abajo; exhala al empujar sobre la cabeza.',steps:['De pie con glúteos y abdomen apretados, sostén la barra a la altura de las clavículas.','Empuja verticalmente pasando cerca del rostro y metiendo ligeramente la cabeza al terminar.','Baja controlado hasta las clavículas sin arquear la zona lumbar.'],avoid:['Arquear en exceso la espalda baja al empujar arriba.','Abrir demasiado los codos hacia atrás en la posición inicial.']},
 'press de hombro con mancuernas':{area:'hombros',img:IMG_SHOULDER_DB,muscles:'Deltoides anterior y lateral, tríceps',breath:'Exhala al subir; inhala al bajar.',steps:['De pie o sentado con espalda firme, coloca las mancuernas a la altura de las orejas.','Empuja arriba en arco natural hasta casi extender sin chocar las mancuernas.','Baja despacio hasta la altura de las orejas manteniendo control total.'],avoid:['Arquear la espalda baja para compensar peso excesivo.','Bajar solo hasta la frente acortando el recorrido.']},
 'elevaciones laterales':{area:'hombros',img:IMG_LATERAL_RAISE,muscles:'Deltoides lateral',breath:'Exhala al elevar; inhala al bajar lento.',steps:['De pie con codos ligeramente flexionados, sostén las mancuernas a los costados.','Eleva los brazos hacia los lados hasta la altura de los hombros sin encoger trapecios.','Desciende en 2 segundos manteniendo la tensión continua en los hombros.'],avoid:['Subir por encima de la cabeza o encoger los hombros.','Balancear la cadera para iniciar la subida.']},
 'pajaros con mancuernas':{area:'hombros',img:IMG_REAR_DELT,muscles:'Deltoides posterior y espalda alta',breath:'Exhala al abrir; inhala al cerrar.',steps:['Inclina el torso hacia adelante con espalda recta y brazos colgando bajo los hombros.','Abre los brazos hacia los costados apretando la parte trasera del hombro.','Baja despacio evitando usar impulso con la espalda baja.'],avoid:['Levantar el torso en cada repetición.','Juntar solo los omóplatos sin llevar los brazos hacia afuera.']},

 'curl de biceps con barra':{area:'brazos',img:IMG_CURL_BAR,muscles:'Bíceps braquial y antebrazos',breath:'Exhala al subir; inhala al bajar.',steps:['De pie con espalda recta, sujeta la barra con palmas arriba y codos pegados al torso.','Flexiona los codos llevando la barra hacia el pecho sin balancear la espalda.','Desciende lento en 2 segundos hasta extender casi por completo los brazos.'],avoid:['Balancear la espalda baja para levantar la barra.','Adelantar los codos quitando tensión al bíceps.']},
 'curl martillo':{area:'brazos',img:IMG_CURL_DB,muscles:'Braquial, bíceps y antebrazo',breath:'Exhala al subir; inhala al bajar.',steps:['Sostén las mancuernas con agarre neutro (o alterno) y codos fijos cerca del torso.','Sube las mancuernas hacia los hombros manteniendo las muñecas rectas y firmes.','Baja con control evitando mover los hombros o balancearte.'],avoid:['Girar las muñecas o balancear los brazos como péndulo.','Dejar caer las mancuernas sin controlar la bajada.']},
 'extension de triceps en polea':{area:'brazos',img:IMG_TRICEP_CABLE,muscles:'Tríceps braquial (tres cabezas)',breath:'Exhala al extender abajo; inhala al subir.',steps:['Pega los codos a tus costados e inclina apenas el torso frente a la polea alta.','Extiende completamente los antebrazos hacia abajo apretando el tríceps al final.','Sube controlado hasta 90° sin despegar los codos del cuerpo.'],avoid:['Usar el peso del torso empujando hacia abajo.','Abrir los codos hacia afuera durante la extensión.']},
 'press frances':{area:'brazos',img:IMG_SKULLCRUSHER,muscles:'Cabeza larga y lateral del tríceps',breath:'Inhala al bajar; exhala al extender.',steps:['Acostado en banco, sostén la barra sobre el pecho con codos apuntando arriba.','Flexiona solo los codos bajando el peso suavemente hacia la frente o detrás de la cabeza.','Extiende arriba contrayendo el tríceps sin abrir demasiado los codos.'],avoid:['Abrir los codos hacia los costados sobrecargando la articulación.','Mover el brazo completo en vez de aislar el codo.']},

 'plancha':{area:'abdomen',img:IMG_PLANK,muscles:'Core profundo, recto abdominal y glúteos',breath:'Respira lento y continuo sin aguantar el aire.',steps:['Apoya antebrazos bajo los hombros y alinea cabeza, espalda, cadera y talones en línea recta.','Aprieta fuerte abdomen y glúteos evitando que la cadera se hunda o se levante demasiado.','Mantén la tensión constante durante todo el tiempo objetivo.'],avoid:['Dejar caer la cadera arqueando la espalda baja.','Elevar los glúteos en forma de pico quitando trabajo al abdomen.']},
 'crunch abdominal':{area:'abdomen',img:IMG_CRUNCH_FLOOR,muscles:'Recto abdominal',breath:'Exhala al subir los hombros; inhala al bajar.',steps:['Acuéstate boca arriba con rodillas flexionadas y pies apoyados en el piso.','Enrolla el torso despegando los omóplatos del suelo contrayendo fuerte el abdomen.','Desciende lento sin dejar caer la cabeza ni jalar del cuello.'],avoid:['Tirar de la nuca con las manos forzando las cervicales.','Subir con impulso hasta sentarte usando flexores de cadera.']},
 'crunch en polea':{area:'abdomen',img:IMG_CABLE_CRUNCH,muscles:'Recto abdominal',breath:'Exhala largo al encoger; inhala al subir.',steps:['Arrodíllate frente a la polea alta sujetando la cuerda junto a las sienes o nuca.','Enrolla la columna llevando las costillas hacia la pelvis con cadera fija.','Regresa controlado estirando el abdomen sin sentarte sobre los talones.'],avoid:['Sentarse hacia atrás sobre los talones usando las caderas en vez del abdomen.','Jalar la cuerda con los brazos en lugar de flexionar el torso.']},
 'elevacion de piernas':{area:'abdomen',img:IMG_LEG_RAISES,muscles:'Abdomen inferior y flexores de cadera',breath:'Exhala al subir piernas; inhala al bajar.',steps:['Acostado en colchoneta, apoya firme la espalda baja y activa el core antes de empezar.','Sube las piernas juntas elevando ligeramente la pelvis al final.','Baja lento sin arquear la zona lumbar ni usar impulso.'],avoid:['Despegar la espalda baja del piso al bajar las piernas.','Balancear las piernas para subir con inercia.']},
 'burpees':{area:'abdomen',img:IMG_BURPEES,muscles:'Cuerpo completo, core y acondicionamiento',breath:'Exhala al saltar; ritmo respiratorio constante.',steps:['Agáchate apoyando las manos en el suelo y lleva los pies atrás a posición de plancha firme.','Realiza una flexión controlada (o mantén plancha) y vuelve los pies cerca de las manos.','Impúlsate hacia arriba en un salto vertical extendiendo los brazos.'],avoid:['Dejar caer la cadera de golpe al pasar a plancha.','Aterrizar con las rodillas rígidas tras el salto.']},
 'kettlebell swing':{area:'abdomen',img:IMG_KB_SWING,muscles:'Glúteos, isquiotibiales, core y espalda',breath:'Inhala atrás; exhala explosivo al extender cadera.',steps:['Pies más anchos que hombros; inclina cadera atrás pasando la pesa rusa entre las piernas.','Empuja la cadera con fuerza adelante para impulsar la pesa hasta la altura del pecho.','Los brazos solo guían la pesa; aprieta abdomen y glúteos arriba y controla el péndulo.'],avoid:['Levantar la pesa haciendo fuerza con los brazos y hombros.','Hacer una sentadilla en lugar de una bisagra de cadera.']}
};

function detectArea(name){
 const n=norm(name);
 if(!n)return'pecho';
 const exact=EXERCISE_GUIDES[n];
 if(exact)return exact.area;
 if(/femoral|talon|gemelo|pantorrilla|sentadilla|prensa|peso muerto|hip thrust|zancada|desplante|cuadricep|gluteo|pierna|bulgar/.test(n))return'piernas';
 if(/elevacion de piernas|plancha|crunch|abdom|burpee|swing|core|oblicu|rueda|escalador/.test(n))return'abdomen';
 if(/pecho|banca|apertura|fondo|cruce|flexion|lagartija|pector|declinado|inclinado/.test(n))return'pecho';
 if(/espalda|remo|dominada|jalon|face pull|dorsal|pullover|trapecio/.test(n))return'espalda';
 if(/militar|hombro|lateral|pajaro|deltoid|arnold|frontal/.test(n))return'hombros';
 if(/curl|bicep|tricep|frances|martillo|predicador|patada|brazo|antebrazo/.test(n))return'brazos';
 return'pecho';
}

function detectExerciseImg(name,areaId){
 const n=norm(name);
 const exact=EXERCISE_GUIDES[n];
 if(exact){
  if(exact.img)return exact.img;
  if(exact.svg)return getExerciseSvgDiagram(exact.svg,areaId);
 }
 // Coincidencia estricta por equipo + movimiento para variantes escritas a mano
 if(/remo/.test(n)){
  if(/mancuerna/.test(n))return IMG_ROW_DB;
  if(/polea|cable|sentad/.test(n))return IMG_SEATED_ROW;
  if(/barra/.test(n))return IMG_ROW_BAR;
 }
 if(/press/.test(n)){
  if(/frances|craneo|skull/.test(n))return IMG_SKULLCRUSHER;
  if(/declinad/.test(n))return IMG_DECLINE_BAR;
  if(/inclinad/.test(n)&&/mancuerna/.test(n))return IMG_INCLINE_DB;
  if(/banca/.test(n)&&!/mancuerna/.test(n))return IMG_BENCH_BAR;
  if(/(hombro|militar)/.test(n)&&/mancuerna/.test(n))return IMG_SHOULDER_DB;
  if(/militar/.test(n))return IMG_MILITARY_BAR;
 }
 if(/curl/.test(n)){
  if(/femoral/.test(n))return IMG_LEG_CURL;
  if(/barra/.test(n))return IMG_CURL_BAR;
  if(/mancuerna|martillo|alterno/.test(n))return IMG_CURL_DB;
 }
 if(/tricep/.test(n)&&/polea|cable|cuerda/.test(n))return IMG_TRICEP_CABLE;
 if(/jalon/.test(n))return IMG_LAT_PULLDOWN;
 if(/dominada/.test(n))return IMG_PULLUPS;
 if(/sentadilla/.test(n)){
  if(/frontal/.test(n))return IMG_FRONT_SQUAT;
  return IMG_SQUAT_BAR;
 }
 if(/prensa/.test(n))return IMG_LEG_PRESS;
 if(/peso muerto/.test(n))return IMG_DEADLIFT;
 if(/hip thrust|puente/.test(n))return IMG_HIP_THRUST;
 if(/zancada|desplante|bulgar/.test(n))return IMG_LUNGES;
 if(/cuadricep/.test(n))return IMG_LEG_EXT;
 if(/talon|gemelo|pantorrilla/.test(n))return IMG_CALF_RAISE;
 if(/lateral/.test(n)&&/elevacion|hombro/.test(n))return IMG_LATERAL_RAISE;
 if(/pajaro/.test(n))return IMG_REAR_DELT;
 if(/apertura/.test(n))return IMG_DB_FLY;
 if(/cruce/.test(n))return IMG_CABLE_CROSS;
 if(/face pull/.test(n))return IMG_FACE_PULL;
 if(/fondo/.test(n))return IMG_DIPS;
 if(/plancha/.test(n))return IMG_PLANK;
 if(/crunch/.test(n)){
  if(/polea|cable/.test(n))return IMG_CABLE_CRUNCH;
  return IMG_CRUNCH_FLOOR;
 }
 if(/elevacion de piernas/.test(n))return IMG_LEG_RAISES;
 if(/burpee/.test(n))return IMG_BURPEES;
 if(/swing|kettlebell/.test(n))return IMG_KB_SWING;
 // Para ejercicios personalizados sin dibujo específico: silueta anatómica de la zona muscular (nunca equipo incorrecto)
 return getExerciseSvgDiagram('',areaId);
}

function getExerciseGuide(name){
 const clean=String(name||'').trim();
 const n=norm(clean);
 const exact=EXERCISE_GUIDES[n];
 const areaId=exact?exact.area:detectArea(clean);
 const area=AREA_MAP[areaId]||FOCUS_AREAS[0];
 const def=AREA_DEFAULTS[areaId]||AREA_DEFAULTS.pecho;
 return{
  name:clean||area.label,
  area:area.id,
  areaLabel:area.label,
  img:detectExerciseImg(clean,area.id),
  muscles:(exact&&exact.muscles)||def.muscles,
  breath:(exact&&exact.breath)||def.breath,
  steps:(exact&&exact.steps)||def.steps,
  avoid:(exact&&exact.avoid)||def.avoid
 };
}

function guideThumbHtml(name,clickable){
 const g=getExerciseGuide(name);
 const img=`<img class="ex-thumb" src="${g.img}" alt="${esc(g.name)} (${esc(g.areaLabel)})" referrerpolicy="no-referrer" loading="lazy">`;
 if(!clickable)return img;
 return `<button type="button" class="ex-thumb-btn" data-a="guide" data-i="${esc(name)}" aria-label="Ver guía visual de ${esc(name)}">${img}<i>?</i></button>`;
}

function guideAvoidHtml(avoidList){
 if(!avoidList||!avoidList.length)return '';
 return `<div class="guide-avoid"><small style="color:var(--bad);font-weight:700">Errores que evitar</small><ul>${avoidList.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>`;
}

function guideModal(name,allowAdd){
 const g=getExerciseGuide(name);
 const lb=(db.lib||[]).find(l=>norm(l.name)===norm(name));
 const coachTip=lb?`<div class="card"><small style="color:var(--ac);font-weight:700">Nota del coach</small><p style="margin:4px 0 0">${esc(lb.tip||'')}</p>${lb.vid?`<div style="margin-top:8px"><a class="ghost sm" target="_blank" rel="noopener noreferrer" href="${esc(lb.vid)}">Ver video de técnica ↗</a></div>`:''}</div>`:'';
 const addBtn=allowAdd?`<button type="button" class="btn" data-a="addfromguide" data-i="${esc(name)}">+ Agregar a ${DN[day]}</button>`:'';
 modal(esc(g.name),`
  <div class="guide-hero">
   <img src="${g.img}" alt="${esc(g.name)}" referrerpolicy="no-referrer">
   <span class="guide-area-tag">${esc(g.areaLabel)}</span>
  </div>
  <div class="card">
   <small style="color:var(--ac);font-weight:700">Músculos trabajados</small>
   <div style="margin-top:2px;font-weight:600">${esc(g.muscles)}</div>
  </div>
  <div class="card">
   <small style="color:var(--ac);font-weight:700">Cómo hacerlo paso a paso</small>
   <div class="guide-steps">
    ${g.steps.map((s,idx)=>`<div class="guide-step"><span>${idx+1}</span><p>${esc(s)}</p></div>`).join('')}
   </div>
   <div class="guide-breath">Respiración: ${esc(g.breath)}</div>
  </div>
  ${guideAvoidHtml(g.avoid)}
  ${coachTip}
  ${addBtn}
 `);
}

function renderFocusAreaList(selectedArea,query){
 const box=$('#area-lib-res');
 if(!box)return;
 const q=norm(query||'');
 const active=selectedArea&&AREA_MAP[selectedArea]?selectedArea:'';
 const areaObj=active?AREA_MAP[active]:null;
 const cat=exerciseCatalog();
 let list=[];
 let heading='';
 let sub='';
 if(q){
  list=cat.filter(n=>{
   const g=getExerciseGuide(n);
   return norm(n).includes(q)||norm(g.muscles).includes(q)||norm(g.areaLabel).includes(q);
  });
  heading='Resultados para "'+String(query||'').trim()+'"';
  sub=active?'Buscando en toda la biblioteca':'Coincidencias por nombre o músculo';
 }else if(active){
  list=cat.filter(n=>detectArea(n)===active);
  heading='Ejercicios de '+areaObj.label;
  sub=areaObj.sub;
 }else{
  box.innerHTML='<p class="mut" style="text-align:center;margin:2px 0">Busca cualquier ejercicio arriba o toca un área de enfoque para ver su técnica paso a paso.</p>';
  return;
 }
 box.innerHTML=`
  <div class="row" style="margin-top:4px">
   <div><b>${esc(heading)}</b><br><small>${esc(sub)}</small></div>
   <small>${list.length} disponibles</small>
  </div>
  ${list.map(n=>{
   const g=getExerciseGuide(n);
   return `<div class="card ex">
    ${guideThumbHtml(n,true)}
    <div class="grow" data-a="guideadd" data-i="${esc(n)}"><b>${esc(n)}</b><small>${esc(g.muscles)}</small></div>
    <button type="button" class="ghost sm" data-a="addfromguide" data-i="${esc(n)}">+ Día</button>
   </div>`;
  }).join('')||'<p class="mut" style="text-align:center">No encontramos ejercicios con esa búsqueda.</p>'}
 `;
}

function focusAreasModal(selectedArea){
 const active=selectedArea&&AREA_MAP[selectedArea]?selectedArea:'';
 const cards=FOCUS_AREAS.map(a=>`
  <button type="button" class="area-card ${active===a.id?'on':''}" data-a="areas" data-i="${a.id}">
   <img src="${a.img}" alt="${esc(a.label)}" referrerpolicy="no-referrer" loading="lazy">
   <span class="area-lbl">${esc(a.label)}</span>
  </button>
 `).join('');
 modal('Biblioteca de ejercicios',`
  <input id="area-lib-q" type="search" placeholder="Buscar ejercicio o músculo (ej: remo, bíceps, glúteo)..." autocomplete="off">
  <div class="area-grid">${cards}</div>
  <div id="area-lib-res" style="display:flex;flex-direction:column;gap:8px"></div>
 `);
 renderFocusAreaList(active,'');
 const qInp=$('#area-lib-q');
 if(qInp)qInp.addEventListener('input',()=>renderFocusAreaList(active,qInp.value));
}
