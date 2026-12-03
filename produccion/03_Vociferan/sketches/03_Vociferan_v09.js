// ============================================================
// 03_Vociferan_v09.js  ·  produccion/03_Vociferan/sketches/
// 03/12/2026 (v09, sobre la de LIVE del 04/11): MAPA DE CANALES NUEVO, moviendo las FUNCIONES para que
//   se vea igual que antes. Los 13 estados NO cambian.
//     fila 8 · canal 1 bajo      → muteada de base (sin efecto todavía) · a mano: los disparos (antes fila 6)
//     fila 7 · canal 10 arpegio  → muteada de base (sin efecto todavía) · a mano: paleta y escenas (antes fila 5)
//     fila 6 · canal 2 melodías  → CÍRCULOS (antes fila 8, mismo rango 45-84)
//     fila 5 · clock + mano      → BATERÍA: bombo (strobe, latido, cambio) y caja (antes fila 7, canal 10)
//   El bombo y la caja salen del clock del DAW (compás de rock: bombo 1 y 3, caja 2 y 4).
//   88 ya no calibra el mic (el mic está apagado): queda sólo como estado anterior.
//   Manual en pantalla propio (Shift, 2.º paso).
// Canción: 03_Vociferan (Gordo y Papu) · Fase 3
// Rol: sketch de la canción — sólo configuración, estados y ruteo.
//      Usa GP_midi / GP_tools / GP_estados de LIVE/arq y el motor de desarrollo
//      produccion/03_Vociferan/arquitectura/GP_03_Vociferan__visual_v3.js (círculos + escenas).
//      La versión de LIVE (03_Vociferan_v01 + visual v2.0) no se toca.
// Actualizado: 17/10/2026 (v03: fusión por umbral — círculos y escenas se recortan
//              entre sí con bordes duros; el mic deforma el contorno; puerta de ruido.
//              Formas con paleta propia cyan/celeste/azul; F7 voz en la forma;
//              F8 tono de las formas; grilla de lente cuadrado → triángulo → círculo;
//              v3.4: color por familias (F8 elige por zonas); anillos sueltos
//              (V1: ninguno / algunos / muchos); F7 = vibración general del mic)
//              v3.5: degradado de una franja en círculos y formas; anillos sólo en
//              las formas de James (los círculos vuelven a su hueco original))
//              v3.6: vibración del mic muteada (micMute); N13 = blanco y negro puro
//              v3.7 (04/11/2026): la escena va sola en o1 → al cambiar de escena sólo
//              se recompila ella; telón corto (telon) en vez del golpe largo
//              v3.8: cambio seco por defecto (telon: false); sale de fase3/ a sketches/
//              v3.9 (04/11/2026): bordes duros sin pixelar (bordePx, suavidadEscena);
//              la franja no llega al negro (pisoFranja) y puede ir en escalones (pasosFranja)
//              Base: v02 (escenas de James, 13 estados del análisis del audio).
// ============================================================
//
// Ensayo sin músicos: en el panel de GP_tools cargá
//   midi  → produccion/03_Vociferan/ensayo/03_Vociferan_ensayo_interpretado_midi.json
//   audio → Vociferan_-_MST_V3.wav
// y antes de dar ▶: GP.estados.reiniciar() en la consola.
// Cuando esté aprobada: el motor pasa a LIVE/arq como GP_03_Vociferan__visual_v3.js
// y este sketch a LIVE/sketches como 03_Vociferan_v02.js (cambiando la ruta de abajo).
// Para comparar con la v3.0 en vivo: V.C.fusion = 'encima' (y 'xor' para volver).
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

await cargarGP('LIVE/arq/GP_midi.js')                  // Akai: faders, botones, filas, LEDs, FMASTER fundido
await cargarGP('LIVE/arq/GP_tools.js')                 // SÓLO ENSAYO: grabador (89), panel, reproductor → en el show, borrá esta línea
await cargarGP('LIVE/arq/GP_estados.js')               // estados: cada nota del canal 16 pasa al siguiente
await cargarGP('LIVE/arq/GP_03_Vociferan__visual.js')  // motor: círculos + escenas

