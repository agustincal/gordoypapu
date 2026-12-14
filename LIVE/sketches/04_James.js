// ============================================================
// 04_James.js  ·  LIVE/sketches/  (VERSIÓN VALIDADA — única en LIVE; los cambios se hacen en produccion y se copian acá)
// Copiado a LIVE el 08/12/2026 desde produccion/04_James/sketches/04_James_v10.js (v10, validada 07/12)
//   (la anterior de LIVE quedó en LIVE/sketches/trash/04_James_v05.js)
// 07/12/2026 (v10, sobre v09): FILA 4 ATADA A LA MÚSICA — N45–N48 son interruptores que atan cada acción
//   de la fila 4 a una voz (ATAR, abajo): prendido = esa voz la dispara con cada nota, en cualquier estado.
//   N45 golpe ← caja · N46 puerta ← bombo · N47 salto ← bajo · N48 strobo ← bombo (⚠ fotosensibilidad)
//   También desde un estado: atarGolpe / atarPuerta / atarSalto / atarStrobo: true.
//   Y el SALTO se nota más (motor v07): llega con desacelere y rebote, salta 2 celdas, y sin N12 la puerta
//   se parte sólo mientras salta. Motor: produccion/04_James/arq/GP_04_James__visual_v07.js
// 07/12/2026 (v09, sobre v08): el GOLPE (N41, y el que marca cada cambio de estado) ya no pinta la pantalla
//   blanca: INVIERTE lo que hay abajo (diferencia). Usa el motor de prueba
//   produccion/04_James/arq/GP_04_James__visual_v06.js (golpeModo; 'suma' = como antes). LIVE no se toca.
// 07/12/2026 (v08, sobre v07): la batería pregrabada cuenta con un 60 en 0:12 (donde entra la música, compás 3):
//   10 estados en vez de 9 (anclas: 32, 288, …). Para probar: ensayo 04_James_ensayo_2026-12-06_estado-0-12
//   (el del 06/12 con ese 60 agregado). Si la banda no lo agrega, con el ensayo original la batería se corre:
//   en ese caso, volver a la v07.
// 07/12/2026 (v07, sobre v06): FILA 5 = canal 10 (ARPEGIO, notas 60–76) → CRUCE: cada nota abre una puerta
//   en la capa que cruza en sentido contrario (donde se pisa con la otra, se invierte), en cualquier estado.
//   La franja sale de la altura (grave abajo). Mute: 85. A mano: los pads de la fila 5 hacen lo mismo.
// 07/12/2026 (v06, sobre la de LIVE del 30/11 = v05): canales según el ensayo del 06/12 + BATERÍA PREGRABADA
//   · fila 8 (bajo): rango 26–59 (el bajo baja hasta 27)
//   · fila 6 (melodía): canal 7, notas 60–96 (antes canal 2, que llega vacío)
//   · fila 7 (batería): ya no escucha el canal 10 (trae arpegio). Toca la batería real de la canción, sacada
//     con IA del stem del ensayo del 06/12 (232 bombos, 236 cajas, cada uno con su fuerza), sin el DAW:
//     arranca con el START del DAW (la batería entra antes que el primer estado), avanza con el clock
//     (6 pulsos = una semicorchea), cada nota de estado (60–64) la pone en el compás donde entraba ese estado
//     en el ensayo, el 65 o el Stop la paran, sin clock sigue sola a BPM_BATERIA. Mute 83 la calla.
//     A mano la fila 7 sigue igual (col 1-4 bombo · 5-8 caja). BATERIA = 'canal' vuelve al canal 10.
// 30/11/2026 (v05): a mano siempre dispara — los pads de las filas 6, 7 y 8 (Akai / JP-Mini) abren puertas
//                   en cualquier estado. Usa el motor produccion/04_James/arq/GP_04_James__visual_v05.js
//                   + las acciones a mano pasan de la fila 5 a la FILA 4, como pads 'piano' (N41–N44):
//                   independientes de las filas de disparo y de los canales. La fila 5 queda libre.
// Canción: 04_James (Gordo y Papu) · Fase 3
// Rol: sketch de la canción — sólo configuración, estados y ruteo.
//      El motor vive en LIVE/arq/GP_04_James__visual.js · efecto 8 bits en LIVE/arq/GP_8bits.js
// Actualizado: 20/10/2026 (v01: primera versión LIVE — copia de produccion/04_James/sketches/04_James_v04_1.js:
//              puertas tocadas por la música + partida (N12), tótem (N13), respira (N14),
//              strobo que invierte (al entrar al pico y pad fila 5 col 4) y 8 bits (F4).
//              ⚠ Strobo: parpadeo rápido de pantalla entera, avisar al público (fotosensibilidad))
// ============================================================
//
// Ensayo sin músicos: en el panel de GP_tools cargá
//   midi  → produccion/04_James/ensayo/04_James_ensayo_interpretado_midi.json
//   audio → produccion/04_James/ensayo/James - MST V3.mp3
// y antes de dar ▶: GP.estados.reiniciar() en la consola.

// ---- carga de scripts ----
// 'main' = ensayo: trae lo último que subiste, directo de GitHub (sin purgar).
//          Después de cada push: recargá Hydra (F5) y volvé a evaluar.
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

