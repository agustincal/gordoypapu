// ============================================================
// 02_Buscando_Placer.js  ·  LIVE/sketches/  (VERSIÓN VALIDADA — única en LIVE; los cambios se hacen en produccion y se copian acá)
// 14/12/2026 (ORDEN FINAL: los medios se mudaron a LIVE/medios/02_Buscando_Placer/ — sólo cambió la ruta, nada más)
// Copiado a LIVE el 08/12/2026 desde produccion/02_Buscando_Placer/sketches/02_Buscando_Placer_v13.js (v13, validada 07/12)
//   (la anterior de LIVE quedó en LIVE/sketches/trash/02_Buscando_Placer_v08.js)
// 09/12/2026: validada en PANTALLA VERTICAL (prueba produccion v16). El sketch no cambia: el cambio está en el
//   motor LIVE/arq/GP_02_Buscando_Placer__visual.js (LIVE-v3.16: recuadros e imágenes sin deformar) y en el
//   master (GP_M-LIVE_v17: dibuja esta canción en vertical y la gira para la pantalla)
// 07/12/2026 (v13, sobre v12): UNA SOLA LISTA DE ESTADOS, la que se usa (11). Se borraron ESTADOS_CANCION
//   (los 13 viejos del análisis de audio, sin usar), ESTADOS_PRUEBA y ESTADOS_CAPTURADOS: sus estados quedaron
//   escritos uno por uno en ESTADOS, en el mismo orden y con los mismos valores (1–3 capturados, 4–10 los de
//   prueba, 11 = como el 1). Lo que se edite en ESTADOS es lo que se ve.
//   La fila 6 dispara SIEMPRE un recuadro nuevo con cada nota (además del eco), en toda la canción. Ya no usa
//   el pad N38 (queda libre). También se sacó el N48 (disparo automático a tempo).
// 07/12/2026 (v12, sobre v11): imágenes de SEQUENCE03 (33). Son copias numeradas 01–33 (JPG, lado máx. 1024)
//   de assets/sequence03, en produccion/02_Buscando_Placer/assets/sequence03 (de qué original sale cada una:
//   _origen.txt en esa carpeta). Para volver: IMAGENES = IMAGENES_02.
// 07/12/2026 (v11, sobre v10): 11 estados (la banda manda 11 notas 60): el estado 11 es una copia del 1.
//   El estado 1 queda en NEGRO: la pantalla se prende al entrar el 2 (prenderEn: 2, GP_estados v1.11).
// 07/12/2026 (v10, sobre v09): la fila 5 (textura) con giro de color mucho más fuerte (TONOS_5).
// 07/12/2026 (v09, sobre la de LIVE del 03/12 — con los 3 estados capturados): CANALES según el ensayo del 06/12.
//   La FILA 6 (eco) pasa del canal 2 (llegó vacío) al CANAL 7 (melodía), rango 74–86 (el 06/12 llegó 76–84).
//   Sigue muteada de base y la abren los mismos estados (el control se sigue llamando muteCanal2 = M6).
//   FILA 5 (canal 9, color): giro de color MUCHO más fuerte — cada nota tiene su propio giro grande
//   (TONOS_5, de 70° a 290°; antes el 60, la nota que más suena, giraba sólo ~10°) y SIGUE LA NOTA LARGA: el color
//   se mantiene mientras suena la textura y vuelve al original 0.4 s después de soltarla (antes: 1.5 s fijos
//   después de que empezaba la nota). Sin tocar el motor.
//   Todo lo demás igual. Se prueba desde el master (PRUEBAS) sin pasar a LIVE.
// 03/12/2026 (v08, sobre la v07 de LIVE): la fuente vuelve a IMÁGENES (MODO_FUENTE = 'imagen', sequence02).
//   Los videos siguen disponibles: MODO_FUENTE = 'video'. Todo lo demás igual a la v07.
// Hecho el 26/11/2026 a partir de LIVE/sketches/02_Buscando_Placer.js (la validada del 04/11).
// Usa los mismos scripts de LIVE/arq (el motor no cambia: todo lo nuevo está en este sketch).
// 26/11/2026 (v06): N48 = disparo automático a tempo (recuadros como la fila 8, a AUTO.bpm) ·
//                   N38 = la fila 6 además del eco dispara un recuadro nuevo del collage
// 30/11/2026 (v07, sobre v06): fuente = VIDEOS (videos01, 20 clips) en vez de imágenes. Con el editor
//                   de Hydra local los videos cargan rápido (antes, desde GitHub, era lento). El resto igual a v06.
//                   + el reloj del N48 se anota en GP.master.alSalir: al pasar a otra canción se frena (master v04)
//                   + los 61 videos de assets/videos01 (antes: los 20 de produccion/02_Buscando_Placer/assets/videos01)
// Canción: 02_Buscando_Placer (Gordo y Papu) · Fase 3
// Rol: sketch de la canción — sólo configuración, estados y ruteo.
//      El motor de esta copia vive en produccion/02_Buscando_Placer/arq/GP_02_Buscando_Placer__visual.js (v3.4).
//      GP_midi, GP_tools y GP_estados se cargan de LIVE/arq, como siempre.
//      LIVE (sketch v02 + motor v3.0) no se toca hasta aprobar esta copia.
// Actualizado: 16/10/2026 (v01: primera versión LIVE. Los 13 estados son los
//              de produccion/02_Buscando_Placer_v03, pasados al formato nuevo)
//              20/10/2026: imágenes de assets/sequence02, 30 JPG numerados (IMAGENES_02); la 01 queda como IMAGENES_01
//              23/10/2026 (v02, después del ensayo del 22/10): el canal 9 pasa a la fila 5 (el 3 nunca llegó).
//              De base sólo dispara el canal 1 (bajo); 10, 2 y 9 quedan muteados hasta darles su propio efecto.
//              23/10/2026 (v04, producción, sobre LIVE v02): versiones por fader (botones 64-71) ·
//              imán ↔ mala señal (imán F7, mala señal F5) · F8 feedback · canal 2 / fila 6 = invertir ·
//              canal 9 / fila 5 = color · pixelado con curva pareja
//              23/10/2026 (motor v3.2): el imán es sólo F7, siempre activo; N12 queda libre
//              23/10/2026 (motor v3.3): F3 V2 = mosaico (fader: 0 nada → 1 hexágono)
//              23/10/2026: 7 estados de prueba (ESTADOS_PRUEBA) para el ensayo de 3:48; los 13 de la canción
//              quedan en ESTADOS_CANCION. Canales 2 y 9 muteados de base; se abren en las partes donde entran.
//              24/10/2026 (v05, motor v3.4): duración por nota — la aparición sigue a la nota sostenida y
//              termina según el ritmo · barrido según el ritmo · F6 con versiones de aparición (zoom / abre /
//              tele) · el golpe dura mientras suena la nota · F8 frena en silencio. LIVE sigue en v04.
//              24/10/2026 (motor v3.5): canal 2 / fila 6 = tirón de glitch (ya no invierte) · la mala señal
//              (vhs, rueda) no reacciona a los disparos del bajo
//              24/10/2026 (motor v3.6): F5 vhs y rueda rehechos con las referencias de TV / VHS
//              24/10/2026 (motor v3.7): F5 V1 saltos · V2 ondas que bajan · V3 rueda más lenta
//              25/10/2026 (motor v3.9): N18 = el collage se apaga hacia negro (1 s tocando, 0.3 s en silencio)
//              25/10/2026 (motor v3.10): recuadros negros (recuadrosNegros: base 0, cada estado pone el suyo)
//              25/10/2026: estados de prueba con lo nuevo — apagado (N18) en 2, 6 y 7 · negros por estado ·
//              intro con vhs suave (sin saltos) · saltos de F5 V1 en el 3 y el 7
//              26/10/2026 (motor v3.11, GP_midi v1.10): pads de 4 estados — N18 apagado (0 nada · 1 suave ·
//              2 normal · 3 extremo) · N28 recuadros negros (0 · 15 · 30 · 50 %). Shift + pad = atrás
//              26/10/2026 (motor v3.12): F6 sigue la duración del toque — al soltar, el recuadro queda del
//              tamaño al que llegó (aparicionQueda) · aparicionLarga 1.8 → 0.4 s
//              26/10/2026: el canal 2 / fila 6 deja de dar el tirón de glitch (queda sin efecto, para probar
//              otra idea: nota que tiembla, con eco). El tirón sigue en el motor: V.tiron(on, clave)
//              26/10/2026 (motor v3.13): canal 2 / fila 6 = ECO — recuadro con la imagen invertida que tiembla
//              y se repite 6 veces cada corchea (ecoMs 275 = 109 BPM), cada vez más oscuro
// ============================================================