if (GP.tools) { GP.tools.init({ cancion: '03_Vociferan' }); GP.tools.panel() }
await GP.midi.start()

const V = GP.vociferan


// ============================================================
// BASE — cómo se ve la canción cuando ningún estado dice otra cosa.
// Se puede cambiar en vivo: V.C.release = 2 + Ctrl+Enter
// (dura hasta el próximo estado que anote ese valor)
// ============================================================
V.init({
  escena: 'circulos',     // 'circulos' | 'morfo' | 'iris' | 'corte' | 'anidado' | 'lente'

  // ---- círculos (la Vociferan de siempre) ----
  // tamaño según la nota: grave = grande, agudo = chico (rango sacado del audio)
  notaGrave: 45, notaAguda: 84,
  radioGrave: 0.32, radioAgudo: 0.07,
  borde: 0.07,
  hue: 20, hueVar: 8, sat: 1,
  // ---- color por familias: un tono principal (formas) + dos vecinos (círculos) ----
  familias: [20, 195, 340, 215, 40, 180],   // naranja, celeste, rosa, azul, ámbar, cyan
  vecinos: 25,                       // grados entre el tono principal y sus dos vecinos
  familia: 0,                        // familia de arranque; cada cambio de escena pasa a la siguiente
  tonoFormas: 0,                     // F8 · elige la familia por zonas (6 tramos = 6 familias)
  satFormas: 1,
  entrada: 0.35, entradas: [0.15, 0.35, 0.8], radioAkai: 0.22,
  mantener: 0.5, release: 1.2, huecoAlIrse: 0.8,
  escapeProb: 0.12, escapeDir: 1,
  golpeDur: 0.4, golpeRadio: 1.3, golpeLuz: 1.8,
  fluct: 0.25, fluctVel: 3,
  vibracion: 0.5,                    // F7 · volumen de toda la vibración del mic (0 = nada · 0.5 = normal · 1 = mucho)
  micMute: true,                     // POR AHORA: vibración del mic apagada en todos los estados (false para volver a usarla)
  micPos: 0.06, micLuz: 0.5, micTam: 0.25,   // sacudón, parpadeo y latido (a vibración 0.5)
  vibSuave: 0.35,                    // temblor suavizado (más chico = más orgánico · 1 = crudo)
  micUmbral: 0.15, micRodilla: 0.1,  // puerta de ruido: sonidos bajos no hacen nada (subilo si vibra con la sala)
  micBorde: 0.05, micRuido: 4,       // deformación del contorno (a vibración 0.5) · tamaño de las ondas
  barridoFuerza: 0.8, barridoVel: 4, multicolor: 0.7,   // la voz hace correr la franja · multicolor: cuánto se separan los tonos en la franja (0.2 = casi monocromo)
  degradado: 0.6,                    // franja de degradado en los círculos, siempre (0 = color plano)
  degradadoFormas: 0.75,             // lo mismo en las formas de las escenas
  anchoFranja: 1.6,                  // franjas a lo ancho de la pantalla en las formas (más = más angosta)
  pisoFranja: 0.25,                  // la franja nunca baja de esta luz (0 = llega al negro y parece borde blando)
  pasosFranja: 0,                    // 0 = degradado continuo · 3 = franja en 3 escalones de color
  mostrarMic: true,
  tamano: 0.35,                      // F1 · círculos y formas (0.5 = normal)
  direccion: 0,                      // F2 · de dónde entran los círculos
  tamanoMax: 1.15, giroMax: 90,
  strobe: false,                     // N11 · strobe rojo con cada bombo (ojo fotosensibilidad)
  flashDur: 0.045,

  // ---- fusión: cómo se juntan los círculos y las escenas ----
  fusion: 'xor',                     // 'xor' se recortan · 'union' se funden · 'encima' como la v02
  suavidad: 0.004,                   // borde del umbral en los modos 'encima' y 'union'
  bordePx: 1,                        // borde de círculos y golpes en píxeles (0.5 = más seco · 3 = blando)
  suavidadEscena: 0.3,               // borde de las formas (0.3 ≈ 1 píxel · 0.01 = serruchado)
  desplazar: 0.25,                   // cuánto empujan los círculos a la escena
  contorno: 1,                       // V1 · anillos en las formas de James: 0 = ninguno · 1 = algunos · 2 = muchos
  probAnillos: [0, 0.35, 0.7],       // qué parte de las formas nace como anillo
  grosorAnillo: 0.6,                 // hueco del anillo (0.6 = grueso · 0.8 = fino)

  // ---- escenas nuevas ----
  cambio: 'bombo',                   // quién pasa a la forma siguiente: 'bombo' | 'caja' | 'melodia' | 'ninguna'
  golpe: 'bombo',                    // quién hace latir las formas
  formas: 'todas',                   // 'todas' (triángulo, cuadrado, círculo) | 'circulo'
  separacion: 0.25,                  // segundos mínimos entre dos cambios
  tiempo: 0.5,                       // F3 · duración de las transiciones (0 = seco)
  giro: 0.5,                         // F4 · cuánto giran las formas
  latido: 0.5,                       // F5 · cuánto laten
  circulos: 0.5,                     // F6 · tamaño de los círculos del canal 1 en las escenas nuevas (0 = no · 0.5 = normal)
  quieto: false,                     // N12 · congela las formas
  byn: false,                        // N13 · blanco y negro puro, sin grises
  umbralByn: 0.04,                   // desde qué luz cuenta como blanco
  telon: false,                      // cambio de escena seco · true = telón corto del color de la familia
  telonEntrada: 0.05, telonSalida: 0.15,   // segundos en tapar · en destapar
  golpeAlCambiar: false,             // true = el golpe central largo de antes (~2 s) en vez del telón
  derivaLente: 0.015,
  formaGrilla: 'morfo',               // grilla de lente: 'morfo' (cuadrado → triángulo → círculo) | 'cuadrado' | 'circulo'
  velGrilla: 0.25, tamGrilla: 0.42,

  demo: false,                       // true = notas falsas para probar sin MIDI

  // ---- v09: mutes de base (los estados los pueden abrir con muteBajo: false, etc.) ----
  muteBajo: true,                    // fila 8 · canal 1 · todavía sin función
  muteArpegio: true,                 // fila 7 · canal 10 · todavía sin función
  muteMelodias: false,               // fila 6 · canal 2 · círculos
  muteBateria: false,                // fila 5 · batería del clock

  // ---- v09: batería desde el clock (cada carácter = una negra · 'x' golpe · '.' nada) ----
  //   4 = un compás · 16 = una frase de 4 compases. Cuenta desde el Start del DAW.
  ritmoBombo: 'x.x.',                // bombo en 1 y 3 → strobe (si está prendido), latido, cambio de forma
  ritmoCaja:  '.x.x',                // caja en 2 y 4 → cambio de forma en los estados con cambio: 'caja'
})