await cargarGP('LIVE/arq/GP_midi.js')                                // Akai: faders, botones, filas, LEDs, FMASTER fundido
await cargarGP('LIVE/arq/GP_tools.js')                               // SÓLO ENSAYO: grabador (89), panel, reproductor → en el show, borrá esta línea
await cargarGP('LIVE/arq/GP_estados.js')                             // estados: cada nota del canal 16 pasa al siguiente
await cargarGP('LIVE/arq/GP_04_James__visual.js')                    // motor de las puertas (= produccion v07: golpe en diferencia + salto con rebote)
await cargarGP('LIVE/arq/GP_8bits.js')                               // efecto 8 bits a la salida (F4)

if (GP.tools) { GP.tools.init({ cancion: '04_James' }); GP.tools.panel() }
await GP.midi.start()

const V = GP.james


// ============================================================
// BASE — cómo se ve la canción cuando ningún estado dice otra cosa.
// Es también el "inicio" (antes de la primera nota del canal 16): nada dispara, pantalla negra.
// Se puede cambiar en vivo: V.C.curva = 8 + Ctrl+Enter
// ============================================================
V.init({
  bpm: 136,                     // reloj propio, sólo si no llega clock MIDI

  // v10: fila 4 atada a la música (N45–N48) — apagados de base
  atarGolpe: false, atarPuerta: false, atarSalto: false, atarStrobo: false,

  // ---- quién hace qué (cada estado lo cambia) ----
  disparo: 'ninguna',           // voz que abre las puertas: 'bajo' | 'melodia' | 'bombo' | 'caja' | 'reloj' | 'ninguna'
                                //   bajo y melodía: la puerta queda abierta mientras suena la nota
                                //   bombo y caja: se abre, se sostiene un instante y se va
  cruce: 'ninguna',             // voz que dispara una segunda capa en sentido contrario (donde se pisan, se invierte)
  golpe: 'ninguna',             // voz que prende la pantalla entera y la cierra en barrido
  porAltura: false,             // N11 · cada nota prende sólo su franja (grave abajo); la batería, una al azar
  golpeAlCambiar: true,         // cada cambio de estado se marca con un golpe de pantalla entera
  rangos: { bajo: [31, 38], melodia: [64, 88] },   // del análisis del audio
  separacion: 0.25,             // negras: notas más pegadas que esto alargan la puerta en vez de cortarla
  direccion: 1,                 // 1 = se abren desde la izquierda · -1 = desde la derecha

  // ---- faders ----
  franjas: 3 / 7,               // F1 · 0 = 1 franja · 1 = 8 franjas (3/7 = 4)
  estela: 0.3,                  // F2 · 0 = borde duro · 1 = estela muy larga
  duracion: 0.5,                // F3 · duración del gesto: 0 = una negra · 0.5 = una blanca · 1 = una redonda
  durMin: 1, durMax: 4,         // negras con F3 abajo / arriba

  // ---- forma del gesto (proporciones: la duración real la da F3) ----
  abre: 4,                      // lo que tarda en abrir
  sostiene: 1,                  // lo que queda abierto (batería; bajo y melodía lo sostienen con la nota)
  sostieneMax: 4,               // lo máximo que una nota larga deja la puerta abierta (0 = sin límite)
  repite: 1,                    // si la nota sigue sonando, la puerta vuelve a entrar en la próxima negra
                                //   (0.5 = corchea · 2 = blanca · 0 = no vuelve)
  relevo: 0.15,                 // nota nueva con la puerta abierta: la que estaba se va y la nueva entra
                                //   un instante después (0 = pegadas · 0.3 = más negro entre las dos)
  cierra: 4,                    // lo que tarda en irse
  demora: 0.5,                  // demora máxima de cada franja (escalonado)
  curva: 6,                     // fuerza del ease in-out (3 suave · 6 pronunciado · 10 extremo)

  // ---- versiones: botón redondo arriba de cada fader (v1 → v2 → v3) ----
  verFranjas: 0,                // arriba de F1 · 0 parejas · 1 desparejas · 2 persiana
  verEstela: 0,                 // arriba de F2 · 0 degradado · 1 eco · 2 agujas
  verGesto: 0,                  // arriba de F3 · 0 desplazamiento · 1 ida y vuelta · 2 cruzado
  hueco: 0.35, escalones: 4, agujas: 7,

  // ---- variante 1: PARTIDA (N12) — la puerta en pedazos que saltan con cada disparo ----
  partida: false,
  celdas: 9,                    // pedazos a lo ancho de la pantalla
  huecos: 0.4,                  // proporción de pedazos que faltan
  separa: 0.12,                 // negro entre pedazos (fracción de celda)
  escalon: 0.25,                // cada pedazo un poco más arriba o abajo (0 = parejos)
  salto: 1,                     // celdas por disparo (pares a la derecha, impares a la izquierda)
  saltoDur: 0.35,               // negras que tarda el salto
  deriva: 0.05,                 // se deslizan solos (celdas por negra)

  // ---- variante 2: TÓTEM (N13) — se abre desde un punto hacia los dos lados y se recoge en dos agujas ----
  totem: false,
  totemLugar: 'altura',         // 'altura' (grave a la izquierda) · 'azar' · 'centro'
  totemAncho: 0.85,             // ancho máximo, los dos lados juntos
  dentado: 0.55,                // cuánto cambia el largo de cada franja (0 = parejo)
  totemHueco: 0.035,            // hueco del medio, entre las dos agujas

  // ---- variante 3: RESPIRA (N14) — la franja crece de línea a llena y vuelve a línea ----
  respira: false,
  respiraLinea: 0.5,            // dónde queda la línea en su franja: 0 = arriba · 0.5 = al medio · 1 = abajo

  // ---- variante 4: STROBO QUE INVIERTE — no pinta blanco: da vuelta la pantalla entera ----
  // ⚠ parpadeo rápido de pantalla entera: avisar al público (fotosensibilidad)
  stroboAlEntrar: 0,            // negras de ráfaga al entrar al estado (0 = no)
  stroboVoz: 'ninguna',         // voz que dispara una ráfaga con cada nota
  stroboDur: 1,                 // negras que dura cada ráfaga de stroboVoz
  stroboPaso: 0.125,            // negras entre inversiones: 0.125 = fusa · 0.25 = semicorchea · 0.5 = corchea

  // ---- 8 BITS (efecto de salida, LIVE/arq/GP_8bits.js) ----
  pixeles: 0,                   // F4 · 0 = apagado · apenas arriba = píxeles chicos · 1 = enormes
  verPixel: 0,                  // arriba de F4 · 0 tramado (puntos) · 1 damero (cuadros) · 2 umbral (sin trama)

  // ---- golpe ----
  golpeSostiene: 0.25,          // negras que queda toda blanca
  golpeCierra: 1.5,             // negras que tarda el barrido en llevársela
})


