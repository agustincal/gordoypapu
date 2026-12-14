// ============================================================
// 01_Fluorescente.js  ·  LIVE/sketches/  (VERSIÓN VALIDADA — la del show del 10/12/2026)
// Copiado a LIVE el 14/12/2026 desde produccion/01_Fluorescente/sketches/01_Fluorescente_v15.js (v15, sin cambios)
//   (la anterior de LIVE quedó en LIVE/sketches/trash/01_Fluorescente_v14.js)
// 10/12/2026 (v15, sobre la de LIVE): MONTAJE NUEVO — después de Fluorescente viene un INTERLUDIO tocado por la banda.
//   · SIN CIERRE: el 65 ya no apaga la pantalla. Avanza a un ESTADO EXTRA (el 9, "interludio") como cualquier
//     nota (el master v25 la tiene en SIN_CIERRE). El fundido a negro del final se hace A MANO (FMASTER).
//   · Estado 9 nuevo, mínimo: bloques grandes casi quietos, sólo el bajo (fila 8) mueve la imagen; arpegio,
//     melodía y batería callados. Llega con un fundido de 4 s.
//   · Los estados 9, 10 y 11 de antes (nunca llegaban: la banda manda 8 notas + el 65) pasan a ser 10, 11 y 12:
//     se llega sólo a mano con 87.
//   · La batería pregrabada se calla con el 65 (como antes): en el interludio no hay batería.
// 07/12/2026 (v14 = v12, la validada, + el estado 1 curado en la v13: 'BASE Tranqui (copia)'). La v13 (con el
//   cambio de dirección descartado) no se usa: los estados se curan acá.
// 07/12/2026 (v12, sobre v11): N18 = FRENO EN SILENCIO (frenoSilencio), en vivo o por estado.
//   Prendido (como arranca) = sin notas 0,6 s, las franjas frenan hasta quedar quietas · apagado = siguen
//   moviéndose aunque no suene nada. En un estado: frenoSilencio: false / true.
// 07/12/2026 (v11, sobre v10): la FILA 6 (melodía, canal 7) tiene EL MISMO EFECTO que la fila 8 (bajo):
//   maneja lo principal (color de las franjas, cuántas franjas, velocidad del avance). Sirve para elegir
//   a quién reacciona la imagen: al bajo (fila 8) o a la melodía (fila 6), con los mutes 82 / 84.
//   La melodía usa SU PROPIO RANGO (40–96): cuando reacciona a la melodía (fila 6 abierta y 8 muteada) el
//   reparto de franjas y colores se arma sobre 40–96, así las notas agudas dan más franjas y más cambio de
//   color que el bajo: mismo efecto, sutilmente distinto.
//   De base la fila 6 está MUTEADA (lo validado no cambia): se abre con 84 o desde un estado
//   (muteMelodias: false; en el ensayo del 06/12 la melodía suena en los estados 4 a 7).
// 07/12/2026 (v10, sobre v08 — la v09 del mapa original se descartó): BATERÍA PREGRABADA en la fila 5.
//   La batería real de la canción (sacada con IA del stem del ensayo del 06/12: 1144 golpes, bombo / caja /
//   hat, cada uno con su fuerza) vive en este sketch (BATERIA_LINEA) y la toca Hydra, sin el DAW:
//   · avanza con el CLOCK del DAW (6 pulsos = una semicorchea): si la banda acelera o frena, la sigue
//   · arranca con el PRIMER 60 del canal 16 · cada nota de estado (60–64) la vuelve a poner en el compás
//     donde entraba ese estado en el ensayo (si se corrió, salta ahí) · el 65 la para
//   · sin clock (más de 0,3 s): sigue sola a BPM_BATERIA desde el último estado
//   · mute 85 la calla (los LEDs de la fila 5 siguen mostrando los golpes) · a mano, la fila 5 sigue igual
//   BATERIA = 'patron' vuelve al patrón del clock de antes (ritmoBombo / ritmoCaja / ritmoHat).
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
  frenoSilencio: 'N18',   // v12: freno en silencio (prendido = frena)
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
  { nombre: 'BASE Tranqui (copia)', pixelado: 0.00, frenoSilencio: false, muteBajo: true, muteArpegio: true, muteBateria: true },
  /* 2 · 23:34 · desde inicio */
  { nombre: 'BASE Tranqui + Fila 8 a mano', pixelado: 0.00, frenoSilencio: false, muteBajo: true, muteArpegio: true, muteBateria: true },
  /* 3 · 23:53 · desde 2 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 0.66, verKaleid: 1, colorama: 0.52 },
  /* 4 · 23:54 · desde 2 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 0.44, verPixelado: 2, colorama: 0.18, deformacion: 0.99 },
  /* 5 · 00:36 · desde 9 · nuevo · (era el 11, cambiado 03/12 23:35) */
  { nombre: 'nuevo (copia)', pixelado: 0.99, verPixelado: 2, verKaleid: 1, verColorama: 1, verDeformacion: 1, muteBateria: true, bandasRespira: true },
  /* 6 · 23:59 · desde 1 · nuevo */
  { nombre: 'nuevo (copia)', pixelado: 0 },
  /* 7 · 00:23 · desde inicio · (era el 9, cambiado 03/12 23:35) */
  { nombre: 'nuevo', pixelado: 0, verKaleid: 1, verColorama: 1, deformacion: 1.00, verDeformacion: 1, muteBajo: true, muteBateria: true, bandasRespira: true },
  /* 8 · 00:20 · desde inicio */
  { nombre: 'nuevo', pixelado: 1.00, verPixelado: 2, kaleid: 1.00, verKaleid: 1, colorama: 0.32, verColorama: 2, deformacion: 0.99, verDeformacion: 2, muteBajo: true, muteBateria: true },
  /* 9 · v15 · INTERLUDIO: entra con el 65 (sin cierre: el fundido a negro va a mano, FMASTER) */
  { nombre: 'interludio · mínimo', pixelado: 0.05, kaleid: 0, colorama: 0, deformacion: 0, flash: 0, pulso: 0,
    velocidad: 0.05, frenoSilencio: true, muteBajo: false, muteArpegio: true, muteMelodias: true, muteBateria: true,
    bandas: false, bandasRespira: false, fundido: 4 },
  /* 10 · 00:36 · desde 9 · nuevo · (era el 10, cambiado 03/12 23:43) · v15: antes el 9, sólo a mano */
  { nombre: 'nuevo (copia) (copia)', pixelado: 0.53, colorama: 0.68, muteMelodias: false, muteBateria: true },
  /* 11 · 00:10 · desde inicio · (era el 9 → antes el 7, cambiado 03/12 23:43) · v15: antes el 10, sólo a mano */
  { nombre: 'nuevo', pixelado: 0.99, colorama: 0.02, deformacion: 0.19, verDeformacion: 2, flash: 0.03 },
  /* 12 · 23:56 · desde 2 · nuevo · (era el 5, cambiado 03/12 23:35) · v15: antes el 11, sólo a mano */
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
//     N11 = rotar todo 90° · N12 / N13 / N14 libres (las voces se callan con el mute de su fila)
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
  N11: 'toggle', N15: 'toggle', N16: 'toggle',
  N21: 'toggle', N26: 'toggle', N31: 'toggle', N36: 'toggle',
  N18: 'toggle',   // v12: freno en silencio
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

