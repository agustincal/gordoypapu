// ============================================================
// 01_Fluorescente_v09.js  ·  produccion/01_Fluorescente/sketches/  (PRUEBA, se carga desde el master: PRUEBAS)
// 07/12/2026 (v09, sobre v08): N12 = MAPA ORIGINAL, a prueba y reversible en vivo (toggle):
//   N12 apagado = el mapa del 03/12 (igual que v08): bajo (fila 8) → franjas · arpegio (fila 7) → deformación
//   N12 prendido = como el set original (v03–v05): MELODÍA (fila 6, canal 7) → franjas (color por nota,
//                  altura = cuántas franjas, duración = velocidad del scroll) · BAJO (fila 8) → deformación ·
//                  arpegio (fila 7) sin efecto (sólo LEDs)
//   Arranca apagado (lo validado). Al cambiar, las notas que estaban sonando se sueltan en su voz.
// 07/12/2026 (v08, sobre la de LIVE del 03/12): la FILA 6 (melodías) pasa del canal 2 (llegó vacío el 06/12)
//   al CANAL 7 (melodía), notas 40–96. Sigue sin efecto visual (sólo se ve en el Akai). Todo lo demás igual.
// Canción: 01_Fluorescente (Gordo y Papu) · Fase 3
// Rol: sketch de la canción — sólo configuración, estados y ruteo.
//      Motor: LIVE/arq/GP_01_Fluorescente__visual.js (sin cambios)
//      Estados: LIVE/arq/GP_estados.js (v1.8)
//      (midi y tools cargan de LIVE/arq)
// Actualizado: 03/12/2026 (v07, sobre v06): MODO de estados elegible. 'lista' = la forma vieja (cada nota
//              del canal 16 pasa al siguiente) con los 11 ESTADOS de LIVE, para curarlos · 'partes' = la forma
//              nueva (la nota dice la parte). Cuando los estados estén resueltos se reparten en PARTES y se
//              cambia MODO a 'partes'. Lo demás igual a v06.
//              + SIN PADS DE VOZ (N12/N13/N14): cada voz se calla con el MUTE de su fila, y los estados
//              anotan los mutes (muteBajo M8 · muteArpegio M7 · muteMelodias M6 · muteBateria M5).
//              En los ESTADOS: vozBajo: false → muteBajo: true · vozBateria: false → muteBateria: true.
//              01/12/2026 (v06, después del ensayo del 01/12): parte de la v05 de LIVE.
//              · Canales nuevos de la banda: 1 bajo · 2 melodías · 9 texturas · 10 arpegios · 16 estados.
//                Filas: 8 = canal 1 bajo (principal) · 7 = canal 10 arpegio · 6 = canal 2 melodías
//                (se ve en el Akai, todavía sin efecto) · el canal 9 queda afuera por ahora
//              · La batería no llega por MIDI: base rítmica a partir del clock (RITMO, abajo) y
//                batería a mano en la fila 5 (col 1-3 bombo · 4-6 caja · 7-8 hat). El mute 85 calla el clock.
//                La fila 4 queda para los pads.
//              · Estados por PARTES (nota del canal 16: 60 inicio · 61 verso · 62 estribillo ·
//                63 bajada · 64 outro · 65 fin) y apagón al final (FIN).
//              La v05 queda como está (LIVE/sketches/01_Fluorescente.js).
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

await cargarGP('LIVE/arq/GP_midi.js')                     // Akai: faders, botones, filas, LEDs, FMASTER fundido
await cargarGP('LIVE/arq/GP_tools.js')                    // SÓLO ENSAYO: grabador (89), panel, reproductor → en el show, borrá esta línea
await cargarGP('LIVE/arq/GP_estados.js')                  // estados v1.8: lista o partes · negro hasta la 1.ª nota del canal 16
await cargarGP('LIVE/arq/GP_01_Fluorescente__visual.js')  // motor de Fluorescente

if (GP.tools) { GP.tools.init({ cancion: '01_Fluorescente' }); GP.tools.panel() }
await GP.midi.start()

const V = GP.fluorescente