// ============================================================
// CONTROLES — qué hay en la consola en esta canción.
// ============================================================
const CONTROLES = {
  franjas:    'F1',   // de 1 a 8 franjas
  estela:     'F2',   // de borde duro a estela larga
  duracion:   'F3',   // duración del gesto: de una negra a una redonda
  verFranjas: 'V1',   // parejas · desparejas · persiana
  verEstela:  'V2',   // degradado · eco · agujas
  verGesto:   'V3',   // desplazamiento · ida y vuelta · cruzado
  pixeles:    'F4',   // 8 bits: tamaño de píxel (abajo = apagado)
  verPixel:   'V4',   // 8 bits: tramado · damero · umbral
  porAltura:  'N11',  // cada nota, su franja
  partida:    'N12',  // la puerta en pedazos
  totem:      'N13',  // se abre desde un punto, se recoge en dos agujas
  respira:    'N14',  // crece de línea a llena y vuelve a línea
  atarGolpe:  'N45',  // v10: el golpe lo dispara una voz (ATAR)
  atarPuerta: 'N46',  // v10: la puerta lo dispara una voz
  atarSalto:  'N47',  // v10: el salto lo dispara una voz
  atarStrobo: 'N48',  // v10: el strobo lo dispara una voz
  muteBajo:   'M8',   // 07/12: mute de la fila 8 (bajo) — true = muteada
}


// ============================================================
// ESTADOS — cada nota del canal 16 pasa al siguiente.
// Los 13 cortes del análisis del audio (136 BPM). Cada estado anota sólo lo que cambia
// respecto de la BASE. Cada cambio se marca con un golpe (golpeAlCambiar).
//   fundido → segundos que tarda en llegar (los números se funden; textos y versiones cambian al instante)
// Franjas: 0 = 1 · 1/7 = 2 · 3/7 = 4 · 5/7 = 6 · 6/7 = 7 · 1 = 8
// ============================================================
const ESTADOS = [
  /*  1 · 0:03 */ { nombre: 'arranca',        disparo: 'bajo', franjas: 0, estela: 0.4, muteBajo: true },   // 07/12: fila 8 muteada
                  //   una sola puerta, la pantalla entera: abre con cada nota del bajo y queda abierta mientras suena
  /*  2 · 0:10 */ { nombre: 'arranca',        disparo: 'bajo', franjas: 0, estela: 0.4, muteBajo: false },   // 07/12: entra la fila 8
                  //   4 franjas escalonadas; la caja cruza en sentido contrario
  /*  3 · 0:33 */ { nombre: 'teclado',        disparo: 'bajo', porAltura: true, franjas: 1, verFranjas: 2, cruce: 'bombo' },
  /*  4 · 0:47 */ { nombre: 'desparejas',     disparo: 'bajo', franjas: 4, verFranjas: 1, verEstela: 1, cruce: 'caja' },
                  //   cada nota del bajo prende su franja (31 abajo … 38 arriba); el bombo cruza
  /*  5 · 1:02 */ { nombre: 'bombo',          disparo: 'bombo', duracion: 0.2, franjas: 6 / 7, verGesto: 3, cruce: 'bajo' },
                  //   el bombo toca puertas cortas (ida y vuelta); el bajo cruza largo
  /*  6 · 1:23 */ { nombre: 'cruzado',        disparo: 'bajo', verGesto: 2, franjas: 3 / 7, estela: 0.6, verEstela: 2,
                    partida: true, celdas: 6, huecos: 0.3, escalon: 0 },
                  //   las dos capas en pedazos que se corren en sentidos contrarios
  /*  7 · 1:37 */ { nombre: 'caja agujas (copia) (copia)', franjas: 1, duracion: 0.15, verFranjas: 1, verEstela: 2, pixeles: 0.12, muteBajo: true, disparo: 'caja', cruce: 'bajo' },
  /*  8 · 1:59 */ { nombre: 'respira',        disparo: 'bajo', franjas: 2 / 7, duracion: 1, estela: 0.8, respira: true },
                  //   sin bombo: tres líneas a todo el ancho que se llenan con el bajo y vuelven a ser línea
  /*  9 · 2:18 */ { nombre: 'pico',           disparo: 'bajo', duracion: 0.25, franjas: 1, verFranjas: 2, verGesto: 2, repite: 0.5,
                    stroboAlEntrar: 2, golpeAlCambiar: false, pixeles: 0.1 },   // 07/12: F4 (8 bits) en 0.1
                  //   el bajo suena casi todo el tiempo: persiana cruzada que late en corcheas.
                  //   La entrada se marca con 2 negras de strobo que invierte (en vez del golpe)
  /* 10 · 2:52 */ { nombre: 'quiebre',        disparo: 'melodia', franjas: 1, verFranjas: 2, duracion: 0.6, estela: 0.5, totem: true },
                  //   tótem: cada nota de la melodía levanta una pila de 8 barras en su lugar (grave a la izquierda)
  /* 11 · 3:10 */ { nombre: 'quiebre 2',      disparo: 'melodia', franjas: 5 / 7, verEstela: 1, cruce: 'bajo',
                    totem: true, dentado: 0.8, duracion: 0.7 },
                  //   tótems de la melodía y del bajo; donde se pisan, se invierten
  /* 12 · 3:24 */ { nombre: 'caja',           disparo: 'caja', duracion: 0.1, franjas: 1, verFranjas: 1, verEstela: 2, cruce: 'melodia',
                    partida: true, celdas: 14, huecos: 0.55, escalon: 0.4 },
                  //   la caja abre pedazos chicos que saltan con cada golpe
  /* 13 · 3:38 */ { nombre: 'final',          disparo: 'bajo', franjas: 0, duracion: 1, estela: 1, fundido: 4, respira: true },
                  //   una sola línea en el medio de la pantalla que respira con el bajo
]