// ---- carga de scripts ----
// 'main' = ensayo: trae lo último que subiste, directo de GitHub (sin purgar).
//          Después de cada push: recargá Hydra y volvé a evaluar.
// Para el show: pegá el hash completo del commit probado
//          (GitHub Desktop → History → clic derecho → Copy SHA).
const GP_SHA = 'main'

const cargarGP = async (ruta) => {
  if (GP_SHA !== 'main') {
    await loadScript(`https://cdn.jsdelivr.net/gh/agustincal/gordoypapu@${GP_SHA}/${ruta}`)
    return
  }
  const url = `https://raw.githubusercontent.com/agustincal/gordoypapu/main/${ruta}?t=${Date.now()}`
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`no encontré ${ruta} (${res.status})`)
  ;(0, eval)(await res.text())
}

await cargarGP('LIVE/arq/GP_midi.js')                        // Akai: faders, botones, filas, LEDs, FMASTER fundido
await cargarGP('LIVE/arq/GP_tools.js')                       // SÓLO ENSAYO: grabador (89), panel, reproductor → en el show, borrá esta línea
await cargarGP('LIVE/arq/GP_estados.js')                     // estados: cada nota del canal 16 pasa al siguiente
await cargarGP('LIVE/arq/GP_02_Buscando_Placer__visual.js')  // motor de Buscando Placer