// ============================================================
// BASE — cómo se ve la canción cuando ningún estado dice otra cosa.
// Faders de 0 a 1: en 0 el visual es igual al original (sin fader).
// Se puede cambiar en vivo: V.C.delayMs = 400 + Ctrl+Enter
// ============================================================
V.init({
  // ---- cómo influyen las notas: igual que la v03 ----
  // voces: rango de alturas que va de grave (0) a agudo (1). Como la v03: 36–96
  // (las notas del ensayo, 25–35, quedan abajo: pocas franjas, estables)
  // FUNCIONES INVERTIDAS (03/12): el canal 1 (bajo, fila 8) maneja la voz 'arpegio' del motor (color, franjas,
  // avance) y el canal 10 (arpegio, fila 7) la voz 'bajo' (deformación, colorama por altura, sentido).
  // Por eso cada rango del motor va con las notas del instrumento que la maneja:
  rangoArpegio: [24, 60],   // voz 'arpegio' del motor ← notas del BAJO (canal 1, fila 8)
  rangoBajo: [36, 96],      // voz 'bajo' del motor ← notas del ARPEGIO (canal 10, fila 7)
  // batería: como la v03 (la 37 del ensayo no pulsa)
  bateria: { bombo: [35, 36], caja: [38, 40], hat: [42, 44, 46] },
  ritmoPorDuracion: false,  // movimiento parejo: no depende de la duración de las notas
  frenoSilencio: true,      // en silencio (0.6 s sin notas) el movimiento frena y queda quieto

  // decaimientos (segundos)

  caidaEnergia: 0.35, caidaBombo: 0.25, caidaCaja: 0.2, caidaHat: 0.1,

  // faders
  pixelado: 0.5,     // F1 doble sentido: 0 = bloques enormes · 0.5 = como antes · 1 = pixel muy fino
  verPixelado: 0,    // V1 (botón arriba de F1): 0 = textura · 1 = todo · 2 = tiras
  kaleid: 0,         // F2: simetría extra
  verKaleid: 0,      // V2 (botón arriba de F2): 0 = textura · 1 = mandala · 2 = gira
  colorama: 0,       // F3: corrimiento de color (fuerte: subir con cuidado)
  verColorama: 0,    // V3 (botón arriba de F3): 0 = fijo · 1 = altura del bajo · 2 = viaja con el bajo
  deformacion: 0,    // F4: deformación del bajo (0 = recto)
  verDeformacion: 0, // V4 (botón arriba de F4): 0 = ola · 1 = ondas · 2 = líquido
  empujonBajo: 0.4,  // cuánto suma cada nota del bajo (si es demasiado, bajalo: 0 = sólo F4)
  flash: 0,          // F5: cuánto flashea cada golpe de caja
  verFlash: 0,       // V5 (botón arriba de F5): 0 = flash · 1 = strobo · 2 = golpe a negro
  pulso: 0,          // F6: cuánto pulsa cada golpe de bombo
  verPulso: 0,       // V6 (botón arriba de F6): 0 = agranda · 1 = strobo · 2 = achica
  stroboGolpes: 4,   // strobo: destellos por golpe
  stroboMs: 60,      // strobo: ms de cada destello + pausa
  velocidad: 0,      // F7: cómo avanzan las franjas (el fader es la velocidad)
  verVelocidad: 0,   // V7 (botón arriba de F7): 0 = continuo · 1 = a saltos · 2 = empuje del bombo
  direccion: 0,      // F8: hacia dónde (en 0 no cambia nada)
  verDireccion: 0,   // V8 (botón arriba de F8): 0 = ida y vuelta · 1 = choque en el centro · 2 = vertical
  reaccionRitmo: 0.1, // s: qué tan rápido el movimiento sigue al ritmo de las notas (más alto = más suave)
  pasoSalto: 0.025,   // F7 V2: s de cada paso (más alto = más suave)
  caidaEmpuje: 0.15,  // F7 V3: s de caída del acelerón del bombo

  // toggles
  rotar90: false,    // N11: toda la pantalla rotada 90°
  rotarMitad: false, // N15: la mitad derecha rotada 90° extra
  delayMitad: false,  // N16: la mitad derecha atrasada
  delayMs: 200,       // cuánto atraso con N16
  delayMitad2: false, // N26: más atraso
  delayMs2: 500,
  delayMitad3: false, // N36: mucho atraso (si hay varios prendidos, manda el más largo)
  delayMs3: 1000,
  bandas: false,        // N21: bandas horizontales que se desalinean; al apagar convergen
  bandasRespira: false, // N31: bandas que se separan y se alinean solas (cíclico)
  desalineo: 0.4,       // cuánto se corre cada banda
  derivaBandas: 0.05,   // N21: cuánto siguen separándose con la fase del arpegio
  fundidoBandas: 0.6,   // segundos para separarse / alinearse
  respiraVel: 0.5,      // N31: más alto = se alinean más seguido

  // base rítmica desde el clock (la batería no llega por MIDI). Cada carácter = una negra:
  //   'x' = golpe · '.' = nada. El largo lo elegís: 4 = 1 compás · 16 = 4 compases (una frase) · 32 = 8.
  //   Cuenta desde el Start del DAW. Los estados los pueden cambiar (ej: la bajada).
  ritmoBombo: 'x...............',   // un golpe al empezar cada frase
  ritmoCaja:  '........x.......',   // uno a mitad de frase
  ritmoHat:   '....x.......x...',   // dos por frase · también acepta un número: golpes por negra (1 · 2 · 4)
  ritmoFuerza: 0.8,      // fuerza de cada golpe del clock (0 a 1)
  fuerzaHat: 0.3,        // hat (fila 5 col 7-8 y el clock): cuánto agranda el pixelado (1 = como antes, muy fuerte)

  demo: false,       // true = notas falsas para probar sin MIDI
})