// ============================================================
// AKAI — mapa LIVE (una fila por canal)
//   fila 8 → canal 1, bajo (26–59, v06). Tocás un pad = una nota de bajo (se sostiene mientras apretás). Mute: 82
//   fila 7 → batería PREGRABADA (v06, ver abajo). A mano: col 1-4 bombo · col 5-8 caja. Mute: 83
//   fila 6 → canal 7, melodía (60–96, v06). Tocás un pad = una nota de melodía. Mute: 84
//   fila 5 → canal 10, ARPEGIO (60–76, v07) → CRUCE: cada nota abre una puerta en la capa contraria. Mute: 85
//   fila 4 → a mano (pads, no dependen de ningún canal):
//            N41 = golpe (pantalla entera) · N42 = una puerta (sin nota)
//            N43 = los pedazos saltan (partida, se ve con N12) · N44 = strobo que invierte (mientras apretás)
//            N45–N48 = ATAR (v10): interruptores; prendido = esa acción la dispara una voz con cada nota
//                     N45 golpe ← caja · N46 puerta ← bombo · N47 salto ← bajo · N48 strobo ← bombo
//   F1 franjas · F2 estela · F3 duración · F4 píxeles (8 bits) · botones arriba de F1–F4 = versiones
//   N11 = cada nota, su franja · N12 = partida (la puerta en pedazos) · N13 = tótem · N14 = respira
//   86 / 87 = estado anterior / siguiente · 98 (Shift) = ocultar código y paneles
//   89 = grabador (GP_tools) · FMASTER = fundido a negro
// ============================================================
GP.midi.buttons({
  N11: 'toggle', N12: 'toggle', N13: 'toggle', N14: 'toggle',   // fila 1: porAltura · partida · tótem · respira (los usan los estados)
  N41: 'piano', N42: 'piano', N43: 'piano', N44: 'piano',       // fila 4: a mano (golpe · puerta · salto · strobo)
  N45: 'toggle', N46: 'toggle', N47: 'toggle', N48: 'toggle',   // v10: fila 4 atada a una voz
})
GP.midi.versiones({ F1: 3, F2: 3, F3: 3, F4: 3 })
// v06: qué toca la fila 7 sola — 'pregrabada' = la batería real de la canción · 'canal' = el canal 10 (como v05)
const BATERIA = 'pregrabada'
const BPM_BATERIA = 135   // sólo si no llega clock (la canción va a medio tiempo: 68)

GP.midi.filas({
  8: { canal: 1,  rango: [26, 59] },                       // v06: antes 31–38
  7: BATERIA === 'pregrabada' ? { clock: true } : { canal: 10, pulso: 'vuelta' },   // v06: batería pregrabada
  6: { canal: 7,  rango: [60, 96] },                       // v06: melodía (antes canal 2, 64–88)
  5: { canal: 10, rango: [60, 76] },                       // v07: arpegio → cruce
})

// fila 4 — a mano: no pasan por las filas de disparo ni por los estados
GP.midi.on('N41', ({ active }) => { if (active) V.mano('golpe') })
GP.midi.on('N42', ({ active }) => { if (active) V.mano('gesto') })
GP.midi.on('N43', ({ active }) => { if (active) V.mano('salto') })
GP.midi.on('N44', ({ active }) => V.mano('strobo', active))   // mientras apretás