if (GP.tools) { GP.tools.init({ cancion: '02_Buscando_Placer' }); GP.tools.panel() }
await GP.midi.start()

const V = GP.buscandoPlacer


// ============================================================
// IMÁGENES / VIDEOS
// ============================================================
const MODO_FUENTE = 'imagen'   // 'imagen' | 'video'  (v08: vuelve a imágenes)

// del mismo lugar que el código: 'main' = lo último · hash = ese commit
const ASSETS = GP_SHA === 'main'
  ? 'https://raw.githubusercontent.com/agustincal/gordoypapu/main/LIVE/medios/02_Buscando_Placer/'
  : `https://cdn.jsdelivr.net/gh/agustincal/gordoypapu@${GP_SHA}/LIVE/medios/02_Buscando_Placer/`

const IMAGENES_01 = ['01', '02', '03', '04', '05', '06'].map(n => `${ASSETS}sequence01/${n}.jpg`)

// sequence02: 30 JPG numerados 01-30 (lado máx. 1024) en produccion/.../assets/sequence02
const IMAGENES_02 = Array.from({ length: 30 }, (_, i) => `${ASSETS}sequence02/${String(i + 1).padStart(2, '0')}.jpg`)

// v12: sequence03: 33 JPG numerados 01-33 (lado máx. 1024) en produccion/.../assets/sequence03
const IMAGENES_03 = Array.from({ length: 33 }, (_, i) => `${ASSETS}${String(i + 1).padStart(2, '0')}.jpg`)
// 14/12: en LIVE/medios sólo están las 33 de sequence03 (las 01, 02 y los videos quedaron en el backup)
const IMAGENES = IMAGENES_03   // ← v12 · IMAGENES_02 = la de antes · IMAGENES_01 = la primera
// los 61 videos de assets/videos01 (la carpeta general del repo, no la de produccion, que tiene 20)
const VIDEOS_CARPETA = ASSETS.replace('produccion/02_Buscando_Placer/assets/', 'assets/videos01/')
const VIDEOS = Array.from({ length: 61 }, (_, i) => `${VIDEOS_CARPETA}Kim_chi_fied_rice_${String(i + 1).padStart(2, '0')}.mp4`)