// ============================================================
// CONTROLES — qué hay en la consola en esta canción.
// Mismo nombre que en V.init: los estados usan estos nombres.
// ============================================================
const CONTROLES = {
  tamano:    'F1',
  direccion: 'F2',
  tiempo:    'F3',
  giro:      'F4',
  latido:    'F5',
  circulos:  'F6',
  vibracion: 'F7',
  tonoFormas: 'F8',
  contorno:  'V1',     // botón de abajo de F1: anillos ninguno → algunos → muchos
  strobe:    'N11',
  quieto:    'N12',
  byn:       'N13',
  muteBajo:     'M8',   // canal 1 · bajo
  muteArpegio:  'M7',   // canal 10 · arpegio
  muteMelodias: 'M6',   // canal 2 · melodías (círculos)
  muteBateria:  'M5',   // batería del clock (a mano sigue)
}


// ============================================================
// ESTADOS — cada nota del canal 16 pasa al siguiente.
// Salen del análisis del audio (cambios de sección, 103 BPM), con el tiempo
// en que llegan en el ensayo interpretado. BASE = inicio (círculos chicos).
// Cada estado anota sólo lo que cambia respecto de la BASE.
//   como: N   → arranca del estado N y le cambia lo que anota
//   fundido   → segundos que tarda en llegar (si no se anota: 0.3)
// Las escenas cambian detrás de un golpe central.
// ============================================================
const ESTADOS = [
  /*  1 · 0:05 */ { nombre: 'intro',             tamano: 0.4, release: 2, fluct: 0.4 },
  /*  2 · 0:24 */ { nombre: 'entra el bombo',    tamano: 0.5, strobe: true },
  /*  3 · 0:33 */ { nombre: 'anillos',           escena: 'anidado', formas: 'circulo', tamano: 0.5 },
  /*  4 · 0:42 */ { nombre: 'formas',            escena: 'morfo', cambio: 'caja', tamano: 0.55, circulos: 0.4 },
  /*  5 · 1:04 */ { nombre: 'iris',              escena: 'iris', strobe: true },
  /*  6 · 1:20 */ { nombre: 'corte azul',        escena: 'corte', cambio: 'caja', familiaFija: 3, tamano: 0.5 },
  /*  7 · 1:39 */ { nombre: 'lente',             escena: 'lente', tamano: 0.5, latido: 0.7 },
  /*  8 · 1:51 */ { nombre: 'anidado',           escena: 'anidado', tamano: 0.55, latido: 0.8, strobe: true },
  /*  9 · 2:17 */ { nombre: 'quiebre',           tamano: 0.35, release: 2.5, familiaFija: 3, fluct: 0.5, fundido: 1.5 },   // sin bombo
  /* 10 · 2:26 */ { nombre: 'crece',             escena: 'morfo', formas: 'circulo', cambio: 'caja', tiempo: 0.8, familiaFija: 1, tamano: 0.5, circulos: 0.6 },
  /* 11 · 2:45 */ { nombre: 'iris caja',         escena: 'iris', cambio: 'caja', giro: 0.7 },
  /* 12 · 3:08 */ { nombre: 'pico',              escena: 'anidado', tamano: 0.6, tiempo: 0.35, latido: 0.9, strobe: true, circulos: 0.7 },
  /* 13 · 3:22 */ { nombre: 'final',             tamano: 0.2, release: 2.5, fundido: 6 },
]