// v10: FILA 4 ATADA — qué voz dispara cada acción cuando su interruptor (N45–N48) está prendido.
//   voces: 'bajo' · 'melodia' · 'arpegio' · 'bombo' · 'caja' (se pueden juntar: 'bombo+caja')
const ATAR = {
  atarGolpe:  { voz: 'caja',  accion: () => V.mano('golpe') },
  atarPuerta: { voz: 'bombo', accion: () => V.mano('gesto') },
  atarSalto:  { voz: 'bajo',  accion: () => V.mano('salto') },
  atarStrobo: { voz: 'bombo', accion: () => V.strobo(V.C.stroboDur) },   // una ráfaga por golpe
}
V._notaBase = V._notaBase || V.nota          // la de motor (una sola vez, aunque se recargue el sketch)
V.nota = (voz, nota, vel, on, aMano) => {
  V._notaBase(voz, nota, vel, on, aMano)
  if (!on) return
  for (const clave in ATAR) {
    const a = ATAR[clave]
    if (V.C[clave] && a.voz.split('+').includes(voz)) a.accion()
  }
}

// los estados van después de V.init, de los botones, las versiones y las filas
GP.estados.init({
  cancion: '04_James',
  destino: V.C,
  controles: CONTROLES,
  estados: ESTADOS,
  alEntrar: (estado) => V.alEntrarEstado(estado),   // marca el corte (golpe y/o strobo)
})

V.C.rangos = { ...V.C.rangos, arpegio: [60, 76] }   // v07: la franja del cruce sale de la altura del arpegio

GP.midi.alDisparo(({ fila, columna, nota, vel, on, origen }) => {
  const aMano = origen === 'akai'                    // pad tocado a mano (Akai / JP-Mini): dispara en cualquier estado
  if (fila === 8) { V.nota('bajo', nota, vel, on, aMano); return }
  if (fila === 6) { V.nota('melodia', nota, vel, on, aMano); return }
  if (fila === 5) {                                   // v07: arpegio → siempre a la capa del cruce
    const antes = V.C.cruce
    V.C.cruce = 'arpegio'
    try { V.nota('arpegio', nota, vel, on, false) } finally { V.C.cruce = antes }
    return
  }
  if (fila === 7) {
    if (!on) return
    const caja = origen === 'canal' ? (nota === 38 || nota === 40) : columna >= 4
    V.nota(caja ? 'caja' : 'bombo', nota, vel, true, aMano)
    return
  }
})

// todo lo que entra: el clock da el pulso; 98 oculta el código
GP.midi.alMensaje((nombre, data) => {
  V.midi(nombre, data)
  const [st, nota, vel] = data
  if ((st & 0xf0) === 0x90 && vel > 0 && /apc|akai/i.test(nombre) && nota === 98) V.toggleCodigo()
})