// ============================================================
// CONTROLES — qué hay en la consola en esta canción.
// Mismo nombre que en V.init: los estados usan estos nombres.
// ============================================================
const CONTROLES = {
  pixelado:    'F1',
  verPixelado: 'V1',
  kaleid:      'F2',
  verKaleid:   'V2',
  colorama:    'F3',
  verColorama: 'V3',
  deformacion: 'F4',
  verDeformacion: 'V4',
  flash:       'F5',
  verFlash:    'V5',
  pulso:       'F6',
  verPulso:    'V6',
  velocidad:   'F7',
  verVelocidad: 'V7',
  direccion:   'F8',
  verDireccion: 'V8',
  rotar90:       'N11',
  rotarMitad:    'N15',
  delayMitad:    'N16',
  bandas:        'N21',
  delayMitad2:   'N26',
  bandasRespira: 'N31',
  delayMitad3:   'N36',
  // mutes de cada canal (true = muteada: esa voz no recibe notas de la banda; a mano sigue)
  muteBajo:      'M8',   // canal 1 · bajo
  muteArpegio:   'M7',   // canal 10 · arpegio
  muteMelodias:  'M6',   // canal 7 · melodías (v08; antes canal 2)
  muteBateria:   'M5',   // batería: calla la base del clock (a mano sigue)
}


// ============================================================
// MODO DE ESTADOS
//   'lista'  = forma vieja: cualquier nota del canal 16 pasa al ESTADO siguiente (para curarlos;
//              87 / 88 recorren la lista · Ctrl+Alt+C copia el estado actual como línea de ESTADOS)
//   'partes' = forma nueva: la nota dice la parte (60 inicio … 65 fin) → usa PARTES, FIN y ORDEN
// ============================================================
const MODO = 'lista'