// ============================================================
// AKAI — mapa de canales nuevo (03/12/2026)
//   fila 8 → canal 1, bajo: muteada de base, sin efecto todavía.
//            A mano: col 1 2 3 = entra por la izquierda rápido / medio / lento · col 4 = golpe central
//            col 5 6 7 = entra por la derecha lento / medio / rápido · col 8 = se escapa al soltar. Mute: 82
//   fila 7 → canal 10, arpegio: muteada de base, sin efecto todavía.
//            A mano: col 1-4 = golpe de paleta (naranja, celeste, rosa, azul) · col 5 = vuelve a círculos
//            col 6 / 7 = escena anterior / siguiente · col 8 = forma siguiente. Mute: 83
//   fila 6 → canal 2, melodías: cada nota entra como círculo (en todas las escenas, más o menos
//            visible según F6). A mano = círculo de esa altura. Mute: 84
//   fila 5 → batería del clock (bombo 1 y 3, caja 2 y 4): el bombo hace el strobe.
//            A mano: col 1-4 bombo (flash) · col 5-8 caja. Mute: 85 (calla el clock; a mano sigue)
//   F1 tamaño · F2 dirección · F3 tiempo · F4 giro · F5 latido · F6 tamaño de los círculos en las escenas
//   F7 vibración del mic (todo junto) · F8 familia de color (por zonas)
//   V1 (botón de abajo de F1) = anillos sueltos: ninguno → algunos → muchos (LED: apagado / prendido / parpadeo)
//   N11 strobe · N12 quieto (congela las formas) · N13 blanco y negro puro
//   87 / 88 = estado siguiente / anterior · 98 (Shift) = ocultar código y paneles
//   89 = grabador (GP_tools) · FMASTER = fundido a negro
// ============================================================
GP.midi.buttons(['N11', 'N12', 'N13'])
GP.midi.versiones({ F1: 3 })   // botón V1 (abajo de F1): anillos ninguno / algunos / muchos
GP.midi.filas({
  8: { canal: 1,  rango: [24, 60] },                     // bajo  ⚠ revisar rango con el MIDI real
  7: { canal: 10, rango: [36, 96] },                     // arpegio  ⚠ ídem
  6: { canal: 2,  rango: [V.C.notaGrave, V.C.notaAguda] },   // melodías → círculos
  5: { clock: true },                                    // batería: clock + a mano (GP_midi v1.18)
})