V.medios({
  urls: MODO_FUENTE === 'video' ? VIDEOS : IMAGENES,
  modo: MODO_FUENTE,
  fuente: s1,
  aspecto: MODO_FUENTE === 'video' ? 720 / 1280 : 1,   // alto / ancho del material
})


// ============================================================
// BASE — cómo se ve la canción cuando ningún estado dice otra cosa.
// Faders de 0 a 1. Se puede cambiar en vivo: V.C.colorBase = 0.3 + Ctrl+Enter
// ============================================================
V.init({
  // faders
  jitter: 0,           // F1: distorsión / temblor del recuadro
  pixelado: 0.05,      // F2: pixelado. Fuerte: alto sólo en 1-2 momentos de la canción (curva nueva: revisar los estados 8 y 12)
  marco: 0,            // F3: tamaño del marco del recuadro (V2: además, mosaico en toda la pantalla: 0 nada → 1 hexágono)
  tinte: 0,            // F4: cuánto tiñe el color
  malaSenal: 0,        // F5: mala señal de TV (por defecto se toca a mano)
  zoom: 0,             // F6: zoom del contenido (en V1, cada recuadro aparece con este zoom)
  iman: 0,             // F7: imán con la voz (siempre activo: el fader en 0 lo apaga)
  feedback: 0,         // F8: feedback sobre el collage (V1 túnel · V2 giro · V3 sandin)

  // toggles
  usaBarrido: false,   // N11: el recuadro entra barriendo
  siguenRitmo: false,  // N13: jitter y mala señal laten con los recuadros
  apagaFondo: 0,       // N18 (4 estados): el collage se apaga hacia negro — 0 nada · 1 suave · 2 normal · 3 extremo
                       //   (en silencio, también el último recuadro). Tiempos de cada nivel: fondoNiveles en el motor
  negros: 0,           // N28 (4 estados): recuadros negros — 0 ninguno · 1 15 % · 2 30 % · 3 50 % (negrosNiveles)

  colorBase: 0,        // color de la rueda (0 a 1); cada recuadro toma uno de su tríada

  rafagaCantidad: 3,   // recuadros seguidos al cambiar de estado (nunca negros)
  tiron: 0.02,         // fuerza del tirón de glitch del canal 2 / la fila 6 (anda aunque F5 esté en 0)
  tironCaida: 0.3,     // segundos que tarda en apagarse después de cada nota
  ecoMs: 275,             // canal 2: tiempo del eco (corchea a 109 BPM)
  ecoRepeticiones: 12,     // canal 2: repeticiones del eco
  ecoCaida: 0.62,         // brillo de cada repetición respecto de la anterior (más chico = se apaga más rápido)
  ecoAchica: 0.06,        // cuánto se achica en cada repetición
  ecoCorre: 0.03,         // cuánto se corre en cada repetición
  ecoTamano: [0.45, 0.6], // ancho y alto del recuadro, al azar entre estos dos
  ecoTiembla: 0.108,      // fuerza del temblor
  ecoDestello: 0.5,       // cada repetición se ve esta fracción del tiempo del eco

  // duración por nota (idea de Fluorescente)
  aparicionLarga: 0.4, // s que tarda en abrirse del todo un recuadro mientras la nota se sostiene
  aparicionQueda: true, // al soltar la nota el recuadro se queda del tamaño al que llegó (false = termina de abrirse)
  aparicionPiso: 0.1,  // lo mínimo que se abre (notas muy cortas)
  aparicionRitmo: 0.25, // al soltar, la aparición termina en esta fracción del tiempo entre disparos
  barridoRitmo: 0.8,   // el barrido dura esta fracción del tiempo entre disparos (como mucho barridoDur)
  silencio: 0.6,       // s sin notas = silencio: el feedback (F8) frena…
  caidaSilencio: 1.5,  // …en este tiempo, y vuelve con la próxima nota
  color9: 1,           // v09: el giro de cada nota lo da TONOS_5 (abajo); 1 = como está ahí (antes 0.6)
  color9Suelta: 0.4,   // v09: s después de soltar la nota para volver al color original (antes 1.5)
  micPiso: 0.5,        // el mic no hace nada por debajo de esto
  mostrarMic: true,
})