// ============================================================
// ESTADOS (modo 'lista') — copiados de LIVE/sketches/01_Fluorescente.js el 03/12/2026.
// Cada estado anota sólo lo que cambia respecto de la BASE.
//   como: N   → arranca del estado N y le cambia lo que anota
//   fundido   → segundos que tarda en llegar (si no se anota: 0.3)
// ============================================================
const ESTADOS = [
  /* 1 · 23:40 · desde 2 · nuevo */
  { nombre: 'BASE Tranqui', pixelado: 0.0, verKaleid: 1 },
  /* 2 · 23:34 · desde inicio */
  { nombre: 'nuevo', pixelado: 0 },
  /* 3 · 23:53 · desde 2 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 1.00, verKaleid: 1, colorama: 0.52 },
  /* 4 · 23:54 · desde 2 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 0.44, verPixelado: 2, colorama: 0.18, deformacion: 0.99 },
  /* 5 · 00:36 · desde 9 · nuevo · (era el 11, cambiado 03/12 23:35) */
  { nombre: 'nuevo (copia)', pixelado: 0.99, verPixelado: 2, verKaleid: 1, verColorama: 1, verDeformacion: 1, muteBajo: true, muteBateria: true, bandasRespira: true },
  /* 6 · 23:59 · desde 1 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 0 },
  /* 7 · 00:23 · desde inicio · (era el 9, cambiado 03/12 23:35) */
  { nombre: 'nuevo', pixelado: 0, verKaleid: 1, verColorama: 1, deformacion: 1.00, verDeformacion: 1, muteBajo: true, muteBateria: true, bandasRespira: true },
  /* 8 · 00:20 · desde inicio */
  { nombre: 'nuevo', pixelado: 1.00, verPixelado: 2, kaleid: 1.00, verKaleid: 1, colorama: 0.32, verColorama: 2, deformacion: 0.99, verDeformacion: 2, muteBajo: true, muteBateria: true },
  /* 9 · 00:36 · desde 9 · nuevo · (era el 10, cambiado 03/12 23:43) */
  { nombre: 'nuevo (copia)', pixelado: 0.99, verKaleid: 1, verColorama: 1, deformacion: 1, verDeformacion: 1, muteBajo: true, muteBateria: true, bandasRespira: true },
  /* 10 · 00:10 · desde inicio · (era el 9 → antes el 7, cambiado 03/12 23:43) */
  { nombre: 'nuevo', pixelado: 0.99, colorama: 0.02, deformacion: 0.19, verDeformacion: 2, flash: 0.03 },
  /* 11 · 23:56 · desde 2 · nuevo · (era el 5, cambiado 03/12 23:35) */
  { nombre: 'nuevo (copia)', pixelado: 0.44, verPixelado: 2, kaleid: 0.99, colorama: 0.28, deformacion: 0.99 },
]


// ============================================================
// PARTES (modo 'partes') — la nota del canal 16 dice qué parte es (GP_estados v1.7):
//   60 inicio · 61 verso · 62 estribillo · 63 bajada rítmica · 64 outro · 65 fin
// Cada parte anota sólo lo que cambia respecto de la BASE.
//   una lista = variantes: la 1.ª vez que llega esa parte usa la 1, la 2.ª la 2…
//              (si llega más veces que variantes, repite la última)
//   como: 'verso'  → arranca de esa parte (como: 'verso 2' = de su 2.ª variante)
//   fundido        → segundos que tarda en llegar (si no se anota: 0.3)
// ⚠ EJEMPLO para probar el sistema (salen de los estados de la v05): hay que curarlos con la canción.
// ============================================================
const PARTES = {
  inicio:     { nombre: 'intro', pulso: 0.3 },
  verso: [
    { nombre: 'entra la batería', pulso: 0.6, flash: 0.4, velocidad: 0.3 },
    { como: 'verso', nombre: 'verso con kaleid', kaleid: 0.25 },
  ],
  estribillo: [
    { nombre: 'partido', pulso: 0.6, delayMitad: true, kaleid: 0.3 },
    { como: 'estribillo', nombre: 'giro', rotarMitad: true, deformacion: 0.4, colorama: 0.2 },
  ],
  bajada:     { nombre: 'bajada: bombo en negras', pulso: 0.9, velocidad: 0, flash: 0,
                ritmoBombo: 'xxxx', ritmoCaja: '....', ritmoHat: 0 },
  outro:      { como: 'estribillo', nombre: 'outro', fundido: 1, kaleid: 0.5 },
  fin:        { como: 'inicio', nombre: 'final', fundido: 1 },
}

// cómo se apaga al llegar el 65 (no toca el FMASTER):
//   { tipo: 'negro' } corte seco · { tipo: 'fundido', segundos: 2 } · { tipo: 'strobo', destellos: 8, ms: 70 }
const FIN = { tipo: 'fundido', segundos: 2 }

// la canción como vino en el ensayo del 01/12 (87 / 88 la recorren; si los músicos cambian algo, se resincroniza sola)
const ORDEN = ['inicio', 'verso', 'verso', 'estribillo', 'verso', 'verso', 'estribillo', 'outro', 'fin']