const VOZ_DE_FILA = { 8: 'arpegio', 7: 'bajo', 6: 'arpegio' }   // funciones invertidas: el bajo (fila 8) maneja lo principal
                                                                 // v11: la melodía (fila 6) hace lo mismo que el bajo
// v11: rango de alturas de lo principal según a quién reacciona (grave = pocas franjas · agudo = muchas)
const RANGO_BAJO = [24, 60]      // fila 8 (como v07)
const RANGO_MELODIA = [40, 96]   // fila 6: el de la melodía (el 06/12 llegó 42–92)
const rangoPrincipal = () => (GP.midi.muteado(8) && !GP.midi.muteado(6)) ? RANGO_MELODIA : RANGO_BAJO

// los estados van después de V.init, de los botones y de las filas
GP.estados.init({
  cancion: '01_Fluorescente',
  destino: V.C,
  controles: CONTROLES,
  base: { muteMelodias: true },      // v11: la fila 6 (melodía) muteada de base; se abre con 84 o en un estado
  ...(MODO === 'partes'
    ? { partes: PARTES, fin: FIN, orden: ORDEN }   // forma nueva: la nota dice la parte
    : { estados: ESTADOS }),                        // forma vieja: cada nota pasa al siguiente
})

// manual en pantalla (2.º paso del Shift): el de la v07 (LIVE/manuales/01_Fluorescente.txt es el de la LIVE)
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
  N18 freno en silencio (prendido = sin notas, las franjas se quedan quietas)
  N21 bandas que se desalinean   N26 atraso 500 ms
  N31 bandas que respiran        N36 atraso 1 s

DISPARO (a mano = lo mismo que el canal)
  fila 8 · BAJO (ch 1)      LO PRINCIPAL: color de las franjas (cada nota) · altura = cuántas franjas
                            · velocidad del avance · F7 V7 a saltos
  fila 7 · ARPEGIO (ch 10)  se ve SÓLO con estos arriba:
                            F4 deformación (cada nota empuja la onda; F4 en 0 = nada)
                            F3 con V3 prendido/parpadeo (color sigue la altura / viaja)
                            F8 con V8 apagado (cada nota da vuelta el sentido)
  fila 6 · MELODÍA (ch 7)   lo mismo que la fila 8, en su rango (más franjas y color con lo agudo)
                            para cambiar a quién reacciona: 84 la abre (muteada de base), 82 calla el bajo
  fila 5 · BATERÍA (v10)    la batería real de la canción (pregrabada), a tempo con el clock;
                            se acomoda con cada estado · a mano: col 1-3 bombo · 4-6 caja · 7-8 hat
                            85 la calla (a mano sigue)

