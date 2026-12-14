// ============================================================
// 05_Perdido.js  ·  LIVE/sketches/  (VERSIÓN VALIDADA — única en LIVE; los cambios se hacen en produccion y se copian acá)
// Copiado a LIVE el 04/11/2026 desde produccion/05_Perdido/sketches/05_Perdido_v05.js
// Canción: 05_Perdido (Gordo y Papu) · Fase 3 (desarrollo)
// Rol: sketch de la canción — configuración, estados y ruteo.
//      El motor vive en produccion/05_Perdido/arq/GP_05_Perdido__visual.js
// Actualizado: 04/11/2026 (v05: GP.midi.shiftDirecto() — el motor recibe el SHIFT al apretar y al soltar,
//              así andan SHIFT + fader / botones / 82-85 · sin Akai: SMC-Mixer + JP-Mini, ver abajo)
//              29/10/2026 (v04: estados 1-5 rehechos por Agustín a partir de capturas)
//              22/10/2026 (v03: los 4 videos (bolsa, ropa, lluvia, globitos) optimizados en
//              produccion/05_Perdido/assets/, repartidos en los estados)
//              22/10/2026 (v02: SHIFT + fader = contraste de cada etapa (motor v1.1); los faders los
//              maneja el motor, con toma suave después de usar SHIFT)
//              22/10/2026 (v01: primera versión — procesador de video en cadena,
//              8 etapas × 8 familias en el Akai, 13 estados del análisis del audio)
// ============================================================
//
// Ensayo sin músicos: en el panel de GP_tools cargá
//   midi  → produccion/05_Perdido/ensayo/05_Perdido_ensayo_interpretado_midi.json
//   audio → produccion/05_Perdido/ensayo/Perdido - MST V2.mp3
// y antes de dar ▶: GP.estados.reiniciar() en la consola.
//
// Para diseñar sin el Akai, en la consola:
//   GP.perdido.catalogo()                                  todas las familias y variantes
//   GP.perdido.poner(3, 'color', 'canales', { entrada: 'bajo' })
//   GP.perdido.golpe('bateria')                            simula un golpe de batería
//   GP.perdido.ver()                                       la cadena en una tabla
//   Ctrl+Alt+E suspender estados · Ctrl+Alt+C copiar el estado actual (para pegarlo en ESTADOS)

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
const archivo = ruta => `https://raw.githubusercontent.com/agustincal/gordoypapu/${GP_SHA}/${ruta}`

await cargarGP('LIVE/arq/GP_midi.js')                                   // Akai: faders, LEDs, FMASTER fundido
await cargarGP('LIVE/arq/GP_tools.js')                                  // SÓLO ENSAYO: grabador (89), panel, reproductor → en el show, borrá esta línea
await cargarGP('LIVE/arq/GP_estados.js')                                // estados: cada nota del canal 16 pasa al siguiente
await cargarGP('LIVE/arq/GP_05_Perdido__visual.js')    // el procesador en cadena

if (GP.tools) { GP.tools.init({ cancion: '05_Perdido' }); GP.tools.panel() }
await GP.midi.start()

const V = GP.perdido