// ============================================================
// AKAI — mapa LIVE (canales de la banda, ensayo 01/12)
//   fila 8 → canal 1, BAJO (principal): maneja el color, las franjas y su avance (lo que antes hacía el arpegio). Mute: 82
//   fila 7 → canal 10, ARPEGIO: deformación (F4), colorama por altura (V3) y sentido (V8). Mute: 83
//   fila 6 → canal 7, melodías (v08): se ven en el Akai, todavía sin efecto. Mute: botón 84
//   fila 5 → BATERÍA (no llega por MIDI): la base rítmica sale del clock (RITMO, abajo).
//            A mano: col 1-3 bombo · col 4-6 caja · col 7-8 hat. Mute: botón 85 (calla el clock; a mano sigue)
//   El canal 9 (texturas) queda afuera por ahora.
//   Los mutes 82–85 los manejan también los estados (muteBajo / muteArpegio / muteMelodias / muteBateria).
//   Mutear una fila congela esa voz: deja de recibir notas pero no se apaga de golpe.
//   Fila 1 (como la v03):
//     N11 = rotar todo 90° · N12 = mapa original (v09) · N13 / N14 libres (las voces se callan con el mute de su fila)
//     N15 = rotar la mitad derecha · N16 = atrasar la mitad derecha (200 ms)
//   Debajo de su pariente:
//     N21 / N31 (bajo N11) = bandas que se desalinean (al apagar se alinean) / bandas que respiran
//     N26 / N36 (bajo N16) = atrasar la mitad derecha más: 500 ms / 1 s (si hay varios, manda el más largo)
//   V1 (botón redondo arriba de F1) = pixelado: textura (apagado) / todo (prendido) / tiras (parpadea)
//   F1 doble sentido: al medio = como antes · abajo = bloques enormes · arriba = pixel fino
//   V2 (arriba de F2) = kaleid: textura (apagado) / mandala (prendido) / gira (parpadea)
//   V3 (arriba de F3) = colorama: fijo (apagado) / altura del bajo (prendido) / viaja con el bajo (parpadea)
//   V4 (arriba de F4) = deformación: ola negro-blanco-negro que corre (apagado) / ondas (prendido) / líquido quieto (parpadea)
//   V5 (arriba de F5) = flash de caja: flash (apagado) / strobo (prendido) / golpe a negro (parpadea)
//   V6 (arriba de F6) = pulso de bombo: agranda (apagado) / strobo (prendido) / achica (parpadea)
//   F7 = cómo avanzan las franjas · V7: continuo (apagado) / a saltos con el arpegio (prendido) / empuje del bombo (parpadea)
//   F8 = hacia dónde (0 = nada) · V8: ida y vuelta con el bajo (apagado) / choque en el centro (prendido) / vertical (parpadea)
//   87 (arriba) = parte siguiente · 88 (abajo) = anterior (ensayo o emergencia, siguen el ORDEN)
//   89 = grabador (GP_tools) · FMASTER = fundido a negro
// ============================================================
GP.midi.buttons({
  N11: 'toggle', N12: 'toggle', N15: 'toggle', N16: 'toggle',   // v09: N12 = mapa original
  N21: 'toggle', N26: 'toggle', N31: 'toggle', N36: 'toggle',
})
GP.midi.versiones({ F1: 3, F2: 3, F3: 3, F4: 3, F5: 3, F6: 3, F7: 3, F8: 3 })   // V1 pixelado: textura / todo / tiras · V2 kaleid: textura / mandala / gira · V3 colorama: fijo / altura / viaja · V4 deformación: ola / ondas / líquido
//   V5 flash: flash / strobo / a negro · V6 pulso: agranda / strobo / achica
//   V7 avance: continuo / a saltos / bombo · V8 dirección: ida y vuelta / choque / vertical
GP.midi.filas({
  8: { canal: 1,  rango: [24, 60] },   // bajo  ⚠ revisar el rango cuando llegue el MIDI real
  7: { canal: 10, rango: [36, 96] },   // arpegio  ⚠ ídem
  6: { canal: 7,  rango: [40, 96] },   // v08: melodía (el 06/12 llegó 42–92); antes canal 2
  5: { clock: true },                         // batería: el clock (abajo) + a mano · se mutea con 85 (GP_midi v1.18)
})