// ============================================================
// CONTROLES — qué hay en la consola en esta canción.
// Mismo nombre que en V.init: los estados usan estos nombres.
// ============================================================
const CONTROLES = {
  jitter:      'F1',
  pixelado:    'F2',
  marco:       'F3',
  tinte:       'F4',
  malaSenal:   'F5',   // antes F7
  zoom:        'F6',
  iman:        'F7',   // antes F5
  feedback:    'F8',
  // versiones: el botón redondo arriba de cada fader pasa a la siguiente (V1 → V2 → V3)
  verJitter:    'V1',  // F1: temblor · rasgado · franjas
  verPixelado:  'V2',  // F2: pixelado · bloques · poster
  verMarco:     'V3',  // F3: marco · marco + mosaico
  verTinte:     'V4',  // F4: tríada · tono · canales
  verMalaSenal: 'V5',  // F5: banda · vhs (colores corridos, ondas, tracking) · rueda (rueda + interferencia)
  verFeedback:  'V8',  // F8: túnel · giro · sandin
  verAparicion: 'V6',  // F6: cómo aparece cada recuadro — zoom del contenido · el marco se abre · desde una línea (tele)
  usaBarrido:  'N11',
  siguenRitmo: 'N13',
  apagaFondo:  'N18',  // 4 estados
  negros:      'N28',  // 4 estados
  // mutes por fila (true = muteado): un canal muteado no hace nada (los pads a mano siguen andando)
  muteCanal1:  'M8',
  muteCanal10: 'M7',
  muteCanal2:  'M6',
  muteCanal9:  'M5',
}

// base de los mutes: los recuadros los dispara sólo el canal 1 (bajo); el bombo queda muteado.
// El canal 2 (tirón de glitch) y el 9 (color) quedan muteados de base: cada estado los abre donde entran
// ({ ..., muteCanal2: false } = en ese estado el teclado da el tirón).
// En vivo: 83 / 84 / 85 los prenden o apagan hasta el próximo cambio de estado.
const BASE_CANALES = { muteCanal1: false, muteCanal10: true, muteCanal2: true, muteCanal9: true }