// ============================================================
// BASE — cómo se ve la canción cuando ningún estado dice otra cosa.
// Es también el "inicio" (antes de la primera nota del canal 16).
// Se puede cambiar en vivo: V.C.reposo = 0.1 + Ctrl+Enter
// ============================================================
V.init({
  bpm: 70,                      // tempo propio, sólo si no llega clock MIDI (Perdido: 70)

  // ---- videos: hasta 4 (SHIFT + 82..85 los elige; los estados también, con video: 'nombre') ----
  //   optimizados para Hydra (sin audio, 720p o menos, 30 fps): los originales siguen en assets/globitos/
  videos: [
    archivo('produccion/05_Perdido/assets/bolsa.mp4'),      // 1 · SHIFT+82 · la bolsa que vuela (640×480, 3 min)
    archivo('produccion/05_Perdido/assets/ropa.mp4'),       // 2 · SHIFT+83 · ropa tendida en los balcones (720p, 24 s)
    archivo('produccion/05_Perdido/assets/lluvia.mp4'),     // 3 · SHIFT+84 · lluvia, blanco y negro (720p, 10 s)
    archivo('produccion/05_Perdido/assets/globitos.mp4'),   // 4 · SHIFT+85 · azotea con globitos (vertical, 31 s)
  ],
  video: 'bolsa',               // por nombre (el archivo sin .mp4); en los estados, siempre por nombre
  encuadre: 'llenar',           // 'llenar' (recorta sin deformar) · 'repetir' (entero, repetido a los costados) · 'estirar'
  velVideo: 1,

  // ---- la cadena: 8 etapas, columna 1 → columna 8 ----
  //   'familia.variante@entrada'  ·  '-' = bypass  ·  @entrada: bajo | bateria | melodia | extra | - (sola, con el tempo)
  //   familias (fila del Akai): desplaza (8) · feedback (7) · color (6) · contorno (5)
  //                             simetria (4) · deforma (3) · glitch (2) · estela (1)
  cadena: ['-', '-', 'color.colorama@-', '-', '-', 'glitch.vhs@-', '-', '-'],
  modo: 'TTTTTTTT',             // T transformación · M mezcla (una letra por columna)
  f1: 0.5, f2: 0.5, f3: 0.25, f4: 0.5, f5: 0.5, f6: 0.35, f7: 0.5, f8: 0.5,
  c1: 0, c2: 0, c3: 0, c4: 0, c5: 0, c6: 0, c7: 0, c8: 0,   // contraste de cada etapa (SHIFT + fader): -1 lavado · 0 neutro · 1 duro

  // ---- cómo responden a la música ----
  reposo: 0.25,                 // con entrada: cuánto queda del efecto cuando no suena
  sostenido: 0.8,               // bajo y melodía: nivel mientras la nota sigue sonando
  pulsoAuto: 1,                 // sin entrada: un golpe propio cada negra
  golpeAlCambiar: true,         // cada cambio de estado sacude todas las etapas

  // ---- entradas MIDI: canal y botón (82-85). Rangos del análisis del audio ----
  entradas: {
    bajo:    { canal: 1,  boton: 82, led: 'verde',         caida: 1,    rango: [25, 49] },
    bateria: { canal: 10, boton: 83, led: 'rojo',          caida: 0.35, acento: [38, 39, 40] },   // 37 bombo · 38 caja (acento)
    melodia: { canal: 2,  boton: 84, led: 'amarillo',      caida: 0.6,  rango: [64, 91] },
    extra:   { canal: 3,  boton: 85, led: 'verdeParpadeo', caida: 0.5,  rango: [36, 96] },        // libre, para el cableado nuevo
  },
})


// ============================================================
// CONTROLES — en Perdido los faders los maneja el motor (F = intensidad, SHIFT + F = contraste),
// así los estados igual guardan f1..f8 y c1..c8 pero ningún control de GP_estados los pisa.
// ============================================================
const CONTROLES = {}