// v09: dos mapas de voces. N12 elige (apagado = el del 03/12, validado · prendido = el original)
const MAPAS = {
  '0312':     { voces: { 8: 'arpegio', 7: 'bajo' },           // funciones invertidas: el bajo (fila 8) maneja lo principal
                rangoArpegio: [24, 60], rangoBajo: [36, 96] },
  original:   { voces: { 6: 'arpegio', 8: 'bajo' },           // la melodía maneja las franjas, el bajo la deformación
                rangoArpegio: [40, 96], rangoBajo: [24, 60] },
}
const mapaActual = () => (window.N12 ? MAPAS.original : MAPAS['0312'])
const sonando = window._fluoSonando = window._fluoSonando || new Map()   // fila.nota → voz con la que entró
let mapaPrevio = null
const aplicarMapa = () => {
  const m = mapaActual()
  if (m === mapaPrevio) return m
  // soltar lo que estaba sonando en la voz con la que entró (así no queda una nota colgada)
  for (const [k, voz] of sonando) { const nota = Number(k.split('.')[1]); V.nota(voz, nota, 0, false) }
  sonando.clear()
  V.C.rangoArpegio = m.rangoArpegio
  V.C.rangoBajo = m.rangoBajo
  if (mapaPrevio) console.info(`[Fluorescente] mapa ${m === MAPAS.original ? 'ORIGINAL: melodía → franjas · bajo → deformación' : '03/12: bajo → franjas · arpegio → deformación'}`)
  mapaPrevio = m
  return m
}
aplicarMapa()

// los estados van después de V.init, de los botones y de las filas
GP.estados.init({
  cancion: '01_Fluorescente',
  destino: V.C,
  controles: CONTROLES,
  ...(MODO === 'partes'
    ? { partes: PARTES, fin: FIN, orden: ORDEN }   // forma nueva: la nota dice la parte
    : { estados: ESTADOS }),                        // forma vieja: cada nota pasa al siguiente
})

// manual en pantalla (2.º paso del Shift): el de la v07 + N12 (v09) (LIVE/manuales/01_Fluorescente.txt es el de la LIVE)
GP.midi.manual(`01 · FLUORESCENTE  (v07)                            Akai

FADERS (botón arriba del fader = versión)
  F1 pixelado      textura · todo · tiras        (al medio normal, abajo bloques, arriba fino)
  F2 kaleid        textura · mandala · gira
  F3 colorama      fijo · altura (fila 7) · viaja (fila 7)
  F4 deformación   ola · ondas · líquido          (cada nota de la fila 7 la empuja)
  F5 flash caja    flash · strobo · a negro
  F6 pulso bombo   agranda · strobo · achica
  F7 avance        continuo · a saltos (fila 8) · empuje del bombo
  F8 dirección     ida y vuelta (fila 7) · choque · vertical   (0 = quieto)

PADS
  N11 rotar 90°          N15 rotar la mitad derecha     N16 atrasar la mitad (200 ms)
  N12 MAPA ORIGINAL (prueba): melodía → franjas · bajo → deformación · arpegio sin efecto
  N21 bandas que se desalinean   N26 atraso 500 ms
  N31 bandas que respiran        N36 atraso 1 s

DISPARO (a mano = lo mismo que el canal)
  fila 8 · BAJO (ch 1)      LO PRINCIPAL: color de las franjas (cada nota) · altura = cuántas franjas
                            · velocidad del avance · F7 V7 a saltos
  fila 7 · ARPEGIO (ch 10)  se ve SÓLO con estos arriba:
                            F4 deformación (cada nota empuja la onda; F4 en 0 = nada)
                            F3 con V3 prendido/parpadeo (color sigue la altura / viaja)
                            F8 con V8 apagado (cada nota da vuelta el sentido)
  fila 6 · melodías (ch 7)  sin efecto (con N12 prendido: LO PRINCIPAL, las franjas, y el bajo → deformación)
  fila 5 · BATERÍA (clock)  col 1-3 bombo · 4-6 caja · 7-8 hat (pixelado, suave)
                            el clock golpea por frase (16 negras) desde el Start del DAW

MUTES   82 bajo · 83 arpegio · 84 melodías · 85 batería del clock (a mano sigue)
ESTADOS 87 siguiente (arriba) · 88 anterior (abajo) · negro hasta la 1.ª nota del ch 16
OTROS   FMASTER fundido · SHIFT ocultar / manual · REC en pantalla (clic)`)


const PIEZA_DE_COLUMNA = ['bombo', 'bombo', 'bombo', 'caja', 'caja', 'caja', 'hat', 'hat']