// ============================================================
// v06: BATERÍA PREGRABADA (fila 7)
// BATERIA_LINEA (sacada del ensayo del 06/12 con IA), en semicorcheas DESDE EL START DEL DAW:
//   anclas = dónde entra cada nota de estado (v08: 1.ª = 32 = compás 3, en 0:12 · 2.ª = 288 = compás 19 · …)
//   golpes = [semicorchea, pieza (0 bombo · 1 caja · 2 hat, que James no usa), fuerza 1–127]
// ============================================================
const BATERIA_LINEA = {"anclas":[32,288,544,800,1056,1312,1568,1824,2080,2336],"golpes":[[32,0,67],[32,2,127],[36,2,103],[40,1,51],[41,0,66],[44,2,106],[48,0,93],[51,0,55],[52,2,107],[55,0,63],[56,1,48],[57,0,51],[60,2,127],[64,0,72],[64,1,64],[66,1,55],[67,2,47],[68,1,52],[71,2,59],[72,1,107],[76,1,65],[80,0,120],[84,1,54],[86,0,80],[86,1,58],[88,1,103],[92,1,46],[96,0,75],[96,2,127],[97,2,89],[100,1,48],[104,1,122],[108,1,47],[112,0,102],[112,1,77],[115,1,75],[116,1,49],[118,0,44],[118,2,69],[120,1,81],[124,1,64],[128,1,108],[130,2,69],[131,2,60],[132,1,45],[140,1,43],[141,0,73],[144,0,60],[144,1,59],[148,1,47],[150,1,59],[152,2,120],[156,1,45],[160,0,82],[163,0,54],[164,1,40],[168,1,108],[172,2,111],[176,0,80],[179,0,56],[180,1,45],[184,1,90],[188,2,127],[192,0,95],[192,2,107],[194,2,53],[195,2,51],[196,1,42],[198,2,58],[199,2,64],[200,1,105],[203,2,43],[204,1,56],[206,2,71],[207,2,67],[208,0,104],[208,1,106],[212,1,50],[214,0,95],[214,1,71],[215,2,78],[216,1,100],[218,2,42],[219,2,47],[220,1,50],[223,2,47],[224,0,92],[224,2,65],[227,0,46],[228,2,61],[232,1,70],[236,2,55],[240,0,84],[243,0,71],[244,2,59],[248,1,57],[252,2,45],[255,2,40],[256,0,82],[256,1,74],[259,0,41],[269,0,85],[272,0,91],[288,0,93],[296,1,96],[304,0,84],[304,1,59],[306,0,40],[307,0,64],[307,1,42],[312,1,88],[316,0,43],[318,2,43],[319,2,50],[320,0,99],[323,0,41],[328,1,99],[336,0,92],[336,2,69],[342,0,73],[342,1,55],[344,1,108],[349,2,52],[352,0,90],[352,1,95],[354,1,41],[360,1,127],[368,1,99],[371,0,104],[371,1,73],[376,1,117],[384,1,109],[392,1,120],[400,0,102],[400,1,86],[403,0,67],[403,1,58],[408,1,112],[410,0,40],[416,0,77],[416,1,56],[417,2,54],[418,2,73],[419,2,75],[420,2,94],[424,1,127],[428,2,84],[429,2,45],[430,2,71],[431,2,49],[432,0,72],[432,1,65],[435,0,60],[436,2,59],[440,0,113],[440,1,120],[448,0,93],[456,1,92],[464,0,80],[464,1,61],[468,2,43],[470,0,80],[470,1,74],[472,1,95],[480,0,97],[480,1,71],[482,0,42],[484,2,43],[486,2,41],[488,1,108],[492,2,55],[494,2,40],[496,0,108],[499,0,75],[499,1,50],[504,1,96],[512,0,96],[514,2,46],[515,2,41],[516,2,54],[520,0,76],[520,1,78],[528,0,110],[532,2,48],[534,0,78],[534,1,52],[536,1,94],[544,0,86],[544,2,51],[546,2,49],[548,1,52],[552,1,119],[556,1,44],[560,0,94],[563,0,49],[563,1,43],[564,1,47],[566,2,45],[567,2,51],[568,1,101],[572,2,94],[574,2,54],[575,2,55],[576,0,97],[576,2,62],[578,2,66],[579,2,42],[580,1,42],[582,2,45],[584,1,83],[585,0,40],[588,2,85],[592,0,53],[592,1,43],[595,0,49],[596,1,42],[600,1,93],[604,2,72],[608,0,90],[608,2,89],[612,2,72],[616,0,87],[616,1,74],[620,1,47],[621,0,57],[622,2,45],[624,0,68],[624,1,54],[627,0,55],[627,1,56],[628,2,127],[630,2,82],[631,2,62],[632,1,115],[634,2,78],[635,2,80],[636,1,51],[638,2,62],[639,2,67],[640,0,69],[640,1,74],[642,2,112],[643,2,54],[644,1,54],[646,2,87],[647,2,84],[648,1,102],[652,1,46],[654,2,42],[656,0,98],[659,0,45],[659,1,44],[660,2,64],[662,0,67],[663,2,40],[664,1,92],[668,2,91],[672,0,44],[672,2,74],[673,0,43],[676,2,69],[680,1,72],[681,0,66],[684,2,89],[688,0,74],[688,2,51],[691,0,73],[692,2,75],[696,1,92],[700,2,70],[704,0,111],[704,2,64],[708,0,40],[708,1,41],[712,1,83],[716,0,88],[716,2,80],[720,0,69],[720,2,74],[723,0,66],[724,2,63],[728,1,104],[730,0,55],[732,0,56],[732,2,46],[736,0,100],[736,2,70],[738,0,58],[739,0,48],[740,1,44],[744,1,71],[747,0,40],[748,1,102],[752,0,57],[755,0,63],[756,2,67],[760,1,59],[761,0,40],[764,2,65],[768,0,59],[772,2,75],[776,1,76],[777,0,45],[780,2,56],[800,0,115],[804,1,50],[808,1,84],[812,2,73],[816,0,85],[816,2,40],[820,1,45],[824,1,87],[828,2,74],[832,0,75],[832,2,58],[836,2,86],[840,1,79],[844,2,106],[846,2,58],[847,2,58],[848,0,76],[848,2,80],[852,1,48],[854,0,64],[856,1,68],[860,2,119],[864,0,66],[864,1,55],[865,2,46],[866,2,41],[868,2,94],[872,1,74],[880,0,100],[880,2,72],[884,2,75],[888,1,72],[889,0,44],[892,1,45],[896,0,71],[896,2,104],[900,2,81],[904,1,64],[908,2,88],[912,0,80],[916,2,73],[918,0,60],[921,0,64],[924,2,72],[928,0,84],[932,2,100],[936,1,82],[940,1,41],[944,0,69],[944,1,44],[948,1,55],[952,1,101],[956,2,115],[960,0,82],[960,2,93],[968,0,58],[968,1,54],[972,2,124],[976,0,103],[980,2,101],[982,0,89],[984,1,92],[988,2,95],[992,0,83],[992,2,94],[996,2,86],[1000,1,60],[1004,2,96],[1008,0,112],[1012,2,74],[1016,1,69],[1017,0,46],[1020,2,72],[1024,0,91],[1028,2,103],[1032,1,78],[1033,0,47],[1036,2,127],[1040,0,50],[1040,2,97],[1056,0,110],[1058,2,46],[1060,2,74],[1063,2,60],[1064,0,50],[1064,1,54],[1065,0,54],[1068,2,93],[1070,2,45],[1071,2,49],[1072,0,116],[1075,0,54],[1076,1,43],[1078,2,42],[1080,1,59],[1084,2,84],[1088,0,98],[1088,2,52],[1090,2,50],[1091,2,46],[1092,1,45],[1094,2,65],[1095,2,45],[1096,1,71],[1100,1,44],[1102,2,55],[1104,0,86],[1108,1,47],[1110,0,73],[1110,2,65],[1111,2,46],[1112,1,53],[1116,2,93],[1120,0,100],[1120,2,57],[1122,2,58],[1124,2,95],[1126,2,59],[1127,2,60],[1128,1,81],[1132,2,72],[1134,2,44],[1136,0,101],[1138,0,47],[1138,2,43],[1139,0,70],[1140,2,84],[1142,2,51],[1143,2,43],[1144,1,49],[1148,2,69],[1152,0,96],[1156,2,49],[1160,1,63],[1164,2,44],[1165,0,110],[1168,0,78],[1172,2,47],[1174,0,79],[1180,2,82],[1184,0,65],[1184,2,70],[1186,2,42],[1187,2,53],[1188,1,54],[1190,2,57],[1191,2,47],[1192,0,57],[1192,1,62],[1196,2,79],[1198,2,51],[1199,2,41],[1200,0,84],[1203,0,94],[1204,2,93],[1206,2,62],[1207,2,75],[1208,1,68],[1210,2,51],[1211,2,59],[1212,1,45],[1215,2,52],[1216,0,124],[1216,2,103],[1217,2,46],[1218,2,68],[1219,2,59],[1220,1,57],[1222,2,75],[1223,2,47],[1224,1,85],[1228,1,42],[1230,2,75],[1232,0,113],[1238,0,94],[1240,1,60],[1248,0,100],[1256,1,91],[1260,1,49],[1264,0,109],[1267,0,91],[1268,2,85],[1272,0,53],[1272,1,53],[1276,2,86],[1280,0,98],[1280,2,52],[1281,2,92],[1282,2,49],[1283,1,69],[1284,2,113],[1286,2,43],[1288,1,91],[1289,0,43],[1292,1,43],[1293,0,87],[1296,0,57],[1300,2,84],[1302,0,66],[1304,1,70],[1305,0,41],[1308,1,49],[1312,0,112],[1312,2,99],[1316,1,57],[1320,1,66],[1324,1,55],[1326,2,78],[1327,2,53],[1328,0,88],[1328,2,41],[1331,0,64],[1332,1,49],[1334,2,64],[1335,2,58],[1336,1,75],[1337,2,70],[1340,1,47],[1344,0,71],[1344,2,69],[1348,2,51],[1352,1,65],[1353,0,67],[1356,2,73],[1360,0,105],[1364,1,50],[1366,0,69],[1368,1,68],[1369,0,62],[1372,2,44],[1376,0,104],[1380,2,44],[1384,1,46],[1388,2,66],[1392,0,92],[1395,0,50],[1396,2,72],[1400,1,68],[1404,2,69],[1408,0,91],[1408,2,56],[1412,1,44],[1415,2,48],[1416,1,53],[1420,2,87],[1421,0,108],[1424,0,47],[1428,2,50],[1430,0,99],[1432,1,45],[1440,0,80],[1440,2,51],[1443,0,64],[1444,2,62],[1445,0,47],[1448,2,42],[1452,2,58],[1456,0,69],[1456,2,58],[1459,0,51],[1460,1,54],[1462,2,41],[1463,2,59],[1464,1,75],[1465,0,46],[1466,2,46],[1467,2,62],[1468,1,61],[1471,2,47],[1472,0,109],[1472,2,103],[1474,2,52],[1475,2,55],[1476,1,64],[1478,2,54],[1480,0,61],[1480,1,64],[1483,2,49],[1484,1,45],[1488,0,83],[1488,2,54],[1492,1,60],[1494,0,67],[1496,1,83],[1500,2,57],[1504,0,78],[1504,2,43],[1507,0,73],[1520,0,73],[1523,0,76],[1524,1,48],[1527,2,56],[1528,1,63],[1530,2,46],[1532,1,45],[1535,0,42],[1536,0,90],[1536,2,46],[1537,2,52],[1540,2,90],[1544,1,66],[1545,0,63],[1547,2,41],[1548,2,55],[1608,1,41],[1640,1,70],[1656,1,88],[1672,1,80],[1784,1,78],[1824,0,85],[1832,1,55],[1840,0,71],[1848,1,68],[1856,0,81],[1864,0,65],[1864,1,67],[1872,0,94],[1880,1,66],[1886,2,44],[1896,1,70],[1901,2,45],[1904,2,49],[1908,2,64],[1909,2,50],[1911,2,44],[1912,0,89],[1912,1,67],[1916,2,44],[1928,0,55],[1928,1,44],[1944,1,72],[1952,0,91],[1960,1,82],[1968,0,83],[1976,1,59],[1977,0,54],[1984,0,85],[1992,0,101],[1992,1,85],[1996,2,52],[2000,0,81],[2000,2,41],[2004,2,56],[2005,2,47],[2007,2,41],[2008,1,113],[2016,0,122],[2080,0,93],[2084,1,70],[2088,1,80],[2092,2,55],[2096,0,77],[2099,0,67],[2100,2,51],[2108,2,56],[2112,0,124],[2112,2,42],[2116,2,65],[2118,2,46],[2120,1,98],[2124,1,43],[2126,2,72],[2127,2,43],[2128,0,93],[2128,2,41],[2131,2,47],[2132,1,46],[2134,0,109],[2136,1,73],[2139,2,41],[2140,2,85],[2144,0,91],[2144,1,64],[2152,1,76],[2160,0,77],[2163,0,52],[2168,0,55],[2168,1,58],[2172,2,74],[2175,2,40],[2176,0,82],[2176,1,74],[2178,2,54],[2179,2,57],[2180,2,42],[2181,0,55],[2182,2,40],[2185,2,41],[2188,2,94],[2189,0,83],[2190,2,43],[2192,0,55],[2196,1,50],[2198,0,64],[2198,1,54],[2200,2,68],[2204,1,47],[2208,1,67],[2210,2,52],[2211,0,71],[2212,2,101],[2216,1,113],[2220,2,90],[2222,2,56],[2223,2,44],[2224,0,114],[2227,0,70],[2228,2,89],[2230,2,41],[2231,2,41],[2232,1,92],[2234,2,50],[2235,2,45],[2236,2,118],[2240,0,94],[2240,1,64],[2244,1,54],[2248,1,113],[2252,2,102],[2254,2,55],[2255,2,47],[2256,0,91],[2260,1,50],[2262,0,74],[2262,1,71],[2264,1,104],[2265,0,64],[2268,1,44],[2272,0,85],[2272,1,78],[2273,2,48],[2275,0,92],[2276,2,92],[2280,1,105],[2284,2,102],[2288,0,89],[2288,1,76],[2291,0,61],[2291,1,59],[2292,2,93],[2294,2,48],[2295,2,75],[2296,1,79],[2297,0,44],[2299,2,41],[2300,2,117],[2302,2,66],[2303,2,62],[2304,1,113],[2310,2,42],[2317,0,73],[2319,2,40],[2320,0,72],[2320,1,64],[2392,1,54],[2408,1,56],[2424,1,77],[2436,2,55],[2440,1,46],[2464,0,99],[2480,0,90],[2488,1,118],[2496,0,108],[2504,1,99],[2512,0,92],[2512,1,64],[2528,0,68]]}
const BAT = window._gpBatJames = window._gpBatJames || {}
Object.assign(BAT, { sonando: false, cuenta: 0, tick: 0, tf: 0, ultimoClock: 0, ultimoPaso: -1 })
BAT.porPaso = new Map()
for (const [paso, pieza, vel] of BATERIA_LINEA.golpes) {
  if (pieza > 1) continue                              // el hat no tiene voz en James
  if (!BAT.porPaso.has(paso)) BAT.porPaso.set(paso, [])
  BAT.porPaso.get(paso).push([pieza, vel])
}
const dispararPaso = (paso) => {
  if (paso === BAT.ultimoPaso) return
  BAT.ultimoPaso = paso
  const g = BAT.porPaso.get(paso)
  if (!g) return
  const callado = GP.midi.muteado(7)                   // mute 83 (o un estado)
  for (const [pieza, vel] of g) {
    if (GP.midi.mostrar) GP.midi.mostrar(7, pieza === 0 ? [0, 1, 2, 3] : [4, 5, 6, 7])
    if (!callado) V.nota(pieza === 0 ? 'bombo' : 'caja', pieza === 0 ? 36 : 38, vel, true)
  }
}
const irAPaso = (paso) => {
  const yaSono = BAT.sonando && BAT.ultimoPaso === paso
  BAT.tick = paso * 6; BAT.tf = 0; BAT.sonando = true
  if (!yaSono) { BAT.ultimoPaso = -1; dispararPaso(paso) }
}
const busBat = window._gpMidiBus
busBat.escuchar('jamesBateria', BATERIA !== 'pregrabada' ? null : (nombre, data) => {
  const st = data[0]
  if (st === 0xfa) { BAT.cuenta = 0; irAPaso(0); return }              // Start del DAW: compás 1
  if (st === 0xfc) { BAT.sonando = false; return }                    // Stop
  if (st === 0xf8) {
    BAT.ultimoClock = performance.now()
    if (!BAT.sonando) return
    BAT.tick++
    if (BAT.tick % 6 === 0) dispararPaso(BAT.tick / 6)
    return
  }
  if ((st & 0xf0) !== 0x90 || (st & 0x0f) !== 15 || !(data[2] > 0)) return
  if (GP.midi.config && GP.midi.config.akai.test(nombre)) return
  if (busBat.ignorar && busBat.ignorar(nombre, data)) return
  const n = data[1]
  if (n === 65) { BAT.sonando = false; BAT.cuenta = 0; return }
  if (n < 60 || n > 64) return
  BAT.cuenta++
  const ancla = BATERIA_LINEA.anclas[BAT.cuenta - 1]
  if (ancla != null) irAPaso(ancla)
  else if (!BAT.sonando) irAPaso(BATERIA_LINEA.anclas[0] || 0)
})
clearInterval(window._gpBatJamesTimer)
let batPrev = performance.now()
window._gpBatJamesTimer = setInterval(() => {
  const ahora = performance.now(), dt = ahora - batPrev
  batPrev = ahora
  if (BATERIA !== 'pregrabada' || !BAT.sonando || ahora - BAT.ultimoClock < 300) return
  BAT.tf += dt * 24 * BPM_BATERIA / 60000
  while (BAT.tf >= 1) { BAT.tf -= 1; BAT.tick++; if (BAT.tick % 6 === 0) dispararPaso(BAT.tick / 6) }
}, 10)
GP.master?.alSalir?.(() => { busBat.escuchar('jamesBateria', null); clearInterval(window._gpBatJamesTimer) })


// ============================================================
// RENDER
// ============================================================
const VOZ_DE_FILA = { 8: 'bajo', 6: 'melodia', 5: 'arpegio' }   // v07: + arpegio (fila 5)
const muteAntes = {}
update = () => {
  // al mutear una fila, lo que quedó sonando de esa voz se suelta (si no, la puerta queda abierta)
  for (const [fila, voz] of Object.entries(VOZ_DE_FILA)) {
    const muteada = GP.midi.muteado(Number(fila))
    if (muteada && !muteAntes[fila]) V.soltarVoz(voz)
    muteAntes[fila] = muteada
  }
  V.update()
}

V.salida(o1)                          // el motor dibuja en o1…
GP.ochoBits.salida(o1, o0, V.C)       // …y el efecto 8 bits lo pasa a o0 (con F4 abajo, pasa igual)
render(o0)