// ============================================================
// ESTADOS — cada nota del canal 16 pasa al siguiente.
// Los 13 cortes del análisis del audio (70 BPM). Cada estado anota sólo lo que cambia
// respecto de la BASE. fundido = segundos que tardan los faders en llegar
// (la cadena cambia al instante, tapada por el golpe de cambio de estado).
// Videos (por nombre): bolsa · ropa · lluvia · globitos
// Orden de rack que se repite: 1 desplaza · 2 deforma · 3 color · 4 contorno ·
//                              5 simetría · 6 glitch · 7 feedback · 8 estela
// ============================================================
const ESTADOS = [
  /*  1 · 0:03 */ { nombre: 'intro', video: 'globitos', cadena: ['-', '-', '-', '-', '-', '-', '-', '-'], f2: 0.09, f3: 0.00, f6: 0, f1: 0.54, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /*  2 · 0:09 */ { nombre: 'entra el bombo', video: 'globitos', cadena: ['estela.movimiento@-', '-', '-', '-', '-', '-', '-', '-'], f2: 0.09, f3: 0.00, f6: 0, f1: 0.54, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /*  3 · 0:30 */ { nombre: 'corte', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.remolino@bajo', '-', '-', '-', '-', '-', '-'], f2: 0.16, f3: 0.00, f6: 0, f1: 0.54, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /*  4 · 0:44 */ { nombre: 'vuelve', video: 'globitos', cadena: ['estela.movimiento@-', 'contorno.recorte@-', 'deforma.lente@-', '-', '-', '-', '-', '-'], f2: 0.16, f3: 0.03, f6: 0, f1: 0.54, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /*  5 · 1:11 */ { nombre: 'subida', video: 'globitos', cadena: ['estela.movimiento@-', 'contorno.recorte@-', 'deforma.lente@-', 'color.colorama@-', '-', '-', '-', '-'], f2: 0.00, f3: 1.00, f6: 0, f1: 0.93, modo: 'TTTTMTTT', f4: 0.80, f7: 0, f5: 0.60 },
  /*  6 · 1:25 */ { nombre: 'sub', video: 'globitos',
                    cadena: ['desplaza.franjas@bateria', 'deforma.ondas@bajo', 'color.canales@bajo', 'contorno.contraste@-', 'simetria.cuatro@bateria', 'glitch.rasgado@bateria', 'feedback.sandin@-', '-'],
                    modo: 'TTTTMTTT', f1: 0.6, f2: 0.7, f3: 0.6, f4: 0.4, f5: 0.6, f6: 0.7, f7: 0.6 },
                  //   lo más fuerte: todo a la vez, colores corridos y simetría de 4 con el bombo
  /*  7 · 1:39 */ { como: 6, nombre: 'sub + hats', video: 'globitos',
                    cadena: ['desplaza.franjas@bateria', 'deforma.ondas@bajo', 'color.canales@bajo', 'contorno.contraste@-', 'simetria.tres@bateria', 'glitch.canales@bateria', 'feedback.sandin@-', 'estela.congelar@bateria'],
                    f8: 0.5 },
                  //   + cuadros congelados con cada golpe de batería
  /*  8 · 1:52 */ { nombre: 'sub brillo', video: 'ropa',
                    cadena: ['desplaza.corre@bajo', 'deforma.lente@bajo', 'color.tono@melodia', 'contorno.bordes@-', '-', 'glitch.canales@bateria', 'feedback.sandin@-', 'estela.estela@-'],
                    modo: 'TTTMTTTT', f1: 0.5, f2: 0.6, f3: 0.6, f4: 0.6, f6: 0.6, f7: 0.5, f8: 0.4 },
                  //   bordes de luz mezclados con la imagen; la melodía cambia el tono
  /*  9 · 2:03 */ { nombre: 'hueco', video: 'lluvia',
                    cadena: ['-', '-', 'color.poster@-', 'contorno.umbral@-', '-', '-', '-', 'estela.congelar@-'],
                    f3: 0.8, f4: 1, f8: 1, fundido: 0 },
                  //   un compás vacío: blanco y negro duro, imagen congelada a tempo
  /* 10 · 2:06 */ { nombre: 'grave F', video: 'globitos',
                    cadena: ['desplaza.rueda@bajo', 'deforma.remolino@bajo', 'color.invierte@bateria', '-', 'simetria.ocho@bateria', 'glitch.vhs@-', 'feedback.tunel@bajo', '-'],
                    modo: 'TTTTMTTT', f1: 0.4, f2: 0.6, f3: 0.5, f5: 0.6, f6: 0.6, f7: 0.6 },
                  //   otra parte: la imagen rueda como un VHS sin tracking, caleidoscopio de 8 con el bombo
  /* 11 · 2:37 */ { nombre: 'respira', video: 'lluvia',
                    cadena: ['-', 'deforma.ruido@-', 'color.colorama@melodia', '-', '-', '-', 'feedback.deriva@-', 'estela.estela@-'],
                    f2: 0.3, f3: 0.4, f7: 0.5, f8: 0.6, fundido: 3 },
                  //   se van los agudos y el bombo: todo se derrite despacio
  /* 12 · 2:47 */ { nombre: 'final', video: 'bolsa',
                    cadena: ['desplaza.franjas@bateria', 'deforma.ondas@bajo', 'color.canales@bajo', 'contorno.bordes@bateria', 'simetria.cuatro@bateria', 'glitch.saltos@bateria', 'feedback.sandin@bajo', 'estela.congelar@bateria'],
                    modo: 'TTTMMTTT', f1: 0.6, f2: 0.6, f3: 0.6, f4: 0.5, f5: 0.5, f6: 0.7, f7: 0.6, f8: 0.5 },
                  //   vuelve todo, las 8 etapas prendidas
  /* 13 · 3:11 */ { nombre: 'cierre', video: 'bolsa',
                    cadena: ['-', '-', 'color.colorama@-', '-', '-', 'glitch.vhs@-', 'feedback.tunel@-', 'estela.estela@-'],
                    f3: 0.3, f6: 0.5, f7: 0.8, f8: 0.9, fundido: 4 },
                  //   la cola: túnel y estela larga. El negro final con FMASTER
  /* 1 · 22:55 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ondas@bajo', '-', '-', '-', '-', '-', '-'], f2: 0.27, f3: 0, f6: 0, f1: 0.67, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /* 2 · 22:55 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ondas@bajo', '-', '-', '-', '-', '-', '-'], f2: 0.27, f3: 0, f6: 0, f1: 0.67, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /* 3 · 22:57 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ondas@bajo', 'contorno.umbral@-', '-', '-', '-', '-', '-'], f2: 0.27, f3: 0.35, f6: 0, f1: 0.67, modo: 'TTTTMTTT', f4: 0.40, f7: 0, f5: 0.60 },
  /* 4 · 23:00 · desde 4 · vuelve */
  { nombre: 'vuelve (copia)', video: 'globitos', cadena: ['feedback.deriva@-', 'contorno.bordes@-', 'deforma.lente@-', '-', '-', '-', '-', '-'], f2: 0.20, f3: 0.03, f6: 0, f1: 1.00, modo: 'TTTTMTTT', f4: 0.40, f7: 0.36, f5: 0.60 },
  /* 5 · 23:02 · desde 4 · vuelve */
  { nombre: 'vuelve (copia)', video: 'ropa', cadena: ['feedback.deriva@-', 'contorno.bordes@-', 'deforma.lente@-', '-', '-', '-', 'color.poster@-', '-'], f2: 0.20, f3: 0.03, f6: 0, f1: 1, modo: 'TTTTMTTT', f4: 0.40, f7: 0.93, f5: 0.60, f8: 0 },
  /* 6 · 23:06 · desde 4 · vuelve */
  { nombre: 'vuelve (copia)', cadena: ['-', 'contorno.recorte@-', 'color.colorama@-', '-', '-', '-', '-', '-'], f2: 0.64, f3: 0.72, f6: 1, f1: 0.20, modo: 'TTTTMTTT', f4: 0.81, f7: 0.96, f5: 1, f8: 0 },
  /* 7 · 23:08 · desde 6 · sub */
  { nombre: 'sub (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ruido@bajo', 'color.canales@bajo', 'contorno.contraste@-', 'simetria.cuatro@bateria', 'glitch.rasgado@bateria', 'feedback.sandin@-', '-'], f2: 0.70, f3: 0.60, f6: 0.70, f1: 0.46, modo: 'TTTTMTTT', f4: 0.40, f7: 0.60, f5: 0.60 },
  /* 8 · 23:08 · desde 6 · sub */
  { nombre: 'sub (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ruido@bajo', '-', 'contorno.umbral@-', 'contorno.umbral@-', 'glitch.rasgado@bateria', 'feedback.sandin@-', '-'], f2: 0.70, f3: 0.60, f6: 0.70, f1: 0.46, modo: 'TTTTMTTT', f4: 0.40, f7: 0.60, f5: 0.60 },
  /* 9 · 23:09 · desde 6 · sub */
  { nombre: 'sub (copia)', video: 'globitos', cadena: ['estela.movimiento@-', 'deforma.ruido@bajo', '-', 'contorno.umbral@-', 'contorno.umbral@-', 'estela.estela@-', 'feedback.sandin@-', '-'], f2: 0.70, f3: 0.60, f6: 0.70, f1: 0.46, modo: 'TTTTMTTT', f4: 0.40, f7: 0.60 },
  /* 10 · 23:12 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'lluvia', cadena: ['desplaza.franjas@bateria', '-', 'estela.luz@-', 'color.colorama@-', '-', '-', '-', '-'], f2: 0.80, f3: 0.40, f6: 0, f1: 1.00, modo: 'TTTTMTTT', f4: 0.66, f7: 0, f5: 0.60 },
  /* 11 · 23:12 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'lluvia', cadena: ['desplaza.franjas@bateria', '-', 'estela.luz@-', 'color.colorama@-', 'deforma.ondas@-', '-', '-', '-'], f2: 0.80, f3: 0.40, f6: 0, f1: 1, modo: 'TTTTMTTT', f4: 0.66, f7: 0, f5: 0.46 },
  /* 12 · 23:13 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', video: 'lluvia', cadena: ['desplaza.franjas@bateria', '-', 'estela.luz@-', 'color.colorama@-', 'deforma.remolino@-', 'contorno.recorte@-', '-', '-'], f2: 0.80, f3: 0.40, f6: 0.78, f1: 1, modo: 'TTTTMTTT', f4: 0.66, f7: 0, f5: 0.46 },
  /* 13 · 23:55 · desde 2 · entra el bombo */
  { nombre: 'entra el bombo (copia)', cadena: ['contorno.umbral@-', 'contorno.recorte@-', 'color.colorama@-', '-', '-', '-', '-', '-'], f2: 0.39, f3: 0.46, f6: 0, f1: 0.35, modo: 'TTTTMTTT', f4: 0.29, f7: 0, f5: 0.60 },
]


// ============================================================
// AKAI — en Perdido la grilla NO es el mapa LIVE de las otras canciones:
// es el procesador.
//   COLUMNA = etapa (1 → 8, en cadena) · FILA = familia (arriba → abajo):
//     8 desplaza · 7 feedback · 6 color · 5 contorno · 4 simetría · 3 deforma · 2 glitch · 1 estela
//   pad = elige el módulo · tocar el pad prendido = bypass de la etapa
//   color del pad = entrada: verde bajo · rojo batería · amarillo melodía · verde parpadeo extra
//                            amarillo parpadeo = sin entrada (con el tempo) · se apaga un instante cuando suena
//   F1..F8 = intensidad de cada etapa · SHIFT + F1..F8 = contraste de esa etapa (al medio = neutro)
//     después de usar SHIFT, el fader vuelve a mandar la intensidad cuando pasa por su valor (↕ en el panel)
//   FMASTER = fundido a negro
//   botones de abajo (64-71) = siguiente variante · LED: apagado bypass · prendido transf. · parpadea mezcla
//   SHIFT + botón de abajo = transformación ↔ mezcla
//   82 bajo · 83 batería · 84 melodía · 85 extra = prender / apagar la entrada (parpadea = apagada)
//   86 = asignación: 86 → pad → 82..85 (la misma otra vez la saca) → 86 para salir
//   SHIFT + 82..85 = video 1..4 · SHIFT solo = ocultar código y paneles
//   87 / 88 = estado anterior / siguiente · 89 = grabador (GP_tools)
// ============================================================
GP.midi.filas({})               // sin filas de disparo: la grilla es del procesador
GP.midi.buttons([])
GP.midi.versiones({})           // los botones 64-71 son de las variantes
GP.midi.alDisparo(() => {})

// los estados van después de V.init y de la consola
GP.estados.init({
  cancion: '05_Perdido',
  destino: V.C,
  controles: CONTROLES,
  estados: ESTADOS,
  alEntrar: () => V.alEntrarEstado(),   // cada cambio sacude todas las etapas (tapa el salto)
})

// todo lo que entra: Akai, Korg, clock
GP.midi.alMensaje((nombre, data) => V.midi(nombre, data))
// el motor maneja el SHIFT (SHIFT + fader = contraste, etc.): que le llegue al apretar y al soltar
GP.midi.shiftDirecto(true)

// Sin Akai (GP_midi v1.12): SMC-Mixer + JP-Mini entran como si fueran el Akai.
//   grilla: filas 1-4 = botones de la SMC · filas 5-8 = JP-Mini bank 1 (5 y 6) y bank 2 (7 y 8)
//   perillas 1-8 de la SMC = botones 64-71 (siguiente variante) · SHIFT (■ stop) + perilla = modo T/M
//   flechas ↑ ↓ ← → = 82-85 entradas (SHIFT + flecha = video) · JP-Mini bank 3 PAD 13 = 86 asignación
//   ⏪ ⏩ mantenidos = fundido · ⏮ ⏭ estados · ▶ grabador · ⏸ pausar estados


// ============================================================
// RENDER
// ============================================================
update = () => V.update()

V.salida(o0)                    // la cadena termina en o0 (usa o1, o2 de buffers y o3 de memoria)
render(o0)