// los estados van después de V.init, de los botones y de las filas
GP.estados.init({
  cancion: '03_Vociferan',
  destino: V.C,
  controles: CONTROLES,
  estados: ESTADOS,
})

// manual en pantalla (2.º paso del Shift): el de la v09
GP.midi.manual(`03 · VOCIFERAN  (v09)                               Akai

FADERS
  F1 tamaño de las formas
  F2 dirección: de dónde entran los círculos
  F3 tiempo de las transiciones (0 = seco)
  F4 giro          F5 latido
  F6 tamaño de los círculos en las escenas (0 = no hay)
  F7 vibración del mic (0 nada · medio normal · arriba mucho)
  F8 familia de color por zonas:
     naranja · celeste · rosa · azul · ámbar · cyan

VERSIONES (sólo F1: botón arriba del fader)
  V1 anillos       ninguno (apagado) · algunos (prendido) · muchos (parpadea)

PADS
  N11 strobe       N12 quieto (congela)       N13 blanco y negro

DISPARO
  fila 8 · bajo (ch 1)      muteada, sin efecto · a mano:
                    col 1-3 entra por la izquierda rápido · medio · lento
                    col 4 golpe central · col 5-7 por la derecha lento · medio · rápido
                    col 8 se escapa al soltar
  fila 7 · arpegio (ch 10)  muteada, sin efecto · a mano:
                    col 1-4 paleta naranja · celeste · rosa · azul
                    col 5 vuelve a círculos · col 6 / 7 escena anterior / siguiente
                    col 8 forma siguiente
  fila 6 · melodías (ch 2)  CÍRCULOS · a mano círculo de esa altura
  fila 5 · BATERÍA (clock)  bombo 1 y 3 (strobe, latido) · caja 2 y 4 (cambio de forma)
                    a mano col 1-4 bombo (flash) · 5-8 caja

MUTES   82 bajo · 83 arpegio · 84 melodías · 85 batería del clock (a mano sigue)
ESTADOS 87 siguiente (arriba) · 88 anterior (abajo) · negro hasta la 1.ª nota del ch 16
OTROS   FMASTER fundido · SHIFT ocultar / manual · REC en pantalla (clic)`)

const FILA6 = {
  1: { lado: -1, velocidad: 0 },
  2: { lado: -1, velocidad: 1 },
  3: { lado: -1, velocidad: 2 },
  4: { golpe: true },
  5: { lado: 1, velocidad: 2 },
  6: { lado: 1, velocidad: 1 },
  7: { lado: 1, velocidad: 0 },
  8: { escape: true, velocidad: 1 },
}
const otraEscena = paso => {
  const E = V.ESCENAS, i = E.indexOf(V.C.escena)
  V.escenaMano(E[(i + paso + E.length) % E.length])
}

// la batería: lo mismo venga del clock o de la mano
const bombo = (aMano) => { if (aMano || V.C.strobe) V.golpe(); V.voz('bombo') }
const caja = () => V.voz('caja')

