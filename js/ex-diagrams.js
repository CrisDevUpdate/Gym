// ex-diagrams.js: Ilustraciones vectoriales anatómicas exactas (estilo #f5f3ef + grafito + #ff6a1a) para cada ejercicio específico sin foto .jpg
const EX_SVG_CACHE={};
const SVG_DEFS=`<defs>
 <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
  <path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="#ff6a1a"/>
 </marker>
</defs>`;

const EX_SVG_SCENES={
 // 1. Press declinado (banco inclinado hacia abajo + barra olímpica)
 'press declinado':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="70" y1="228" x2="330" y2="228" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Banco declinado -->
   <polygon points="105,198 258,154 264,167 110,211" fill="#c7cbd1"/>
   <line x1="138" y1="202" x2="138" y2="228" stroke-width="5"/>
   <line x1="242" y1="168" x2="242" y2="228" stroke-width="5"/>
   <circle cx="272" cy="149" r="9" fill="#464b54"/>
   <!-- Atleta declinado -->
   <circle cx="116" cy="182" r="14" fill="#d5d8dc"/>
   <path d="M128,179 L224,152 L254,146 L278,176 L270,212" stroke="#2a2d33" stroke-width="14"/>
   <path d="M128,179 L224,152 L254,146 L278,176 L270,212" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Pectoral inferior resaltado -->
   <path d="M142,167 Q166,154 185,163 Q170,177 144,175 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Brazos empujando barra -->
   <path d="M158,164 L162,118 L164,86" stroke="#2a2d33" stroke-width="11"/>
   <path d="M158,164 L162,118 L164,86" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Barra y discos -->
   <line x1="120" y1="84" x2="208" y2="84" stroke="#2a2d33" stroke-width="5"/>
   <rect x="148" y="54" width="12" height="60" rx="4" fill="#4b5059"/>
   <rect x="168" y="54" width="12" height="60" rx="4" fill="#4b5059"/>
   <!-- Flecha empuje vertical -->
   <path d="M210,126 L210,74" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 2. Aperturas con mancuernas (acostado en banco plano abriendo brazos en arco)
 'aperturas con mancuernas':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="60" y1="232" x2="340" y2="232" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Banco vista superior-frontal -->
   <rect x="158" y="138" width="84" height="22" rx="6" fill="#c7cbd1"/>
   <line x1="176" y1="160" x2="176" y2="232" stroke-width="5"/>
   <line x1="224" y1="160" x2="224" y2="232" stroke-width="5"/>
   <!-- Cabeza y torso -->
   <circle cx="200" cy="112" r="15" fill="#d5d8dc"/>
   <rect x="166" y="128" width="68" height="30" rx="12" fill="#d5d8dc"/>
   <!-- Pectorales resaltados -->
   <path d="M170,132 Q186,124 198,136 Q184,152 170,146 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <path d="M230,132 Q214,124 202,136 Q216,152 230,146 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas apoyadas -->
   <path d="M176,158 L156,192 L152,228" stroke="#2a2d33" stroke-width="12"/>
   <path d="M176,158 L156,192 L152,228" stroke="#d5d8dc" stroke-width="7"/>
   <path d="M224,158 L244,192 L248,228" stroke="#2a2d33" stroke-width="12"/>
   <path d="M224,158 L244,192 L248,228" stroke="#d5d8dc" stroke-width="7"/>
   <!-- Brazos abiertos en arco con mancuernas -->
   <path d="M168,136 Q124,132 96,104" stroke="#2a2d33" stroke-width="11"/>
   <path d="M168,136 Q124,132 96,104" stroke="#d5d8dc" stroke-width="6"/>
   <path d="M232,136 Q276,132 304,104" stroke="#2a2d33" stroke-width="11"/>
   <path d="M232,136 Q276,132 304,104" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Mancuernas -->
   <rect x="78" y="84" width="12" height="34" rx="4" fill="#4b5059" transform="rotate(-24 84 101)"/>
   <rect x="96" y="88" width="10" height="28" rx="3" fill="#4b5059" transform="rotate(-24 101 102)"/>
   <rect x="310" y="84" width="12" height="34" rx="4" fill="#4b5059" transform="rotate(24 316 101)"/>
   <rect x="294" y="88" width="10" height="28" rx="3" fill="#4b5059" transform="rotate(24 299 102)"/>
   <!-- Flechas en arco cerrando -->
   <path d="M108,76 Q148,46 184,64" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
   <path d="M292,76 Q252,46 216,64" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 3. Cruce en polea (dos torres de polea + atleta juntando cables frente al pecho)
 'cruce en polea':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="40" y1="242" x2="360" y2="242" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Torres izquierda y derecha -->
   <rect x="52" y="34" width="16" height="208" rx="3" fill="#c7cbd1"/>
   <rect x="332" y="34" width="16" height="208" rx="3" fill="#c7cbd1"/>
   <circle cx="72" cy="70" r="8" fill="#4b5059"/>
   <circle cx="328" cy="70" r="8" fill="#4b5059"/>
   <!-- Cables -->
   <line x1="78" y1="74" x2="178" y2="146" stroke="#2a2d33" stroke-width="2.5"/>
   <line x1="322" y1="74" x2="222" y2="146" stroke="#2a2d33" stroke-width="2.5"/>
   <!-- Atleta de pie en el centro -->
   <circle cx="200" cy="76" r="15" fill="#d5d8dc"/>
   <path d="M174,102 L226,102 L218,166 L182,166 Z" fill="#d5d8dc"/>
   <!-- Pectorales resaltados -->
   <path d="M178,107 L199,110 L199,132 Q184,134 178,124 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <path d="M222,107 L201,110 L201,132 Q216,134 222,124 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas en postura estable -->
   <path d="M190,166 L176,204 L172,240" stroke="#2a2d33" stroke-width="12"/>
   <path d="M190,166 L176,204 L172,240" stroke="#d5d8dc" stroke-width="7"/>
   <path d="M210,166 L224,204 L228,240" stroke="#2a2d33" stroke-width="12"/>
   <path d="M210,166 L224,204 L228,240" stroke="#d5d8dc" stroke-width="7"/>
   <!-- Brazos cruzando al frente -->
   <path d="M174,108 L152,130 L178,146" stroke="#2a2d33" stroke-width="11"/>
   <path d="M174,108 L152,130 L178,146" stroke="#d5d8dc" stroke-width="6"/>
   <path d="M226,108 L248,130 L222,146" stroke="#2a2d33" stroke-width="11"/>
   <path d="M226,108 L248,130 L222,146" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Flechas hacia el centro -->
   <path d="M116,122 L152,140" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
   <path d="M284,122 L248,140" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 4. Remo en polea baja (sentado remando cable horizontal hacia abdomen)
 'remo en polea baja':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="45" y1="234" x2="355" y2="234" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Torre polea derecha -->
   <rect x="304" y="46" width="32" height="188" rx="4" fill="#c7cbd1"/>
   <rect x="310" y="138" width="20" height="58" rx="2" fill="#4b5059"/>
   <circle cx="298" cy="172" r="8" fill="#4b5059"/>
   <!-- Banco y apoyo de pies -->
   <rect x="78" y="182" width="128" height="18" rx="6" fill="#c7cbd1"/>
   <line x1="100" y1="200" x2="100" y2="234" stroke-width="5"/>
   <line x1="184" y1="200" x2="184" y2="234" stroke-width="5"/>
   <line x1="256" y1="160" x2="268" y2="210" stroke-width="6"/>
   <!-- Cable horizontal -->
   <line x1="290" y1="172" x2="178" y2="152" stroke="#2a2d33" stroke-width="2.5"/>
   <!-- Atleta sentado -->
   <circle cx="122" cy="82" r="15" fill="#d5d8dc"/>
   <path d="M116,102 L144,104 L148,176 L112,176 Z" fill="#d5d8dc"/>
   <!-- Espalda dorsal resaltada -->
   <path d="M112,106 Q128,128 124,166 L112,166 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas extendidas hacia apoyo -->
   <path d="M138,174 L204,168 L256,184" stroke="#2a2d33" stroke-width="14"/>
   <path d="M138,174 L204,168 L256,184" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Brazo remando hacia atrás -->
   <path d="M132,114 L104,146 L176,152" stroke="#2a2d33" stroke-width="11"/>
   <path d="M132,114 L104,146 L176,152" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Flecha de tracción horizontal -->
   <path d="M236,134 L178,134" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 5. Face pull (de pie frente a polea alta jalando cuerda hacia la cara con codos altos)
 'face pull':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="45" y1="242" x2="355" y2="242" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Torre derecha -->
   <rect x="302" y="34" width="30" height="208" rx="4" fill="#c7cbd1"/>
   <circle cx="296" cy="88" r="8" fill="#4b5059"/>
   <!-- Cable y cuerda hacia la frente -->
   <line x1="288" y1="88" x2="196" y2="88" stroke="#2a2d33" stroke-width="2.5"/>
   <path d="M196,88 L174,78 M196,88 L176,100" stroke="#2a2d33" stroke-width="4"/>
   <!-- Atleta de pie inclinado levemente atrás -->
   <circle cx="144" cy="76" r="15" fill="#d5d8dc"/>
   <path d="M130,98 L164,98 L166,164 L132,164 Z" fill="#d5d8dc"/>
   <!-- Deltoides posterior y espalda alta resaltados -->
   <path d="M130,100 L150,100 L146,126 L128,122 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas -->
   <path d="M142,164 L132,202 L128,240" stroke="#2a2d33" stroke-width="12"/>
   <path d="M142,164 L132,202 L128,240" stroke="#d5d8dc" stroke-width="7"/>
   <path d="M158,164 L172,202 L176,240" stroke="#2a2d33" stroke-width="12"/>
   <path d="M158,164 L172,202 L176,240" stroke="#d5d8dc" stroke-width="7"/>
   <!-- Brazos jalando con codos altos -->
   <path d="M148,104 L120,90 L174,84" stroke="#2a2d33" stroke-width="11"/>
   <path d="M148,104 L120,90 L174,84" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Flecha de jalón hacia la cara -->
   <path d="M254,68 L194,68" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 6. Sentadilla frontal (barra apoyada al FRENTE sobre hombros con codos bien altos)
 'sentadilla frontal':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="65" y1="242" x2="335" y2="242" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Atleta en sentadilla vista 3/4 lateral -->
   <circle cx="192" cy="70" r="15" fill="#d5d8dc"/>
   <path d="M174,92 L208,92 L200,156 L166,156 Z" fill="#d5d8dc"/>
   <!-- Piernas en sentadilla profunda con cuádriceps resaltados -->
   <path d="M180,154 L234,166 L216,238" stroke="#2a2d33" stroke-width="16"/>
   <path d="M180,154 L234,166 L216,238" stroke="#d5d8dc" stroke-width="10"/>
   <path d="M188,150 Q216,152 232,165 Q214,174 186,164 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Brazos en front-rack (codos altos adelante) -->
   <path d="M196,98 L244,106 L210,94" stroke="#2a2d33" stroke-width="11"/>
   <path d="M196,98 L244,106 L210,94" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Barra y disco AL FRENTE de los hombros -->
   <circle cx="212" cy="94" r="26" fill="#4b5059"/>
   <circle cx="212" cy="94" r="8" fill="#d5d8dc"/>
   <!-- Flecha vertical -->
   <path d="M132,172 L132,110" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 7. Hip thrust (espalda alta en banco, barra en cadera empujando arriba)
 'hip thrust':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="45" y1="234" x2="355" y2="234" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Banco izquierdo -->
   <rect x="58" y="142" width="74" height="20" rx="6" fill="#c7cbd1"/>
   <line x1="74" y1="162" x2="74" y2="234" stroke-width="5"/>
   <line x1="118" y1="162" x2="118" y2="234" stroke-width="5"/>
   <!-- Atleta en puente horizontal -->
   <circle cx="114" cy="112" r="14" fill="#d5d8dc"/>
   <path d="M126,134 L218,134 L268,142 L268,230" stroke="#2a2d33" stroke-width="16"/>
   <path d="M126,134 L218,134 L268,142 L268,230" stroke="#d5d8dc" stroke-width="10"/>
   <!-- Glúteo e isquiotibial resaltados -->
   <path d="M188,136 Q216,158 242,144 Q220,126 190,130 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Barra y disco sobre la cadera -->
   <circle cx="206" cy="134" r="28" fill="#4b5059"/>
   <circle cx="206" cy="134" r="8" fill="#d5d8dc"/>
   <!-- Brazos sujetando barra -->
   <path d="M142,134 L176,124 L204,132" stroke="#2a2d33" stroke-width="9"/>
   <path d="M142,134 L176,124 L204,132" stroke="#d5d8dc" stroke-width="5"/>
   <!-- Flecha empuje de cadera arriba -->
   <path d="M206,204 L206,166" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 8. Extensión de cuádriceps (máquina sentado extendiendo piernas con rodillo en tobillos)
 'extension de cuadriceps':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="50" y1="238" x2="350" y2="238" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Máquina de extensión -->
   <path d="M108,82 L120,174 L216,174" stroke="#4b5059" stroke-width="10"/>
   <line x1="136" y1="178" x2="136" y2="238" stroke-width="6"/>
   <line x1="208" y1="178" x2="208" y2="238" stroke-width="6"/>
   <!-- Brazo articulado de la máquina + rodillo -->
   <line x1="210" y1="176" x2="294" y2="152" stroke="#4b5059" stroke-width="6"/>
   <circle cx="294" cy="152" r="10" fill="#4b5059"/>
   <!-- Atleta sentado -->
   <circle cx="136" cy="76" r="15" fill="#d5d8dc"/>
   <path d="M126,96 L154,96 L160,166 L130,166 Z" fill="#d5d8dc"/>
   <!-- Piernas extendidas -->
   <path d="M150,162 L222,162 L292,158" stroke="#2a2d33" stroke-width="15"/>
   <path d="M150,162 L222,162 L292,158" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Cuádriceps resaltado -->
   <path d="M164,152 Q196,146 222,156 Q196,166 164,162 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Flecha arco hacia arriba -->
   <path d="M274,212 Q298,194 300,170" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 9. Curl femoral (máquina tumbado boca abajo flexionando rodillas)
 'curl femoral':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="45" y1="234" x2="355" y2="234" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Banco de curl femoral -->
   <path d="M88,162 L182,154 L256,174" stroke="#4b5059" stroke-width="12"/>
   <line x1="112" y1="166" x2="112" y2="234" stroke-width="6"/>
   <line x1="238" y1="176" x2="238" y2="234" stroke-width="6"/>
   <!-- Atleta boca abajo -->
   <circle cx="96" cy="134" r="14" fill="#d5d8dc"/>
   <path d="M110,146 L204,146 L248,164 L224,102" stroke="#2a2d33" stroke-width="15"/>
   <path d="M110,146 L204,146 L248,164 L224,102" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Femoral resaltado (parte posterior del muslo) -->
   <path d="M196,138 Q224,136 244,154 Q220,158 196,148 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Rodillo en tobillos -->
   <line x1="246" y1="168" x2="218" y2="108" stroke="#4b5059" stroke-width="5"/>
   <circle cx="218" cy="108" r="10" fill="#4b5059"/>
   <!-- Flecha curva flexionando -->
   <path d="M294,146 Q282,102 246,88" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 10. Elevación de talones (de pie sobre escalón subiendo en puntas)
 'elevacion de talones':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="70" y1="244" x2="330" y2="244" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Escalón / bloque -->
   <rect x="172" y="218" width="66" height="26" rx="4" fill="#4b5059"/>
   <!-- Atleta de perfil de puntillas -->
   <circle cx="194" cy="54" r="14" fill="#d5d8dc"/>
   <path d="M180,74 L208,74 L208,140 L180,140 Z" fill="#d5d8dc"/>
   <!-- Piernas rectas con talones elevados -->
   <path d="M194,140 L194,200 L214,214" stroke="#2a2d33" stroke-width="15"/>
   <path d="M194,140 L194,200 L214,214" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Gemelo resaltado -->
   <path d="M183,168 Q174,186 186,200 Q196,188 192,168 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Mancuernas opcionales en manos -->
   <path d="M194,84 L194,136" stroke="#2a2d33" stroke-width="10"/>
   <path d="M194,84 L194,136" stroke="#d5d8dc" stroke-width="5"/>
   <rect x="178" y="132" width="32" height="12" rx="4" fill="#4b5059"/>
   <!-- Flechas verticales en talón -->
   <path d="M150,218 L150,174" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
   <path d="M248,218 L248,174" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 11. Elevaciones laterales (de pie levantando mancuernas en cruz a los lados)
 'elevaciones laterales':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="70" y1="244" x2="330" y2="244" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Atleta de frente -->
   <circle cx="200" cy="60" r="15" fill="#d5d8dc"/>
   <path d="M174,82 L226,82 L218,154 L182,154 Z" fill="#d5d8dc"/>
   <!-- Piernas -->
   <path d="M190,154 L184,242 M210,154 L216,242" stroke="#2a2d33" stroke-width="13"/>
   <path d="M190,154 L184,242 M210,154 L216,242" stroke="#d5d8dc" stroke-width="8"/>
   <!-- Brazos extendidos lateralmente -->
   <path d="M174,90 L102,94" stroke="#2a2d33" stroke-width="11"/>
   <path d="M174,90 L102,94" stroke="#d5d8dc" stroke-width="6"/>
   <path d="M226,90 L298,94" stroke="#2a2d33" stroke-width="11"/>
   <path d="M226,90 L298,94" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Deltoides laterales resaltados -->
   <ellipse cx="170" cy="90" rx="13" ry="10" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <ellipse cx="230" cy="90" rx="13" ry="10" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Mancuernas -->
   <rect x="86" y="78" width="12" height="32" rx="4" fill="#4b5059"/>
   <rect x="302" y="78" width="12" height="32" rx="4" fill="#4b5059"/>
   <!-- Flechas en arco hacia arriba -->
   <path d="M116,144 Q98,128 96,114" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
   <path d="M284,144 Q302,128 304,114" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 12. Pájaros con mancuernas (inclinado abriendo mancuernas hacia los lados)
 'pajaros con mancuernas':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="60" y1="242" x2="340" y2="242" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Atleta inclinado hacia adelante -->
   <circle cx="246" cy="98" r="14" fill="#d5d8dc"/>
   <path d="M150,126 L232,102 L228,124 L154,144 Z" fill="#d5d8dc"/>
   <!-- Piernas semiflexionadas -->
   <path d="M154,136 L172,188 L162,240" stroke="#2a2d33" stroke-width="14"/>
   <path d="M154,136 L172,188 L162,240" stroke="#d5d8dc" stroke-width="8"/>
   <!-- Deltoides posterior resaltado -->
   <ellipse cx="212" cy="108" rx="14" ry="9" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Brazos abriendo en alas -->
   <path d="M214,110 L264,136 L296,120" stroke="#2a2d33" stroke-width="11"/>
   <path d="M214,110 L264,136 L296,120" stroke="#d5d8dc" stroke-width="6"/>
   <path d="M206,112 L192,158" stroke="#2a2d33" stroke-width="9" opacity=".35"/>
   <!-- Mancuerna -->
   <rect x="292" y="102" width="12" height="34" rx="4" fill="#4b5059" transform="rotate(-15 298 119)"/>
   <!-- Flecha arco hacia arriba -->
   <path d="M260,174 Q292,164 304,140" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 13. Press francés (acostado en banco bajando barra a la frente con codos arriba)
 'press frances':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="50" y1="234" x2="350" y2="234" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Banco plano -->
   <rect x="86" y="176" width="184" height="18" rx="6" fill="#c7cbd1"/>
   <line x1="112" y1="194" x2="112" y2="234" stroke-width="5"/>
   <line x1="244" y1="194" x2="244" y2="234" stroke-width="5"/>
   <!-- Atleta acostado -->
   <circle cx="114" cy="160" r="14" fill="#d5d8dc"/>
   <path d="M128,162 L236,162 L274,174 L286,232" stroke="#2a2d33" stroke-width="15"/>
   <path d="M128,162 L236,162 L274,174 L286,232" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Brazos verticales doblados hacia la frente -->
   <path d="M148,160 L148,108 L104,116" stroke="#2a2d33" stroke-width="11"/>
   <path d="M148,160 L148,108 L104,116" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Tríceps resaltado (parte posterior del brazo vertical) -->
   <path d="M141,114 Q134,136 142,156 L149,154 L149,114 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Barra y disco junto a la frente -->
   <circle cx="96" cy="116" r="20" fill="#4b5059"/>
   <circle cx="96" cy="116" r="6" fill="#d5d8dc"/>
   <!-- Flecha de extensión hacia arriba -->
   <path d="M104,84 Q124,62 154,66" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 14. Crunch en polea (arrodillado frente a polea alta jalando cuerda hacia abajo)
 'crunch en polea':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="45" y1="238" x2="355" y2="238" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Torre polea derecha -->
   <rect x="296" y="34" width="32" height="204" rx="4" fill="#c7cbd1"/>
   <circle cx="290" cy="54" r="8" fill="#4b5059"/>
   <!-- Cable y cuerda hacia la cabeza -->
   <line x1="284" y1="58" x2="220" y2="124" stroke="#2a2d33" stroke-width="2.5"/>
   <!-- Atleta arrodillado haciendo crunch -->
   <path d="M126,234 L182,234 L172,174" stroke="#2a2d33" stroke-width="15"/>
   <path d="M126,234 L182,234 L172,174" stroke="#d5d8dc" stroke-width="9"/>
   <path d="M172,174 Q192,138 220,136" stroke="#2a2d33" stroke-width="24"/>
   <path d="M172,174 Q192,138 220,136" stroke="#d5d8dc" stroke-width="18"/>
   <circle cx="234" cy="144" r="14" fill="#d5d8dc"/>
   <!-- Abdomen resaltado -->
   <path d="M180,174 Q196,154 214,154 Q202,176 184,182 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Brazos sujetando cuerda junto a la cabeza -->
   <path d="M214,132 L220,118" stroke="#2a2d33" stroke-width="10"/>
   <path d="M214,132 L220,118" stroke="#d5d8dc" stroke-width="5"/>
   <!-- Flecha curva enrollando abajo -->
   <path d="M248,118 Q266,144 252,178" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 15. Elevación de piernas (acostado en colchoneta subiendo piernas juntas)
 'elevacion de piernas':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <!-- Colchoneta -->
   <rect x="52" y="218" width="296" height="12" rx="6" fill="#c7cbd1"/>
   <!-- Torso acostado -->
   <circle cx="92" cy="200" r="14" fill="#d5d8dc"/>
   <path d="M108,206 L204,206" stroke="#2a2d33" stroke-width="20"/>
   <path d="M108,206 L204,206" stroke="#d5d8dc" stroke-width="14"/>
   <!-- Abdomen inferior resaltado -->
   <path d="M162,197 L202,197 L202,213 L162,213 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas elevadas a ~75° -->
   <path d="M204,204 L256,88" stroke="#2a2d33" stroke-width="15"/>
   <path d="M204,204 L256,88" stroke="#d5d8dc" stroke-width="9"/>
   <!-- Sombra posición inicial -->
   <line x1="210" y1="206" x2="314" y2="206" stroke="#9aa0a8" stroke-width="6" stroke-dasharray="6 6"/>
   <!-- Flecha en arco subiendo piernas -->
   <path d="M308,186 Q304,134 274,98" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 16. Burpees (secuencia de 2 fases: plancha -> salto vertical)
 'burpees':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="40" y1="238" x2="360" y2="238" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Fase 1: Plancha izquierda -->
   <circle cx="176" cy="170" r="11" fill="#d5d8dc"/>
   <path d="M68,228 L164,180" stroke="#2a2d33" stroke-width="14"/>
   <path d="M68,228 L164,180" stroke="#d5d8dc" stroke-width="8"/>
   <path d="M158,184 L164,234" stroke="#2a2d33" stroke-width="9"/>
   <path d="M158,184 L164,234" stroke="#d5d8dc" stroke-width="5"/>
   <path d="M112,202 L144,188 L148,197 L116,211 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Flecha transición -->
   <path d="M190,156 Q216,136 238,144" stroke="#ff6a1a" stroke-width="3" marker-end="url(#arr)"/>
   <!-- Fase 2: Salto vertical derecha -->
   <circle cx="286" cy="92" r="12" fill="#d5d8dc"/>
   <path d="M274,110 L298,110 L294,162 L278,162 Z" fill="#d5d8dc"/>
   <path d="M278,134 L294,134 L294,158 L278,158 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Brazos arriba y piernas en el aire -->
   <path d="M274,112 L264,54 M298,112 L308,54" stroke="#2a2d33" stroke-width="9"/>
   <path d="M274,112 L264,54 M298,112 L308,54" stroke="#d5d8dc" stroke-width="5"/>
   <path d="M282,162 L276,210 M290,162 L296,210" stroke="#2a2d33" stroke-width="10"/>
   <path d="M282,162 L276,210 M290,162 L296,210" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Flecha salto vertical -->
   <path d="M332,164 L332,76" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`,

 // 17. Kettlebell swing (atleta balanceando pesa rusa al frente con bisagra de cadera)
 'kettlebell swing':`
  <g stroke="#2a2d33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   <line x1="55" y1="242" x2="345" y2="242" stroke="#d9d5ce" stroke-width="2"/>
   <!-- Atleta de perfil impulsando cadera -->
   <circle cx="164" cy="68" r="15" fill="#d5d8dc"/>
   <path d="M148,90 L176,90 L172,158 L142,158 Z" fill="#d5d8dc"/>
   <!-- Glúteos e isquiotibiales resaltados -->
   <path d="M138,144 Q128,162 142,184 Q156,174 152,146 Z" fill="#ff6a1a" stroke="#2a2d33" stroke-width="2"/>
   <!-- Piernas -->
   <path d="M154,158 L164,200 L156,240" stroke="#2a2d33" stroke-width="14"/>
   <path d="M154,158 L164,200 L156,240" stroke="#d5d8dc" stroke-width="8"/>
   <!-- Brazos extendidos al frente sosteniendo kettlebell -->
   <path d="M168,98 L254,116" stroke="#2a2d33" stroke-width="11"/>
   <path d="M168,98 L254,116" stroke="#d5d8dc" stroke-width="6"/>
   <!-- Kettlebell (pesa rusa con asa) -->
   <path d="M254,108 Q266,100 272,112" stroke="#2a2d33" stroke-width="4"/>
   <circle cx="276" cy="126" r="16" fill="#4b5059"/>
   <!-- Flecha de péndulo hacia arriba -->
   <path d="M240,192 Q284,182 296,144" stroke="#ff6a1a" stroke-width="3.5" marker-end="url(#arr)"/>
  </g>`
};

// Silueta anatómica genérica por zona muscular (para ejercicios personalizados escritos a mano sin dibujo específico)
function buildAreaSilhouetteSvg(areaId){
 const hl=k=>areaId===k?'#ff6a1a':'#d5d8dc';
 const body=`<g stroke="#2a2d33" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <!-- Figura frontal izquierda -->
  <circle cx="130" cy="48" r="14" fill="#d5d8dc"/>
  <path d="M104,70 L156,70 L148,144 L112,144 Z" fill="#d5d8dc"/>
  <!-- Pecho -->
  <path d="M108,76 L129,78 L129,98 Q114,100 108,92 Z" fill="${hl('pecho')}"/>
  <path d="M152,76 L131,78 L131,98 Q146,100 152,92 Z" fill="${hl('pecho')}"/>
  <!-- Abdomen -->
  <rect x="118" y="102" width="24" height="36" rx="4" fill="${hl('abdomen')}"/>
  <!-- Hombros -->
  <ellipse cx="100" cy="78" rx="9" ry="10" fill="${hl('hombros')}"/>
  <ellipse cx="160" cy="78" rx="9" ry="10" fill="${hl('hombros')}"/>
  <!-- Brazos -->
  <rect x="91" y="88" width="12" height="54" rx="5" fill="${hl('brazos')}"/>
  <rect x="157" y="88" width="12" height="54" rx="5" fill="${hl('brazos')}"/>
  <!-- Piernas -->
  <rect x="110" y="146" width="17" height="92" rx="7" fill="${hl('piernas')}"/>
  <rect x="133" y="146" width="17" height="92" rx="7" fill="${hl('piernas')}"/>

  <!-- Figura posterior derecha -->
  <circle cx="270" cy="48" r="14" fill="#d5d8dc"/>
  <path d="M244,70 L296,70 L288,144 L252,144 Z" fill="#d5d8dc"/>
  <!-- Espalda -->
  <path d="M248,74 L292,74 L282,126 L258,126 Z" fill="${hl('espalda')}"/>
  <!-- Hombros traseros -->
  <ellipse cx="240" cy="78" rx="9" ry="10" fill="${hl('hombros')}"/>
  <ellipse cx="300" cy="78" rx="9" ry="10" fill="${hl('hombros')}"/>
  <!-- Tríceps -->
  <rect x="231" y="88" width="12" height="54" rx="5" fill="${hl('brazos')}"/>
  <rect x="297" y="88" width="12" height="54" rx="5" fill="${hl('brazos')}"/>
  <!-- Glúteos y piernas posteriores -->
  <rect x="250" y="146" width="17" height="92" rx="7" fill="${hl('piernas')}"/>
  <rect x="273" y="146" width="17" height="92" rx="7" fill="${hl('piernas')}"/>
 </g>`;
 return wrapSvgDataUri(body);
}

function wrapSvgDataUri(inner,isLight){
 const bg=isLight?'#f5f3ef':'#1B1E24';
 const themed=isLight?inner:inner.replace(/#d4d8e2/gi,'#343A46').replace(/#e5e7eb/gi,'#2B303A').replace(/#4b5563/gi,'#9CA3AF').replace(/#374151/gi,'#CBD5E1');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="${bg}"/>${SVG_DEFS}${themed}</svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

function getExerciseSvgDiagram(key,areaId){
 const isLight=typeof getTheme==='function'&&getTheme()==='light';
 const cacheKey=(isLight?'L:':'D:')+(key||('area:'+areaId));
 if(EX_SVG_CACHE[cacheKey])return EX_SVG_CACHE[cacheKey];
 const scene=EX_SVG_SCENES[key];
 const uri=scene?wrapSvgDataUri(scene,isLight):buildAreaSilhouetteSvg(areaId||'pecho');
 const finalUri=scene?uri:(isLight?uri:wrapSvgDataUri(decodeURIComponent(uri.split(',')[1]).replace(/^<svg[^>]*><rect[^>]*>/,'').replace(/<\/svg>$/,'').replace(SVG_DEFS,''),false));
 EX_SVG_CACHE[cacheKey]=finalUri;
 return finalUri;
}