// ============================================================
// ESTADOS — cada nota del canal 16 pasa al siguiente (v13: una sola lista, la que se usa).
// Cada estado anota sólo lo que cambia respecto de la BASE.
//   como: N   → arranca del estado N y le cambia lo que anota
//   fundido   → segundos que tarda en llegar (si no se anota: 0.3)
// GP.estados.tabla() los muestra todos. El estado 1 está en negro (prenderEn: 2): se prende con el 2.
// ============================================================
const ESTADOS = [
  /*  1 */ { nombre: '1 · (negro: prenderEn 2)', jitter: 0.37, pixelado: 1, marco: 1, tinte: 0.95, malaSenal: 1, zoom: 0.82, feedback: 0.46, verMalaSenal: 1, verFeedback: 2, verAparicion: 2, negros: 1, colorBase: 0.08 },
  /*  2 */ { nombre: '2 · capturado 03/12', pixelado: 0, feedback: 0.00, verMalaSenal: 1, verFeedback: 2, verAparicion: 2, negros: 1, colorBase: 0.08 },
  /*  3 */ { nombre: '3 · taki taki',jitter: 0.18, pixelado: 0, marco: 0.76, iman: 0.07, verJitter: 2, verMalaSenal: 1, verFeedback: 1, verAparicion: 2, negros: 1, colorBase: 0.08 },
  /*  4 */ { nombre: '4 · pulso', jitter: 0.31, pixelado: 0.67, marco: 0.29, verJitter: 1, verMalaSenal: 1, verAparicion: 2, siguenRitmo: true, apagaFondo: 1 },
  /*  5 */ { nombre: '5 · barridos', marco: 0.30, zoom: 0.24, iman: 0.18, feedback: 0.01, verMalaSenal: 1, verFeedback: 2, verAparicion: 2, usaBarrido: true, apagaFondo: 2, muteCanal1: true, colorBase: 0.08 },
  /*  6 */ { nombre: '6 · glitch', jitter: 0.84, marco: 0.30, malaSenal: 0.68, zoom: 0.24, iman: 0.18, feedback: 0.01, verMalaSenal: 2, verFeedback: 2, verAparicion: 2, usaBarrido: true, apagaFondo: 2, negros: 2, colorBase: 0.08 },
  /*  7 */ { nombre: '7 · notas largas: color + mosaico (F3 V2) + sandin (F8 V3) + aparición tele (F6 V3)', muteCanal9: false,
            marco: 0.1, verMarco: 1, zoom: 0.2, verAparicion: 2, feedback: 0.0, verFeedback: 1, colorBase: 0.40, fundido: 4,
            negros: 1 },
  /*  8 */ { nombre: '8 · respiro', jitter: 0.60, pixelado: 0.55, marco: 0.59, tinte: 0.30, malaSenal: 0.61, iman: 0.50, feedback: 0.87, verJitter: 1, verMalaSenal: 2, usaBarrido: true, apagaFondo: 1, negros: 1, muteCanal2: false, muteCanal9: false, colorBase: 0.55 },
  /*  9 */ { nombre: '9 · invierte', jitter: 0.10, pixelado: 0.40, marco: 0.40, tinte: 0.50, verPixelado: 2, verTinte: 1, verAparicion: 1, apagaFondo: 2, negros: 3, colorBase: 0.70 },
  /* 10 */ { nombre: '10 · cierre: giro (F8 V2) + pixelado fuerte + saltos (F5 V1) + apagado + negros',
            marco: 0.5, tinte: 0.2, malaSenal: 0.15, pixelado: 0.75, feedback: 0.35, verFeedback: 1, colorBase: 0.85,
            apagaFondo: 2, negros: 3 },
  /* 11 */ { como: 1, nombre: '11 · copia del 1' },
]


// ============================================================
// AKAI — mapa LIVE (mismo orden de canales que las otras canciones)
//   fila 8 → canal 1 (bajo). Es el que dispara los recuadros. Mute: botón 82
//   fila 7 → canal 10 (bombo, una nota por negra). De base muteado. Mute: botón 83
//   fila 6 → canal 2 (teclado distorsionado, nota que tiembla con eco): cada nota = recuadro con la imagen
//            invertida que tiembla y se repite como eco (6 veces, cada corchea). Mute: botón 84
//            pads de la fila 6 a mano: lo mismo
//   fila 5 → canal 9 (notas largas): cada nota gira el color de toda la imagen. Mute: botón 85
//            pads de la fila 5 a mano: cada pad es un color
//   fila 6: además del eco, cada nota dispara SIEMPRE un recuadro nuevo del collage (v13; antes con N38, que queda libre)
//   Filas 8 y 7: cada nota de un canal activo = un recuadro nuevo. Cualquier pad a mano = un recuadro.
//   Mientras la nota (o el pad) se sostiene, el recuadro se sigue abriendo; al soltar termina según el ritmo
//   (y si estaba barriendo, cae en su lugar).
//   N11 / N13 = barrido / jitter y mala señal laten con los recuadros (N12 libre: el imán es sólo F7)
//   N18 (4 estados) = el collage se apaga hacia negro: 0 nada · 1 suave · 2 normal · 3 extremo
//   N28 (4 estados) = recuadros negros: 0 ninguno · 1 15 % · 2 30 % · 3 50 %
//   pads de estados: cada toque pasa al siguiente · Shift + pad = anterior
//   (LED: verde = 0 · verde parpadeo = 1 · amarillo parpadeo = 2 · rojo parpadeo = 3)
//   F1 jitter · F2 pixelado · F3 marco · F4 tinte · F5 mala señal · F6 zoom · F7 imán · F8 feedback
//   Botones redondos 64-71 (arriba de cada fader) = versión del efecto (F1, F2, F3, F4, F5, F6 aparición, F8)
//   87 / 88 = estado anterior / siguiente (ensayo o emergencia)
//   89 = grabador (GP_tools) · FMASTER = fundido a negro
// ============================================================
GP.midi.buttons({ N11: 'toggle', N13: 'toggle', N18: 4, N28: 4 })   // v13: N38 y N48 ya no se usan
GP.midi.versiones({ F1: 3, F2: 3, F3: 2, F4: 3, F5: 3, F6: 3, F8: 3 })   // igual que V.CUANTAS del motor
GP.midi.filas({
  8: { canal: 1, rango: [26, 61] },
  7: { canal: 10, pulso: 'vuelta' },
  6: { canal: 7, rango: [74, 86] },   // v09: melodía → eco (antes canal 2, 60–72)
  5: { canal: 9, notas: [59, 60, 62, 64, 69, 71] },
})