GP.midi.alDisparo(({ fila, columna, nota, vel, on, origen }) => {
  // fila 6 · melodías (canal 2): círculos — del canal, o a mano con la altura de la columna
  if (fila === 6) {
    if (origen === 'canal') { if (on) V.notaOn(nota, vel); else V.notaOff(nota) }
    else { const id = 4000 + columna; if (on) V.notaOn(id, vel, { altura: nota }); else V.notaOff(id) }
    if (on) V.voz('melodia')
    return
  }
  // fila 5 · batería a mano: col 1-4 bombo (siempre flashea) · col 5-8 caja
  if (fila === 5) {
    if (!on) return
    if (columna >= 4) caja(); else bombo(true)
    return
  }
  // filas 8 y 7: el canal (bajo / arpegio) todavía no hace nada; sólo la mano
  if (origen === 'canal') return
  // fila 8 · a mano: disparos en el color de la canción
  if (fila === 8) {
    const id = 3000 + columna
    const accion = FILA6[columna + 1]
    if (!on) { V.notaOff(id); return }
    if (accion.golpe) V.notaOn(id, vel, { tipo: 'golpe' })
    else V.disparo(id, vel, accion)
    return
  }
  // fila 7 · a mano: golpes de paleta y escenas
  if (fila === 7) {
    if (columna < 4) { if (on) V.golpePaleta(columna); else V.notaOff(2000 + columna); return }
    if (!on) return
    if (columna === 4) V.escenaMano('circulos')
    if (columna === 5) otraEscena(-1)
    if (columna === 6) otraEscena(1)
    if (columna === 7) V.cambioMano()
  }
})

// ============================================================
// RITMO — la batería desde el clock MIDI (24 pulsos por negra), contando desde el Start del DAW.
// Fila 5 muteada (85 o muteBateria en un estado): no golpea, pero los LEDs muestran el ritmo.
// ============================================================
const RITMO = window._gpRitmoVoci || (window._gpRitmoVoci = { tick: -1, corriendo: false, ultimo: 0 })
const COLUMNAS_DE_PIEZA = { bombo: [0, 1, 2, 3], caja: [4, 5, 6, 7] }   // igual que a mano
const golpeEn = (patron, negra) => typeof patron === 'string' && patron.length && patron[negra % patron.length] === 'x'
window._gpMidiBus.escuchar('vociferanRitmo', (nombre, data) => {
  const st = data[0]
  if (st === 0xfa) { RITMO.tick = -1; RITMO.corriendo = true; return }   // Start: vuelve a la negra 1
  if (st === 0xfb) { RITMO.corriendo = true; return }                    // Continue
  if (st === 0xfc) { RITMO.corriendo = false; return }                   // Stop
  if (st !== 0xf8) return
  RITMO.ultimo = performance.now()
  if (!RITMO.corriendo) return
  RITMO.tick++
  if (RITMO.tick % 24 !== 0) return
  const negra = Math.floor(RITMO.tick / 24)
  const callado = GP.midi.muteado(5)
  if (golpeEn(V.C.ritmoBombo, negra)) { GP.midi.mostrar(5, COLUMNAS_DE_PIEZA.bombo); if (!callado) bombo(false) }
  if (golpeEn(V.C.ritmoCaja, negra))  { GP.midi.mostrar(5, COLUMNAS_DE_PIEZA.caja);  if (!callado) caja() }
})
// en el show, al pasar a otra canción el master deja de escuchar el clock de Vociferan
if (GP.master && GP.master.alSalir) GP.master.alSalir(() => window._gpMidiBus.escuchar('vociferanRitmo', null))

// botones sueltos del Akai
GP.midi.alMensaje((nombre, data) => {
  const [st, nota, vel] = data
  if ((st & 0xf0) !== 0x90 || vel === 0 || !/apc|akai/i.test(nombre)) return
  // (v09) 88 ya no calibra el mic: es sólo estado anterior. Para calibrar: V.calibrarMic() en la consola
  if (nota === 98) V.toggleCodigo()
})


// ============================================================
// RENDER
// ============================================================
update = () => V.update()

V.salida(o0)
render(o0)