MUTES   82 bajo · 83 arpegio · 84 melodías · 85 batería del clock (a mano sigue)
ESTADOS 87 siguiente (arriba) · 88 anterior (abajo) · negro hasta la 1.ª nota del ch 16
        v15: el 65 NO apaga → estado 9 interludio · el fundido final va a mano (FMASTER)
OTROS   FMASTER fundido · SHIFT ocultar / manual · REC en pantalla (clic)`)


const PIEZA_DE_COLUMNA = ['bombo', 'bombo', 'bombo', 'caja', 'caja', 'caja', 'hat', 'hat']

GP.midi.alDisparo(({ fila, columna, nota, vel, on }) => {
  if (VOZ_DE_FILA[fila]) { V.nota(VOZ_DE_FILA[fila], nota, vel, on); return }
  // fila 5: batería a mano (siempre: el mute 85 sólo calla el clock)
  if (fila === 5 && on) {
    const pieza = PIEZA_DE_COLUMNA[columna]
    V.golpe(pieza, vel / 127 * (pieza === 'hat' ? V.C.fuerzaHat : 1))
  }
  // fila 6 (melodías): todavía sin efecto
})


// v10: qué toca la fila 5 sola — 'pregrabada' = la batería real de la canción · 'patron' = el patrón del clock
const BATERIA = 'pregrabada'
const BPM_BATERIA = 112   // sólo si no llega clock

// ============================================================
// RITMO — base rítmica desde el clock MIDI (24 pulsos por negra).
// Cuenta las negras desde el Start del DAW (o del reproductor de ensayo): un patrón de 16 = una frase de 4 compases.
// El patrón vive en V.C (ritmoBombo / ritmoCaja / ritmoHat): lo cambian las partes.
// Sin clock (o con el DAW parado) no golpea.
// ============================================================
const RITMO = window._gpRitmoFluo || (window._gpRitmoFluo = { tick: -1, corriendo: false, ultimo: 0 })
const COLUMNAS_DE_PIEZA = { bombo: [0, 1, 2], caja: [3, 4, 5], hat: [6, 7] }   // igual que a mano
const golpeEn = (patron, negra) => typeof patron === 'string' && patron.length && patron[negra % patron.length] === 'x'
window._gpMidiBus.escuchar('fluorescenteRitmo', BATERIA !== 'patron' ? null : (nombre, data) => {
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
// v10: BATERÍA PREGRABADA (fila 5)
// BATERIA_LINEA (sacada del ensayo del 06/12 con IA):
//   anclas  = en qué semicorchea entra cada nota de estado (1.ª = 0 · 2.ª = 160 = compás 11 · …)
//   golpes  = [semicorchea desde el 1.er 60, pieza (0 bombo · 1 caja · 2 hat), fuerza 1–127]
// ============================================================
const BATERIA_LINEA = {"anclas":[0,160,416,672,1088,1440,1696,2080],"golpes":[[12,0,82],[12,2,127],[13,0,40],[13,2,78],[14,2,67],[24,0,44],[27,0,44],[31,0,55],[32,0,53],[34,0,66],[40,0,54],[40,2,75],[42,2,54],[44,0,95],[44,2,52],[46,0,60],[46,1,81],[48,1,60],[49,0,49],[50,1,76],[52,2,84],[54,1,40],[56,0,77],[56,2,127],[58,2,78],[60,2,92],[62,2,50],[64,0,79],[64,2,53],[66,0,52],[66,1,95],[68,1,55],[72,0,75],[72,2,86],[74,2,80],[76,0,87],[76,2,99],[78,0,49],[78,1,72],[80,1,48],[82,1,66],[84,2,78],[88,0,58],[88,2,79],[90,2,40],[92,2,92],[96,0,95],[96,2,48],[98,0,70],[104,0,57],[104,2,45],[105,0,40],[108,0,110],[110,0,91],[112,2,51],[114,2,53],[118,2,43],[120,0,72],[120,2,101],[122,2,64],[124,2,58],[128,0,100],[130,0,95],[132,1,52],[136,0,75],[138,2,80],[140,0,125],[140,2,63],[142,0,114],[144,2,71],[146,1,69],[148,2,49],[152,0,64],[152,2,74],[156,2,74],[158,2,57],[160,0,61],[162,0,91],[172,0,57],[174,0,68],[177,0,46],[184,0,69],[184,2,91],[187,2,57],[192,0,119],[194,0,50],[194,1,82],[200,2,85],[204,0,79],[206,1,80],[216,0,55],[216,2,82],[224,0,123],[226,0,55],[226,1,71],[232,0,41],[232,2,53],[236,0,120],[238,0,58],[238,1,75],[248,2,54],[251,0,43],[256,0,127],[258,0,80],[264,0,94],[264,2,53],[268,0,85],[270,0,67],[280,2,62],[284,2,53],[288,0,86],[288,1,99],[290,0,63],[290,1,82],[292,2,79],[294,2,41],[296,2,97],[300,0,66],[302,0,71],[308,2,52],[310,0,42],[312,0,56],[320,0,86],[322,0,49],[324,2,40],[328,0,52],[328,2,85],[332,0,127],[334,0,54],[334,1,72],[336,2,50],[340,2,44],[344,0,58],[344,2,87],[352,0,127],[354,0,67],[354,1,79],[358,2,70],[360,0,54],[360,2,118],[362,2,60],[364,0,127],[364,2,102],[366,0,56],[366,1,84],[368,2,54],[370,1,44],[372,2,101],[374,1,42],[376,0,48],[376,2,74],[378,2,82],[379,2,55],[382,2,75],[384,0,94],[384,2,59],[386,0,67],[386,1,84],[388,2,67],[390,0,44],[392,2,72],[394,2,71],[396,0,110],[396,2,63],[398,0,47],[398,1,64],[400,1,62],[402,2,94],[404,0,40],[404,1,56],[406,1,78],[408,1,71],[410,1,56],[412,1,76],[414,1,92],[416,0,98],[416,2,116],[418,2,42],[420,2,106],[424,1,41],[425,0,41],[428,2,111],[430,0,94],[432,0,53],[432,2,100],[435,0,102],[436,2,93],[438,2,40],[440,0,88],[444,2,96],[448,0,77],[448,2,120],[451,0,127],[452,2,78],[453,2,59],[454,2,52],[456,2,82],[460,2,83],[462,0,118],[464,0,46],[464,2,80],[467,0,106],[468,2,71],[472,0,57],[472,2,91],[476,2,80],[480,0,100],[480,2,51],[483,0,52],[483,1,65],[484,2,74],[488,0,82],[488,2,88],[492,2,79],[494,0,105],[496,0,69],[496,2,83],[499,0,50],[499,1,75],[500,2,68],[504,0,49],[504,1,71],[512,0,123],[512,2,79],[515,0,113],[516,2,74],[520,0,49],[520,2,82],[524,2,73],[526,0,127],[528,0,59],[528,2,61],[531,0,69],[532,2,51],[536,0,71],[536,2,70],[537,0,48],[537,2,58],[540,0,41],[540,1,53],[542,0,53],[542,2,49],[544,0,62],[544,2,43],[547,0,64],[548,2,68],[550,0,58],[552,2,73],[556,0,64],[556,2,81],[558,0,62],[560,0,54],[560,2,89],[561,2,54],[563,0,87],[564,0,42],[564,2,56],[566,0,47],[568,0,45],[568,1,75],[570,0,43],[570,1,50],[572,0,76],[576,0,75],[576,2,66],[579,0,73],[580,2,67],[584,0,55],[584,2,81],[588,0,61],[588,2,82],[590,0,82],[592,0,64],[592,2,64],[595,0,60],[596,2,62],[600,0,55],[600,2,59],[601,0,57],[604,0,43],[604,2,60],[606,0,48],[606,2,44],[607,0,54],[607,2,54],[608,0,52],[608,2,43],[612,2,84],[619,2,70],[620,2,41],[622,0,116],[622,2,82],[624,0,52],[624,2,107],[627,0,59],[627,1,77],[628,2,77],[629,2,52],[631,2,51],[632,0,40],[636,2,73],[640,0,70],[640,2,45],[643,0,48],[643,1,82],[644,2,64],[648,2,68],[652,2,77],[654,0,127],[656,0,47],[656,2,69],[659,0,71],[659,1,89],[660,2,50],[664,0,61],[664,2,61],[668,2,61],[672,0,116],[672,2,83],[677,0,57],[678,0,116],[680,1,69],[684,2,40],[686,0,51],[686,1,58],[688,0,61],[694,0,69],[694,1,86],[696,1,89],[697,2,46],[704,0,64],[707,0,50],[707,2,54],[708,2,63],[710,0,67],[710,1,90],[712,1,68],[715,2,56],[716,2,57],[718,0,79],[720,0,44],[720,1,72],[723,1,57],[726,0,104],[727,2,60],[728,1,56],[729,2,54],[731,2,48],[732,0,85],[732,2,71],[733,2,43],[736,0,103],[736,2,85],[742,0,127],[744,2,46],[750,0,63],[752,0,58],[758,0,104],[760,0,57],[760,2,58],[761,2,42],[764,2,43],[765,2,55],[767,2,51],[768,0,127],[771,2,74],[772,2,72],[774,0,88],[775,2,49],[776,1,68],[779,2,84],[780,2,89],[782,0,95],[782,2,41],[784,0,53],[784,1,66],[787,2,89],[790,0,72],[791,1,86],[793,0,40],[793,2,44],[795,2,51],[796,0,55],[796,2,64],[797,0,55],[800,0,107],[800,2,84],[806,0,109],[808,0,42],[808,1,62],[811,2,44],[812,0,90],[814,0,54],[816,2,87],[820,2,78],[822,0,98],[824,1,88],[825,0,74],[828,2,94],[829,0,71],[831,2,47],[832,0,52],[832,2,73],[834,0,43],[835,0,66],[836,2,53],[837,0,65],[838,0,74],[840,1,61],[841,0,40],[843,2,109],[844,0,80],[844,2,81],[846,0,67],[848,2,63],[851,2,49],[854,0,97],[855,2,81],[856,2,61],[857,0,74],[859,2,94],[860,0,82],[860,2,76],[861,0,62],[864,0,75],[864,2,105],[870,0,101],[872,1,47],[875,2,45],[876,0,70],[876,2,44],[878,0,51],[879,2,40],[880,2,70],[886,0,118],[887,2,49],[888,1,43],[889,0,62],[892,2,66],[893,0,71],[896,0,83],[896,2,91],[900,2,69],[901,0,45],[902,0,69],[904,1,52],[907,2,61],[908,0,71],[908,2,97],[910,0,90],[910,2,41],[912,2,103],[915,1,40],[916,2,70],[918,0,68],[919,1,73],[920,2,41],[921,0,64],[923,2,77],[924,0,42],[924,2,105],[925,0,93],[926,2,52],[927,2,52],[928,0,84],[928,2,104],[932,0,67],[934,0,69],[936,2,53],[940,0,89],[942,0,59],[948,2,47],[950,0,87],[951,2,41],[952,1,58],[953,0,60],[955,2,41],[956,2,50],[957,0,68],[960,0,62],[964,0,83],[966,0,65],[968,1,53],[972,0,81],[974,0,79],[975,0,41],[976,2,42],[980,2,57],[982,0,75],[983,2,50],[984,2,70],[985,0,79],[988,2,64],[989,0,70],[991,0,53],[992,0,97],[992,2,72],[996,0,74],[998,0,84],[1000,1,45],[1004,0,63],[1006,0,61],[1008,2,45],[1011,2,46],[1012,2,56],[1014,0,103],[1016,2,51],[1017,0,58],[1021,0,59],[1024,0,57],[1024,2,57],[1028,0,51],[1030,0,63],[1036,0,60],[1038,0,54],[1046,0,74],[1047,1,73],[1048,2,62],[1049,0,66],[1052,1,45],[1053,0,55],[1088,0,81],[1090,0,47],[1094,2,50],[1096,0,42],[1096,2,76],[1100,0,71],[1100,2,92],[1102,0,77],[1102,2,60],[1104,2,78],[1106,2,57],[1108,2,103],[1110,1,48],[1112,1,94],[1114,2,52],[1116,2,101],[1118,0,46],[1118,2,81],[1119,0,42],[1120,0,55],[1120,1,118],[1122,0,59],[1122,1,73],[1124,2,103],[1125,0,49],[1126,2,78],[1128,0,42],[1128,1,94],[1132,0,63],[1132,1,121],[1134,0,46],[1134,1,93],[1136,2,94],[1138,0,50],[1138,2,89],[1140,2,101],[1142,0,58],[1142,2,60],[1144,0,62],[1144,2,83],[1146,2,73],[1148,2,120],[1150,2,96],[1152,0,127],[1152,2,77],[1154,0,59],[1154,1,98],[1156,2,107],[1160,0,60],[1160,1,79],[1164,0,94],[1164,1,114],[1166,0,51],[1166,1,77],[1184,0,122],[1184,2,114],[1186,0,82],[1186,2,127],[1188,2,103],[1190,2,127],[1192,0,68],[1192,2,89],[1194,2,49],[1196,0,89],[1196,2,44],[1198,0,53],[1198,1,82],[1200,2,83],[1201,2,89],[1202,1,44],[1203,0,61],[1204,2,45],[1206,2,58],[1208,0,48],[1208,1,60],[1210,2,66],[1212,2,113],[1216,0,72],[1216,2,55],[1218,0,63],[1218,2,57],[1220,2,108],[1222,0,52],[1222,2,72],[1223,0,46],[1224,0,40],[1224,1,79],[1225,0,42],[1226,2,90],[1228,0,105],[1228,2,110],[1230,0,87],[1230,2,101],[1232,0,45],[1232,2,100],[1233,0,41],[1233,2,96],[1234,1,45],[1236,2,101],[1238,2,79],[1240,0,60],[1240,2,111],[1242,2,82],[1244,2,127],[1246,1,42],[1248,0,72],[1248,2,100],[1250,0,61],[1250,2,105],[1252,2,60],[1254,2,78],[1256,0,64],[1256,2,75],[1258,2,51],[1260,0,82],[1260,2,54],[1262,0,63],[1262,2,66],[1264,2,68],[1265,2,85],[1266,2,61],[1268,2,94],[1270,2,44],[1272,0,52],[1272,2,83],[1274,2,70],[1276,2,73],[1278,2,48],[1280,0,92],[1280,2,62],[1282,0,55],[1282,1,77],[1284,2,83],[1286,2,55],[1287,2,67],[1288,0,66],[1288,2,63],[1290,2,68],[1292,0,127],[1292,2,99],[1294,0,67],[1294,1,78],[1296,2,73],[1297,2,77],[1298,1,42],[1300,2,117],[1302,2,40],[1304,2,90],[1306,2,54],[1308,2,105],[1310,2,97],[1312,0,101],[1312,2,76],[1314,0,58],[1314,2,89],[1316,2,55],[1318,2,71],[1320,1,56],[1322,2,42],[1324,0,122],[1324,2,95],[1326,0,72],[1326,2,67],[1328,2,78],[1329,2,73],[1330,2,70],[1332,2,56],[1334,2,50],[1336,0,44],[1336,2,118],[1338,2,48],[1340,2,45],[1344,0,90],[1344,2,48],[1346,0,85],[1348,2,73],[1350,2,45],[1352,0,60],[1352,2,89],[1354,2,79],[1356,0,112],[1356,2,96],[1358,0,110],[1358,2,76],[1360,2,82],[1361,2,83],[1362,1,44],[1364,2,98],[1366,2,60],[1368,0,50],[1368,2,75],[1370,2,67],[1372,1,52],[1374,2,86],[1376,0,127],[1376,2,77],[1378,0,123],[1378,2,77],[1380,2,58],[1382,2,68],[1384,0,62],[1384,2,71],[1386,2,55],[1388,0,127],[1388,2,56],[1390,0,79],[1390,2,73],[1392,2,68],[1393,2,68],[1394,2,60],[1396,2,46],[1398,2,65],[1400,0,69],[1400,2,97],[1402,2,87],[1404,2,87],[1406,2,63],[1408,0,100],[1408,2,78],[1410,0,108],[1412,2,100],[1414,2,48],[1416,0,44],[1416,1,56],[1418,2,97],[1420,0,127],[1420,2,100],[1422,0,62],[1422,2,85],[1424,2,80],[1426,2,99],[1428,2,110],[1432,0,46],[1432,2,50],[1444,2,62],[1448,0,82],[1448,2,67],[1452,1,46],[1454,0,74],[1456,0,74],[1456,2,50],[1459,0,87],[1460,2,50],[1464,0,83],[1464,2,75],[1468,2,60],[1472,0,94],[1475,0,110],[1476,2,87],[1480,0,61],[1480,2,94],[1484,1,60],[1486,0,99],[1488,0,62],[1488,2,69],[1491,0,91],[1492,2,56],[1496,0,60],[1496,2,72],[1500,1,53],[1504,0,85],[1504,2,43],[1507,0,95],[1508,2,54],[1512,0,48],[1512,2,54],[1516,2,66],[1518,0,64],[1520,2,53],[1523,0,48],[1524,2,45],[1528,0,66],[1528,2,73],[1532,0,61],[1532,2,74],[1536,0,109],[1539,0,83],[1540,2,97],[1544,0,71],[1544,2,91],[1546,2,73],[1548,2,96],[1550,0,80],[1552,0,73],[1552,2,70],[1555,0,48],[1555,1,64],[1556,2,68],[1560,0,104],[1560,2,70],[1561,0,48],[1561,2,70],[1562,0,40],[1564,0,67],[1564,2,64],[1566,0,96],[1566,2,64],[1567,0,44],[1567,2,53],[1568,0,88],[1568,2,40],[1571,0,68],[1572,0,63],[1572,2,79],[1574,0,71],[1576,0,48],[1576,2,65],[1580,0,73],[1580,2,82],[1582,0,60],[1584,0,73],[1584,2,64],[1587,0,124],[1588,1,49],[1590,0,84],[1592,0,58],[1592,2,69],[1594,0,64],[1594,2,59],[1596,0,79],[1596,2,70],[1597,0,59],[1597,2,42],[1600,0,71],[1600,2,60],[1603,0,60],[1604,2,105],[1608,0,74],[1608,2,102],[1612,0,54],[1612,1,71],[1614,0,81],[1616,0,84],[1616,2,66],[1619,0,76],[1620,1,48],[1624,0,63],[1624,2,48],[1625,0,76],[1625,2,45],[1628,0,64],[1628,2,84],[1630,0,87],[1630,2,63],[1631,0,41],[1631,2,51],[1632,0,64],[1635,0,65],[1636,0,43],[1636,1,55],[1638,0,73],[1640,2,82],[1644,0,73],[1644,1,85],[1646,0,68],[1648,0,74],[1648,2,84],[1651,0,107],[1652,1,44],[1654,0,107],[1656,2,51],[1660,0,45],[1660,1,74],[1664,0,127],[1664,2,58],[1667,0,100],[1668,1,45],[1672,0,99],[1672,2,58],[1676,0,119],[1676,2,94],[1680,0,127],[1683,0,42],[1683,1,49],[1720,0,47],[1720,2,47],[1721,0,63],[1721,2,43],[1724,0,75],[1724,2,71],[1726,0,127],[1727,2,49],[1728,0,70],[1729,2,58],[1730,2,68],[1732,2,43],[1733,2,78],[1734,0,106],[1736,1,79],[1737,2,53],[1739,2,54],[1740,2,52],[1742,0,84],[1742,2,70],[1743,2,53],[1744,0,69],[1744,2,59],[1745,2,82],[1746,2,52],[1749,2,43],[1750,0,127],[1750,2,43],[1751,2,42],[1752,1,61],[1753,2,45],[1754,2,49],[1756,2,53],[1757,2,41],[1759,2,56],[1760,0,119],[1760,2,79],[1766,0,83],[1767,2,44],[1768,1,56],[1770,2,68],[1771,2,56],[1772,2,59],[1774,0,81],[1774,2,72],[1776,0,62],[1776,1,71],[1777,2,71],[1778,2,67],[1779,2,71],[1782,0,110],[1783,2,80],[1784,1,58],[1785,2,57],[1787,2,71],[1788,2,69],[1790,2,69],[1792,0,65],[1792,2,47],[1793,2,56],[1794,2,51],[1796,2,40],[1797,2,88],[1798,0,81],[1800,1,52],[1824,0,109],[1828,2,42],[1830,0,77],[1832,2,49],[1836,2,49],[1838,0,95],[1840,0,63],[1843,2,52],[1846,0,67],[1848,1,51],[1851,2,49],[1852,2,62],[1854,2,55],[1856,0,85],[1859,0,43],[1860,0,48],[1860,2,49],[1862,0,48],[1864,2,46],[1868,0,69],[1868,2,43],[1869,0,42],[1870,0,42],[1872,0,53],[1876,2,58],[1877,0,41],[1878,0,102],[1880,2,65],[1881,0,78],[1883,2,48],[1884,0,40],[1884,1,74],[1885,0,76],[1887,0,43],[1887,2,53],[1888,0,43],[1888,2,75],[1892,2,40],[1893,0,60],[1894,0,71],[1896,2,62],[1900,0,65],[1900,2,62],[1902,0,99],[1904,0,48],[1904,2,55],[1907,2,64],[1908,2,68],[1910,0,76],[1911,2,98],[1912,1,57],[1915,2,60],[1916,2,62],[1918,2,43],[1920,0,56],[1923,0,41],[1924,0,43],[1924,2,44],[1925,0,43],[1926,0,59],[1928,1,46],[1929,0,45],[1932,2,49],[1934,0,52],[1936,0,66],[1940,2,64],[1942,0,57],[1943,2,47],[1944,0,56],[1944,2,79],[1945,0,41],[1947,0,50],[1947,2,47],[1948,1,59],[1949,0,60],[1951,0,40],[1951,2,59],[1952,0,46],[1952,2,89],[1954,0,47],[1958,0,53],[1960,0,58],[1960,2,47],[1963,0,65],[1966,0,51],[1968,0,64],[1972,2,64],[1974,0,71],[1984,0,106],[1987,0,43],[1988,2,44],[1990,0,68],[1992,1,49],[1995,0,44],[1998,0,64],[2000,0,73],[2004,2,62],[2006,0,84],[2007,2,68],[2008,0,91],[2008,2,87],[2009,0,82],[2011,2,55],[2012,0,73],[2012,2,97],[2013,0,77],[2015,2,52],[2016,0,70],[2016,2,79],[2020,2,44],[2022,0,80],[2024,1,57],[2030,0,99],[2032,0,71],[2036,2,56],[2038,0,99],[2040,2,50],[2048,0,84],[2054,0,107],[2062,0,75],[2064,0,46],[2070,0,51],[2072,0,58],[2076,0,66],[2077,0,43],[2080,0,84],[2084,0,52],[2084,1,80],[2086,0,64],[2088,2,80],[2092,0,52],[2094,0,63],[2097,2,61],[2098,2,45],[2102,0,85],[2102,2,42],[2104,1,64],[2105,0,58],[2106,2,44],[2109,0,42],[2109,1,52],[2112,0,93],[2113,2,61],[2115,2,73],[2116,0,45],[2116,1,57],[2118,0,45],[2118,1,65],[2120,2,56],[2124,0,57],[2126,0,52],[2131,2,45],[2134,0,71],[2137,0,56],[2140,0,44],[2140,1,59],[2141,0,56],[2144,0,51],[2146,0,58],[2148,0,55],[2149,2,45],[2150,0,48],[2152,2,87],[2156,0,49],[2158,0,49],[2161,2,47],[2166,0,66],[2168,2,56],[2169,0,60],[2173,0,48],[2176,0,44],[2180,0,61],[2182,0,40],[2184,2,100],[2188,0,57],[2190,0,52],[2195,0,42],[2196,0,41],[2198,0,70],[2199,1,58],[2200,2,40],[2201,0,69],[2204,2,41],[2205,0,61]]}
const PIEZAS = ['bombo', 'caja', 'hat']
const BAT = window._gpBatFluo = window._gpBatFluo || {}
Object.assign(BAT, { sonando: false, cuenta: 0, tick: 0, tf: 0, ultimoClock: 0, ultimoPaso: -1 })
BAT.porPaso = new Map()
for (const [paso, pieza, vel] of BATERIA_LINEA.golpes) {
  if (!BAT.porPaso.has(paso)) BAT.porPaso.set(paso, [])
  BAT.porPaso.get(paso).push([pieza, vel])
}
const dispararPaso = (paso) => {
  if (paso === BAT.ultimoPaso) return                 // nunca dos veces la misma semicorchea
  BAT.ultimoPaso = paso
  const g = BAT.porPaso.get(paso)
  if (!g) return
  const callado = GP.midi.muteado(5)                  // mute 85 (o un estado con muteBateria)
  for (const [i, vel] of g) {
    const pieza = PIEZAS[i]
    if (GP.midi.mostrar) GP.midi.mostrar(5, COLUMNAS_DE_PIEZA[pieza])
    if (!callado) V.golpe(pieza, vel / 127 * (pieza === 'hat' ? V.C.fuerzaHat : 1))
  }
}
const irAPaso = (paso) => {
  const yaSono = BAT.sonando && BAT.ultimoPaso === paso   // el clock ya tocó esa semicorchea: no repetir
  BAT.tick = paso * 6; BAT.tf = 0; BAT.sonando = true
  if (!yaSono) { BAT.ultimoPaso = -1; dispararPaso(paso) }
}
const busBat = window._gpMidiBus
busBat.escuchar('fluorescenteBateria', BATERIA !== 'pregrabada' ? null : (nombre, data) => {
  const st = data[0]
  if (st === 0xfa) { BAT.cuenta = 0; BAT.sonando = false; return }    // Start: espera el primer 60
  if (st === 0xfc) { BAT.sonando = false; return }                    // Stop
  if (st === 0xf8) {                                                  // clock: 6 pulsos = una semicorchea
    BAT.ultimoClock = performance.now()
    if (!BAT.sonando) return
    BAT.tick++
    if (BAT.tick % 6 === 0) dispararPaso(BAT.tick / 6)
    return
  }
  // notas de estado (canal 16) de la banda
  if ((st & 0xf0) !== 0x90 || (st & 0x0f) !== 15 || !(data[2] > 0)) return
  if (GP.midi.config && GP.midi.config.akai.test(nombre)) return
  if (busBat.ignorar && busBat.ignorar(nombre, data)) return         // filtro de GP_midi
  const n = data[1]
  if (n === 65) { BAT.sonando = false; BAT.cuenta = 0; return }     // fin: se calla
  if (n < 60 || n > 64) return
  BAT.cuenta++
  const ancla = BATERIA_LINEA.anclas[BAT.cuenta - 1]
  if (ancla != null) irAPaso(ancla)                                   // vuelve a ponerse en su compás
  else if (!BAT.sonando) irAPaso(0)
})
// sin clock: sigue sola a BPM_BATERIA
clearInterval(window._gpBatFluoTimer)
let batPrev = performance.now()
window._gpBatFluoTimer = setInterval(() => {
  const ahora = performance.now(), dt = ahora - batPrev
  batPrev = ahora
  if (BATERIA !== 'pregrabada' || !BAT.sonando || ahora - BAT.ultimoClock < 300) return
  BAT.tf += dt * 24 * BPM_BATERIA / 60000
  while (BAT.tf >= 1) { BAT.tf -= 1; BAT.tick++; if (BAT.tick % 6 === 0) dispararPaso(BAT.tick / 6) }
}, 10)
GP.master?.alSalir?.(() => { busBat.escuchar('fluorescenteBateria', null); clearInterval(window._gpBatFluoTimer) })


// ============================================================
// RENDER
// ============================================================
const muteAntes = {}
update = (dt) => {
  V.C.rangoArpegio = rangoPrincipal()   // v11: melodía (fila 6 sola) → su propio rango · si no, el del bajo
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