// los estados van después de V.init, de los botones y de las filas
GP.estados.init({
  cancion: '02_Buscando_Placer',
  prenderEn: 2,                    // v11: el estado 1 en negro, se prende con el 2 (GP_estados v1.11)
  destino: V.C,
  base: BASE_CANALES,
  controles: CONTROLES,
  estados: ESTADOS,
  alEntrar: () => V.rafaga(),      // cada estado nuevo arranca con una ráfaga de recuadros
})

// v09: mientras una nota de la fila 5 sigue sonando, el color se sostiene (la última que entró manda)
const sostenidas5 = window._bpSostenidas5 = window._bpSostenidas5 || new Map()
sostenidas5.clear()
// v09: giro de color de cada pad de la fila 5 (1 = vuelta entera · 0.5 = color opuesto).
//   Notas del canal 9: 59 → pad 1 · 60 → pad 2 · 62 → 3 · 64 → 4 · 69 → 5 · 71 → 6
const TONOS_5 = [0.5, 0.33, 0.67, 0.2, 0.8, 0.42, 0.58, 0.9]
const color5 = (columna) => V.color9((TONOS_5[columna] ?? 0.5) * 14)   // el motor hace columna / 7 × 0.5
GP.midi.alDisparo(({ fila, columna, nota, on, origen }) => {
  if (fila === 6) {                                             // canal 2 o pads de la fila 6: eco
    V.eco(on, origen === 'akai' ? `pad${columna}` : `n${nota}`)
    // además, siempre un recuadro nuevo del collage (sigue a la nota como la fila 8) — v13: sin N38
    const clave6 = origen === 'akai' ? `pad6.${columna}` : `f6.${nota}`
    if (on) V.disparar(clave6)
    else if (!on) V.soltar(clave6)
    return
  }
  if (fila === 5) {                                             // canal 9 o pads de la fila 5: color
    const clave5 = origen === 'akai' ? `pad${columna}` : `n${nota}`
    if (on) { sostenidas5.set(clave5, { columna, t: performance.now() }); color5(columna) }
    else sostenidas5.delete(clave5)                               // v09: al soltar, vuelve en color9Suelta s
    return
  }
  // filas 8 y 7: recuadros. La clave identifica la nota (o el pad) para saber cuándo se suelta
  const clave = origen === 'akai' ? `pad${fila}.${columna}` : `f${fila}.${nota}`
  if (on) V.disparar(clave)
  else V.soltar(clave)
})


// v13: sin N48 (el disparo automático a tempo se sacó). Si quedó un reloj de antes, se frena.
if (window._bpAuto) { clearTimeout(window._bpAuto); window._bpAuto = null }


// ============================================================
// RENDER
// ============================================================
// v09: color de la fila 5 sostenido (ver sostenidas5, arriba)
update = () => {
  if (sostenidas5.size) {
    const ahora = performance.now()
    let ultima = null
    for (const [k, v] of sostenidas5) {
      if (ahora - v.t > 20000) { sostenidas5.delete(k); continue }   // seguridad: si no llegó el note off
      if (!ultima || v.t > ultima.t) ultima = v
    }
    if (ultima) color5(ultima.columna)
  }
  V.update()
}

V.salida(o0, o1)
render(o1)