GP.midi.alDisparo(({ fila, columna, nota, vel, on }) => {
  // v09: la voz sale del mapa elegido con N12; el note off va a la voz con la que entró la nota
  const m = aplicarMapa()
  const clave = `${fila}.${nota}`
  if (!on && sonando.has(clave)) { V.nota(sonando.get(clave), nota, vel, false); sonando.delete(clave); return }
  const voz = m.voces[fila]
  if (voz) {
    if (on) sonando.set(clave, voz)
    V.nota(voz, nota, vel, on)
    return
  }
  // fila 5: batería a mano (siempre: el mute 85 sólo calla el clock)
  if (fila === 5 && on) {
    const pieza = PIEZA_DE_COLUMNA[columna]
    V.golpe(pieza, vel / 127 * (pieza === 'hat' ? V.C.fuerzaHat : 1))
  }
  // fila 6 (melodías): sin efecto con el mapa del 03/12 (con N12: franjas)
})
// v09: al prender o apagar N12 sin que llegue una nota, el mapa se aplica igual
clearInterval(window._fluoMapaTimer)
window._fluoMapaTimer = setInterval(aplicarMapa, 100)
GP.master?.alSalir?.(() => clearInterval(window._fluoMapaTimer))


// ============================================================
// RITMO — base rítmica desde el clock MIDI (24 pulsos por negra).
// Cuenta las negras desde el Start del DAW (o del reproductor de ensayo): un patrón de 16 = una frase de 4 compases.
// El patrón vive en V.C (ritmoBombo / ritmoCaja / ritmoHat): lo cambian las partes.
// Sin clock (o con el DAW parado) no golpea.
// ============================================================
const RITMO = window._gpRitmoFluo || (window._gpRitmoFluo = { tick: -1, corriendo: false, ultimo: 0 })
const COLUMNAS_DE_PIEZA = { bombo: [0, 1, 2], caja: [3, 4, 5], hat: [6, 7] }   // igual que a mano
const golpeEn = (patron, negra) => typeof patron === 'string' && patron.length && patron[negra % patron.length] === 'x'
window._gpMidiBus.escuchar('fluorescenteRitmo', (nombre, data) => {
  const st = data[0]
  if (st === 0xfa) { RITMO.tick = -1; RITMO.corriendo = true; return }   // Start: vuelve al compás 1
  if (st === 0xfb) { RITMO.corriendo = true; return }                    // Continue
  if (st === 0xfc) { RITMO.corriendo = false; return }                   // Stop
  if (st !== 0xf8) return
  RITMO.ultimo = performance.now()
  if (!RITMO.corriendo) return
  RITMO.tick++
  // fila 5 muteada (85 o un estado con muteBateria): el clock no golpea, pero los LEDs siguen mostrando el ritmo
  const callado = GP.midi.muteado(5)
  const golpear = (pieza, f) => {
    if (GP.midi.mostrar) GP.midi.mostrar(5, COLUMNAS_DE_PIEZA[pieza])
    if (!callado) V.golpe(pieza, f)
  }
  const t = RITMO.tick
  const fuerza = V.C.ritmoFuerza
  const hatF = fuerza * 0.7 * V.C.fuerzaHat
  const hatNum = typeof V.C.ritmoHat === 'number' ? V.C.ritmoHat | 0 : 0   // número = golpes por negra
  if (hatNum > 0 && t % Math.round(24 / hatNum) === 0) golpear('hat', hatF)
  if (t % 24 !== 0) return
  const negra = Math.floor(t / 24)   // negras desde el Start: el patrón puede durar varios compases
  if (golpeEn(V.C.ritmoHat, negra)) golpear('hat', hatF)
  if (golpeEn(V.C.ritmoBombo, negra)) golpear('bombo', fuerza)
  if (golpeEn(V.C.ritmoCaja, negra)) golpear('caja', fuerza)
})
// en el show, al pasar a otra canción el master deja de escuchar el clock de Fluorescente
if (GP.master && GP.master.alSalir) GP.master.alSalir(() => window._gpMidiBus.escuchar('fluorescenteRitmo', null))


// ============================================================
// RENDER
// ============================================================
const muteAntes = {}
update = (dt) => {
  // al mutear una fila, lo que estaba sonando del Korg ya no recibe su note-off:
  // se suelta una vez acá para que no quede "sostenido" (lo que toques a mano después sigue normal)
  for (const [fila, voz] of Object.entries(VOZ_DE_FILA)) {
    const muteada = GP.midi.muteado(Number(fila))   // fila muteada (a mano o por un estado)
    if (muteada && !muteAntes[fila]) V.soltar(voz)
    muteAntes[fila] = muteada
  }
  V.update(dt)
}

V.salida(o0)
render(o0)
