// ============================================================
// 05_Perdido.js  ·  LIVE/sketches/  (VERSIÓN VALIDADA — la del show del 10/12/2026)
// 14/12/2026 (ORDEN FINAL: los medios se mudaron a LIVE/medios/05_Perdido/ — sólo cambió la ruta, nada más)
// Copiado a LIVE el 14/12/2026 desde produccion/05_Perdido/sketches/05_Perdido_v09.js (v09, propuesta F, sin cambios)
//   (la anterior de LIVE quedó en LIVE/sketches/trash/05_Perdido_v05.js)
// Canción: 05_Perdido (Gordo y Papu)
// 09/12/2026 (v06: 5 PROPUESTAS DE ESTADOS para comparar y curar —
//   · 7 estados cada una, uno por cada nota 60 del canal 16 del ensayo del 06/12
//   · A y B: armadas con los 26 estados curados en ensayo · C, D y E: nuevas
//   · ENTRADAS NUEVAS, según el MIDI del ensayo del 06/12 (ya no llega batería ni el canal 2):
//       82 bajo = canal 1 · 83 arpegio = canal 10 · 84 melodía = canal 7 · 85 acordes = canal 9
//   · CAMBIAR DE PROPUESTA: Ctrl+Alt+P (A → B → C → D → E → A). Se queda en el mismo estado,
//     así comparás el mismo momento de la canción. Abajo a la izquierda dice cuál estás viendo.
//     En la consola: GP.perdido.propuesta('C')
//   · los 26 estados de antes quedaron en LIVE/sketches/05_Perdido.js (sin tocar))
// 09/12/2026 (v07, sobre v06: ANIMACIONES en las propuestas C, D y E (GP_estados v1.12-1.13):
//   [desde, hasta, segundos, 'suave'] = rampa · [desde, hasta, segundos, 'azar'] = salta al azar cada tantos
//   segundos (0.86 = una negra a 70 BPM · 1.71 = dos · 3.43 = un compás). A y B quedan como estaban.
//   El cartel de la propuesta pasa a la derecha, arriba de la línea de tiempo del ensayo)
// 09/12/2026 (v08, sobre v07: EMPIEZA CON EL 61 — el primer 60 del ensayo del 06/12 (0:00) lo manda el DAW solo
//   al arrancar: ya no cuenta (master v20 + GP_estados v1.15). Se sacó el estado "arranque" de las 5 propuestas:
//   ahora son 6, y el 1 es el que entra con el 61 (0:03))
// 10/12/2026 (v09, sobre v08: PROPUESTA F = LA DEL SHOW, mezclada por Agus: 1 D1 · 2 D6 · 3 C2 · 4 C1 · 5 C6 · 6 A1 · 7 A2 · 8 B6.
//   Arranca siempre en F. Ctrl+Alt+P sigue cambiando a las otras si hace falta)
// Rol: sketch de la canción — configuración, estados y ruteo. Motor: LIVE/arq/GP_05_Perdido__visual.js
// ============================================================
//
// Para diseñar sin el Akai, en la consola:
//   GP.perdido.catalogo()                                  todas las familias y variantes
//   GP.perdido.poner(3, 'color', 'canales', { entrada: 'bajo' })
//   GP.perdido.golpe('arpegio')                            simula una nota del arpegio
//   GP.perdido.ver()                                       la cadena en una tabla
//   Ctrl+Alt+E suspender estados · Ctrl+Alt+C copiar el estado actual (para pegarlo en una propuesta)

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
    archivo('LIVE/medios/05_Perdido/bolsa.mp4'),      // 1 · SHIFT+82 · la bolsa que vuela (640×480, 3 min)
    archivo('LIVE/medios/05_Perdido/ropa.mp4'),       // 2 · SHIFT+83 · ropa tendida en los balcones (720p, 24 s)
    archivo('LIVE/medios/05_Perdido/lluvia.mp4'),     // 3 · SHIFT+84 · lluvia, blanco y negro (720p, 10 s)
    archivo('LIVE/medios/05_Perdido/globitos.mp4'),   // 4 · SHIFT+85 · azotea con globitos (vertical, 31 s)
  ],
  video: 'bolsa',               // por nombre (el archivo sin .mp4); en los estados, siempre por nombre
  encuadre: 'llenar',           // 'llenar' (recorta sin deformar) · 'repetir' (entero, repetido a los costados) · 'estirar'
  velVideo: 1,

  // ---- la cadena: 8 etapas, columna 1 → columna 8 ----
  //   'familia.variante@entrada'  ·  '-' = bypass  ·  @entrada: bajo | arpegio | melodia | acordes | - (sola, con el tempo)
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

  // ---- entradas MIDI: canal y botón (82-85) · v06: según el ensayo del 06/12 ----
  //   arpegio: acento: [] = golpe corto (no se sostiene mientras dura la nota, como la batería de antes)
  entradas: {
    bajo:    { canal: 1,  boton: 82, led: 'verde',         caida: 1,    rango: [24, 44] },
    arpegio: { canal: 10, boton: 83, led: 'rojo',          caida: 0.35, rango: [60, 75], acento: [] },
    melodia: { canal: 7,  boton: 84, led: 'amarillo',      caida: 0.6,  rango: [48, 72] },
    acordes: { canal: 9,  boton: 85, led: 'verdeParpadeo', caida: 1.5,  rango: [60, 68] },   // notas largas (unos 14 s)
  },
})


// ============================================================
// CONTROLES — en Perdido los faders los maneja el motor (F = intensidad, SHIFT + F = contraste),
// así los estados igual guardan f1..f8 y c1..c8 pero ningún control de GP_estados los pisa.
// ============================================================
const CONTROLES = {}


// ============================================================
// PROPUESTAS — 5 listas de estados para comparar (09/12/2026)
// Cada una tiene 6 estados: el 61 lleva al 1 y cada 60 al siguiente (ensayo del 06/12, sin el 60 del DAW):
//   1 · 0:03  intro / parte A — bajo + arpegio
//   2 · 0:31  corte y vuelta — bajo; la melodía entra en 0:45
//   3 · 1:12  subida y sub — suena todo, lo más fuerte (55 s)
//   4 · 2:07  parte C, bajo en F grave — entran los acordes largos
//   5 · 2:21  parte C sigue — bajo grave, melodía, acordes
//   6 · 2:48  final — bajo, melodía, acordes · 3:14 llega el 65 (apagón)
// Entradas (ver BASE): bajo = canal 1 · arpegio = canal 10 · melodía = canal 7 · acordes = canal 9
// Cada propuesta usa los 4 videos (bolsa · ropa · lluvia · globitos).
//
// A y B salen de los 26 estados curados en ensayo (el número entre [ ] es su lugar en la lista vieja).
//   Se respetaron módulos y faders; sólo se cambió la entrada (@) para que reaccione a lo que suena
//   en ese tramo, y el video cuando hacía falta para usar los 4. Lo que se cambió está anotado.
// C, D y E son nuevas, y tienen animaciones dentro de cada estado (v07).
// ============================================================
const PROPUESTAS = {

  // ---------- A · CURADOS — el arco de la canción (de los 13 primeros) ----------
  A: { nombre: 'curados · el arco', estados: [
    /* 1 · 0:03 */ { nombre: 'A1 intro [15 entra el bombo copia]', video: 'globitos',
                     cadena: ['estela.movimiento@arpegio', 'deforma.ondas@bajo', '-', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.67, f2: 0.27, f3: 0, f4: 0.4, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
                   //   cambio: la estela de movimiento late con el arpegio (antes sola)
    /* 2 · 0:31 */ { nombre: 'A2 vuelve [18 vuelve copia]', video: 'ropa',
                     cadena: ['feedback.deriva@-', 'contorno.bordes@bajo', 'deforma.lente@melodia', '-', '-', '-', 'color.poster@-', '-'],
                     modo: 'TTTTMTTT', f1: 1, f2: 0.2, f3: 0.3, f4: 0.4, f5: 0.6, f6: 0, f7: 0.93, f8: 0 },
                   //   cambio: bordes con el bajo, lente con la melodía (f3 0.03 → 0.3 para que se vea)
    /* 3 · 1:12 */ { nombre: 'A3 sub [6 sub]', video: 'globitos',
                     cadena: ['desplaza.franjas@arpegio', 'deforma.ondas@bajo', 'color.canales@melodia', 'contorno.contraste@-', 'simetria.cuatro@arpegio', 'glitch.rasgado@arpegio', 'feedback.sandin@-', '-'],
                     modo: 'TTTTMTTT', f1: 0.6, f2: 0.7, f3: 0.6, f4: 0.4, f5: 0.6, f6: 0.7, f7: 0.6, f8: 0.5 },
                   //   cambio: batería → arpegio (mismo canal 10); los colores corridos con la melodía
    /* 4 · 2:07 */ { nombre: 'A4 grave F [10 grave F]', video: 'globitos',
                     cadena: ['desplaza.rueda@bajo', 'deforma.remolino@bajo', 'color.invierte@acordes', '-', 'simetria.ocho@bajo', 'glitch.vhs@-', 'feedback.tunel@bajo', '-'],
                     modo: 'TTTTMTTT', f1: 0.4, f2: 0.6, f3: 0.5, f4: 0.5, f5: 0.6, f6: 0.6, f7: 0.6, f8: 0.5 },
                   //   cambio: acá no suena el arpegio: invierte con los acordes, caleidoscopio con el bajo
    /* 5 · 2:21 */ { nombre: 'A5 respira [11 respira]', video: 'lluvia',
                     cadena: ['-', 'deforma.ruido@acordes', 'color.colorama@melodia', '-', '-', '-', 'feedback.deriva@-', 'estela.estela@-'],
                     modo: 'TTTTTTTT', f1: 0.5, f2: 0.3, f3: 0.4, f4: 0.5, f5: 0.5, f6: 0.5, f7: 0.5, f8: 0.6, fundido: 3 },
                   //   cambio: el ruido se mueve con los acordes
    /* 6 · 2:48 */ { nombre: 'A6 final [12 final]', video: 'bolsa',
                     cadena: ['desplaza.franjas@bajo', 'deforma.ondas@bajo', 'color.canales@melodia', 'contorno.bordes@melodia', 'simetria.cuatro@bajo', 'glitch.saltos@acordes', 'feedback.sandin@bajo', 'estela.congelar@bajo'],
                     modo: 'TTTMMTTT', f1: 0.6, f2: 0.6, f3: 0.6, f4: 0.5, f5: 0.5, f6: 0.7, f7: 0.6, f8: 0.5 },
                   //   cambio: en el final no suena el arpegio: lo de batería pasa al bajo, melodía y acordes
  ] },

  // ---------- B · CURADOS EN ENSAYO — las capturas del ensayo (los 13 de abajo) ----------
  B: { nombre: 'curados · capturas del ensayo', estados: [
    /* 1 · 0:03 */ { nombre: 'B1 intro [16 entra el bombo copia]', video: 'globitos',
                     cadena: ['estela.movimiento@-', 'deforma.ondas@bajo', 'contorno.umbral@arpegio', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.67, f2: 0.27, f3: 0.35, f4: 0.4, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
                   //   cambio: el umbral late con el arpegio
    /* 2 · 0:31 */ { nombre: 'B2 vuelve [19 vuelve copia]', video: 'ropa',
                     cadena: ['-', 'contorno.recorte@bajo', 'color.colorama@melodia', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.2, f2: 0.64, f3: 0.72, f4: 0.81, f5: 1, f6: 1, f7: 0.96, f8: 0 },
                   //   cambio: no tenía video (usaba bolsa) → ropa; recorte con el bajo, colorama con la melodía
    /* 3 · 1:12 */ { nombre: 'B3 sub [20 sub copia]', video: 'bolsa',
                     cadena: ['estela.movimiento@arpegio', 'deforma.ruido@bajo', 'color.canales@melodia', 'contorno.contraste@-', 'simetria.cuatro@arpegio', 'glitch.rasgado@arpegio', 'feedback.sandin@-', '-'],
                     modo: 'TTTTMTTT', f1: 0.46, f2: 0.7, f3: 0.6, f4: 0.4, f5: 0.6, f6: 0.7, f7: 0.6, f8: 0.5 },
                   //   cambio: video globitos → bolsa; colores con la melodía, movimiento con el arpegio
    /* 4 · 2:07 */ { nombre: 'B4 grave F [23 entra el bombo copia]', video: 'lluvia',
                     cadena: ['desplaza.franjas@bajo', '-', 'estela.luz@acordes', 'color.colorama@-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 1, f2: 0.8, f3: 0.4, f4: 0.66, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
                   //   cambio: acá no hay arpegio: franjas con el bajo; la luz con los acordes
    /* 5 · 2:21 */ { nombre: 'B5 parte C [25 entra el bombo copia]', video: 'lluvia',
                     cadena: ['desplaza.franjas@bajo', '-', 'estela.luz@acordes', 'color.colorama@melodia', 'deforma.remolino@-', 'contorno.recorte@-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 1, f2: 0.8, f3: 0.4, f4: 0.66, f5: 0.46, f6: 0.78, f7: 0, f8: 0.5 },
                   //   cambio: igual que B5 + colorama con la melodía
    /* 6 · 2:48 */ { nombre: 'B6 final [26 entra el bombo copia]', video: 'bolsa',
                     cadena: ['contorno.umbral@bajo', 'contorno.recorte@melodia', 'color.colorama@acordes', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.35, f2: 0.39, f3: 0.46, f4: 0.29, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
                   //   cambio: no tenía video → bolsa; cada etapa con un instrumento
  ] },

  // ---------- C · UN INSTRUMENTO, UN EFECTO — claro y legible ----------
  //   bajo = deforma (lente / ondas) · arpegio = repite / saltos / simetría · melodía = color.tono y bordes
  //   acordes = feedback y simetría lenta. Las etapas se suman a medida que entran los instrumentos.
  C: { nombre: 'un instrumento, un efecto', estados: [
    /* 1 · 0:03 */ { nombre: 'C1 intro · bajo y arpegio', video: 'bolsa',
                     cadena: ['desplaza.repite@arpegio', 'deforma.lente@bajo', 'color.poster@-', '-', '-', 'glitch.vhs@-', '-', '-'],
                     modo: 'TTTTTTTT', f1: [0.2, 0.5, 1.71, 'azar'], f2: [0.2, 0.6, 27, 'suave'], f3: 0.2, f4: 0, f5: 0, f6: 0.3, f7: 0, f8: 0 },
    /* 2 · 0:31 */ { nombre: 'C2 vuelve · entra la melodía', video: 'ropa',
                     cadena: ['desplaza.corre@bajo', 'deforma.lente@bajo', 'color.tono@melodia', 'contorno.bordes@melodia', '-', 'glitch.vhs@-', '-', 'estela.estela@-'],
                     modo: 'TTTMTTTT', f1: 0.3, f2: 0.5, f3: [0.3, 0.7, 40, 'suave'], f4: 0.5, f5: 0, f6: 0.3, f7: 0, f8: [0, 0.5, 20] },
    /* 3 · 1:12 */ { nombre: 'C3 sub · todo junto', video: 'globitos',
                     cadena: ['desplaza.franjas@arpegio', 'deforma.ondas@bajo', 'color.tono@melodia', 'contorno.contraste@-', 'simetria.cuatro@arpegio', 'glitch.saltos@arpegio', 'feedback.sandin@bajo', 'estela.estela@-'],
                     modo: 'TTTTMTTT', f1: 0.6, f2: 0.6, f3: 0.6, f4: 0.4, f5: [0.3, 0.9, 0.86, 'azar'], f6: 0.6, f7: [0.2, 0.8, 50, 'suave'], f8: 0.4 },
    /* 4 · 2:07 */ { nombre: 'C4 grave F · acordes', video: 'lluvia',
                     cadena: ['-', 'deforma.remolino@bajo', 'color.colorama@acordes', 'contorno.umbral@-', '-', '-', 'feedback.deriva@acordes', 'estela.estela@-'],
                     modo: 'TTTTTTTT', f1: 0, f2: [0.3, 0.8, 3.43, 'azar suave'], f3: 0.4, f4: 0.5, f5: 0, f6: 0, f7: [null, 0.7, 14, 'suave'], f8: 0.6, fundido: 2 },
    /* 5 · 2:21 */ { nombre: 'C5 parte C · vuelve la melodía', video: 'lluvia',
                     cadena: ['-', 'deforma.remolino@bajo', 'color.colorama@acordes', 'contorno.umbral@-', '-', 'glitch.canales@melodia', 'feedback.deriva@acordes', 'estela.estela@-'],
                     modo: 'TTTTTTTT', f1: 0, f2: 0.6, f3: 0.4, f4: 0.5, f5: 0, f6: [0.2, 0.6, 0.86, 'azar'], f7: 0.5, f8: [0.6, 0.85, 27, 'suave'] },
    /* 6 · 2:48 */ { nombre: 'C6 final · todos a la vez', video: 'bolsa',
                     cadena: ['desplaza.franjas@bajo', 'deforma.ondas@bajo', 'color.tono@melodia', 'contorno.bordes@melodia', 'simetria.espejo@acordes', 'glitch.saltos@bajo', 'feedback.tunel@acordes', 'estela.luz@-'],
                     modo: 'TTTMTTTT', f1: 0.6, f2: 0.6, f3: 0.6, f4: 0.5, f5: [0, 0.7, 20, 'suave'], f6: 0.5, f7: [0.6, 0.9, 25, 'suave'], f8: 0.4 },
  ] },

  // ---------- D · SINTETIZADOR DE VIDEO — umbral, color y feedback (estilo LZX / Sandin) ----------
  //   poca geometría: la imagen se recorta por luz, se colorea y se realimenta. Contorno en mezcla (M).
  D: { nombre: 'sintetizador de video', estados: [
    /* 1 · 0:03 */ { nombre: 'D1 intro · umbral con el arpegio', video: 'globitos',
                     cadena: ['-', 'deforma.ondas@bajo', 'contorno.umbral@arpegio', 'color.colorama@-', '-', '-', 'feedback.sandin@-', '-'],
                     modo: 'TTMTTTTT', f1: 0, f2: 0.3, f3: 0.5, f4: [0.2, 0.7, 6.86, 'azar suave'], f5: 0, f6: 0, f7: [0, 0.4, 27, 'suave'], f8: 0 },
    /* 2 · 0:31 */ { nombre: 'D2 vuelve · bordes de luz', video: 'ropa',
                     cadena: ['-', 'deforma.ondas@bajo', 'contorno.bordes@melodia', 'color.colorama@melodia', '-', '-', 'feedback.sandin@bajo', 'estela.luz@-'],
                     modo: 'TTMTTTTT', f1: 0, f2: 0.4, f3: [0.3, 0.8, 3.43, 'azar suave'], f4: 0.5, f5: 0, f6: 0, f7: 0.5, f8: 0.3, c3: [0, 0.6, 40, 'suave'] },
    /* 3 · 1:12 */ { nombre: 'D3 sub · recorte y espejo', video: 'bolsa',
                     cadena: ['desplaza.corre@bajo', 'deforma.lente@bajo', 'contorno.recorte@arpegio', 'color.canales@melodia', 'simetria.espejo@arpegio', '-', 'feedback.sandin@bajo', 'estela.movimiento@arpegio'],
                     modo: 'TTMTMTTT', f1: 0.4, f2: 0.6, f3: 0.6, f4: [0.3, 0.9, 1.71, 'azar'], f5: [0.2, 0.8, 0.86, 'azar'], f6: 0, f7: [0.3, 0.8, 50, 'suave'], f8: 0.5 },
    /* 4 · 2:07 */ { nombre: 'D4 grave F · saturado y girando', video: 'lluvia',
                     cadena: ['-', 'deforma.remolino@bajo', 'contorno.umbral@-', 'color.satura@acordes', '-', '-', 'feedback.giro@acordes', 'estela.estela@-'],
                     modo: 'TTMTTTTT', f1: 0, f2: 0.5, f3: 0.6, f4: [0.2, 0.8, 3.43, 'azar suave'], f5: 0, f6: 0, f7: [0.2, 0.7, 14, 'suave'], f8: 0.6, fundido: 2 },
    /* 5 · 2:21 */ { nombre: 'D5 parte C · bordes con la melodía', video: 'lluvia',
                     cadena: ['-', 'deforma.remolino@bajo', 'contorno.bordes@melodia', 'color.satura@acordes', '-', '-', 'feedback.giro@acordes', 'estela.luz@melodia'],
                     modo: 'TTMTTTTT', f1: 0, f2: 0.5, f3: [0.3, 0.8, 1.71, 'azar suave'], f4: 0.5, f5: 0, f6: 0, f7: 0.5, f8: [0.3, 0.7, 27, 'suave'] },
    /* 6 · 2:48 */ { nombre: 'D6 final · caleidoscopio', video: 'globitos',
                     cadena: ['desplaza.corre@bajo', 'deforma.ondas@bajo', 'contorno.recorte@melodia', 'color.colorama@acordes', 'simetria.ocho@bajo', '-', 'feedback.tunel@bajo', 'estela.estela@-'],
                     modo: 'TTMTMTTT', f1: 0.4, f2: 0.5, f3: 0.6, f4: [0.3, 0.8, 3.43, 'azar suave'], f5: [0.2, 0.9, 25, 'suave'], f6: 0, f7: 0.6, f8: 0.5 },
  ] },

  // ---------- E · CINTA ROTA — VHS, tiempo y cuadros congelados ----------
  //   la imagen salta, se congela y rueda como una cinta sin tracking; casi en blanco y negro en la parte C.
  E: { nombre: 'cinta rota', estados: [
    /* 1 · 0:03 */ { nombre: 'E1 intro · saltos con el arpegio', video: 'lluvia',
                     cadena: ['desplaza.rueda@-', '-', '-', '-', '-', 'glitch.saltos@arpegio', '-', 'estela.congelar@arpegio'],
                     modo: 'TTTTTTTT', f1: [0, 0.4, 3.43, 'azar'], f2: 0, f3: 0, f4: 0, f5: 0, f6: 0.5, f7: 0, f8: [0.4, 0.8, 1.71, 'azar'] },
    /* 2 · 0:31 */ { nombre: 'E2 vuelve · bloques con la melodía', video: 'ropa',
                     cadena: ['desplaza.rueda@bajo', '-', 'color.poster@-', '-', '-', 'glitch.bloques@melodia', '-', 'estela.congelar@bajo'],
                     modo: 'TTTTTTTT', f1: [0.1, 0.5, 1.71, 'azar'], f2: 0, f3: [0.3, 0.7, 3.43, 'azar'], f4: 0, f5: 0, f6: 0.5, f7: 0, f8: 0.5 },
    /* 3 · 1:12 */ { nombre: 'E3 sub · la cinta se rompe', video: 'globitos',
                     cadena: ['desplaza.franjas@arpegio', 'deforma.arrastre@bajo', 'color.canales@melodia', '-', 'simetria.tres@arpegio', 'glitch.rasgado@arpegio', 'feedback.tunel@bajo', 'estela.congelar@arpegio'],
                     modo: 'TTTTMTTT', f1: 0.6, f2: [0.2, 0.7, 1.71, 'azar'], f3: 0.6, f4: 0, f5: 0.5, f6: [0.4, 0.9, 0.86, 'azar'], f7: [0.2, 0.7, 50, 'suave'], f8: 0.5 },
    /* 4 · 2:07 */ { nombre: 'E4 grave F · blanco y negro', video: 'bolsa',
                     cadena: ['desplaza.rueda@bajo', '-', 'color.poster@-', 'contorno.umbral@-', '-', 'glitch.vhs@acordes', '-', 'estela.estela@-'],
                     modo: 'TTTTTTTT', f1: [0.2, 0.6, 1.71, 'azar'], f2: 0, f3: 0.6, f4: [0.3, 0.8, 3.43, 'azar'], f5: 0, f6: 0.6, f7: 0, f8: 0.7, fundido: 1 },
    /* 5 · 2:21 */ { nombre: 'E5 parte C · arrastre con la melodía', video: 'bolsa',
                     cadena: ['desplaza.rueda@bajo', 'deforma.arrastre@melodia', 'color.poster@-', 'contorno.umbral@-', '-', 'glitch.canales@melodia', '-', 'estela.congelar@bajo'],
                     modo: 'TTTTTTTT', f1: 0.4, f2: [0.2, 0.6, 27, 'suave'], f3: 0.6, f4: 0.6, f5: 0, f6: [0.2, 0.7, 0.86, 'azar'], f7: 0, f8: 0.5 },
    /* 6 · 2:48 */ { nombre: 'E6 final · todo salta', video: 'globitos',
                     cadena: ['desplaza.franjas@bajo', 'deforma.arrastre@bajo', 'color.canales@melodia', '-', 'simetria.cuatro@bajo', 'glitch.saltos@bajo', 'feedback.tunel@acordes', 'estela.congelar@bajo'],
                     modo: 'TTTTMTTT', f1: 0.6, f2: 0.5, f3: 0.6, f4: 0, f5: 0.5, f6: [0.4, 0.9, 0.43, 'azar'], f7: [0.3, 0.8, 25, 'suave'], f8: 0.5 },
  ] },
  // ---------- F · EL SHOW — elegida por Agus el 10/12/2026, mezclando propuestas ----------
  //   1 = D1 · 2 = D6 · 3 = C2 · 4 = C1 · 5 = C6 · 6 = A1 · 7 = A2 · 8 = B6 (copiados tal cual)
//   ojo: en el ensayo del 06/12 sólo llegan 6 cambios; el 7 y el 8 entran con más 60 o a mano (87/88, ⏮ ⏭)
  F: { nombre: 'show (D1 D6 C2 C1 C6 A1 A2 B6)', estados: [
    /* 1 · 0:03 */ { nombre: 'D1 intro · umbral con el arpegio', video: 'globitos',
                     cadena: ['-', 'deforma.ondas@bajo', 'contorno.umbral@arpegio', 'color.colorama@-', '-', '-', 'feedback.sandin@-', '-'],
                     modo: 'TTMTTTTT', f1: 0, f2: 0.3, f3: 0.5, f4: [0.2, 0.7, 6.86, 'azar suave'], f5: 0, f6: 0, f7: [0, 0.4, 27, 'suave'], f8: 0 },
    /* 2 · 0:31 */ { nombre: 'D6 final · caleidoscopio', video: 'globitos',
                     cadena: ['desplaza.corre@bajo', 'deforma.ondas@bajo', 'contorno.recorte@melodia', 'color.colorama@acordes', 'simetria.ocho@bajo', '-', 'feedback.tunel@bajo', 'estela.estela@-'],
                     modo: 'TTMTMTTT', f1: 0.4, f2: 0.5, f3: 0.6, f4: [0.3, 0.8, 3.43, 'azar suave'], f5: [0.2, 0.9, 25, 'suave'], f6: 0, f7: 0.6, f8: 0.5 },
    /* 3 · 1:12 */ { nombre: 'C2 vuelve · entra la melodía', video: 'ropa',
                     cadena: ['desplaza.corre@bajo', 'deforma.lente@bajo', 'color.tono@melodia', 'contorno.bordes@melodia', '-', 'glitch.vhs@-', '-', 'estela.estela@-'],
                     modo: 'TTTMTTTT', f1: 0.3, f2: 0.5, f3: [0.3, 0.7, 40, 'suave'], f4: 0.5, f5: 0, f6: 0.3, f7: 0, f8: [0, 0.5, 20] },
    /* 4 · 2:07 */ { nombre: 'C1 intro · bajo y arpegio', video: 'bolsa',
                     cadena: ['desplaza.repite@arpegio', 'deforma.lente@bajo', 'color.poster@-', '-', '-', 'glitch.vhs@-', '-', '-'],
                     modo: 'TTTTTTTT', f1: [0.2, 0.5, 1.71, 'azar'], f2: [0.2, 0.6, 27, 'suave'], f3: 0.2, f4: 0, f5: 0, f6: 0.3, f7: 0, f8: 0 },
    /* 5 · 2:21 */ { nombre: 'C6 final · todos a la vez', video: 'bolsa',
                     cadena: ['desplaza.franjas@bajo', 'deforma.ondas@bajo', 'color.tono@melodia', 'contorno.bordes@melodia', 'simetria.espejo@acordes', 'glitch.saltos@bajo', 'feedback.tunel@acordes', 'estela.luz@-'],
                     modo: 'TTTMTTTT', f1: 0.6, f2: 0.6, f3: 0.6, f4: 0.5, f5: [0, 0.7, 20, 'suave'], f6: 0.5, f7: [0.6, 0.9, 25, 'suave'], f8: 0.4 },
    /* 6 · 2:48 */ { nombre: 'A1 intro [15 entra el bombo copia]', video: 'globitos',
                     cadena: ['estela.movimiento@arpegio', 'deforma.ondas@bajo', '-', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.67, f2: 0.27, f3: 0, f4: 0.4, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
    /* 7 · extra */ { nombre: 'A2 vuelve [18 vuelve copia]', video: 'ropa',
                     cadena: ['feedback.deriva@-', 'contorno.bordes@bajo', 'deforma.lente@melodia', '-', '-', '-', 'color.poster@-', '-'],
                     modo: 'TTTTMTTT', f1: 1, f2: 0.2, f3: 0.3, f4: 0.4, f5: 0.6, f6: 0, f7: 0.93, f8: 0 },
    /* 8 · extra */ { nombre: 'B6 final [26 entra el bombo copia]', video: 'bolsa',
                     cadena: ['contorno.umbral@bajo', 'contorno.recorte@melodia', 'color.colorama@acordes', '-', '-', '-', '-', '-'],
                     modo: 'TTTTMTTT', f1: 0.35, f2: 0.39, f3: 0.46, f4: 0.29, f5: 0.6, f6: 0, f7: 0, f8: 0.5 },
  ] },
}

// propuesta con la que arranca (después, Ctrl+Alt+P)
const PROPUESTA_INICIAL = 'F'   // v09: la del show
const LETRAS = Object.keys(PROPUESTAS)
window.GP_PERDIDO_PROPUESTA = PROPUESTA_INICIAL   // v09: siempre arranca en F (antes recordaba la última elegida)


// ============================================================
// AKAI — en Perdido la grilla NO es el mapa LIVE de las otras canciones:
// es el procesador.
//   COLUMNA = etapa (1 → 8, en cadena) · FILA = familia (arriba → abajo):
//     8 desplaza · 7 feedback · 6 color · 5 contorno · 4 simetría · 3 deforma · 2 glitch · 1 estela
//   pad = elige el módulo · tocar el pad prendido = bypass de la etapa
//   color del pad = entrada: verde bajo · rojo arpegio · amarillo melodía · verde parpadeo acordes
//                            amarillo parpadeo = sin entrada (con el tempo) · se apaga un instante cuando suena
//   F1..F8 = intensidad de cada etapa · SHIFT + F1..F8 = contraste de esa etapa (al medio = neutro)
//     después de usar SHIFT, el fader vuelve a mandar la intensidad cuando pasa por su valor (↕ en el panel)
//   FMASTER = fundido a negro
//   botones de abajo (64-71) = siguiente variante · LED: apagado bypass · prendido transf. · parpadea mezcla
//   SHIFT + botón de abajo = transformación ↔ mezcla
//   82 bajo · 83 arpegio · 84 melodía · 85 acordes = prender / apagar la entrada (parpadea = apagada)
//   86 = asignación: 86 → pad → 82..85 (la misma otra vez la saca) → 86 para salir
//   SHIFT + 82..85 = video 1..4 · SHIFT solo = ocultar código y paneles
//   87 / 88 = estado anterior / siguiente · 89 = grabador (GP_tools)
// ============================================================
GP.midi.filas({})               // sin filas de disparo: la grilla es del procesador
GP.midi.buttons([])
GP.midi.versiones({})           // los botones 64-71 son de las variantes
GP.midi.alDisparo(() => {})

// los estados van después de V.init y de la consola
// v06: la lista de estados es la de la propuesta elegida. Al cambiar de propuesta se queda en el mismo estado.
const cartelPropuesta = () => {
  let el = document.getElementById('gp-perdido-propuesta')
  if (!el) {
    el = document.createElement('div')
    el.id = 'gp-perdido-propuesta'
    Object.assign(el.style, {
      position: 'fixed', right: '12px', bottom: '76px', zIndex: 10000, padding: '6px 10px',   // v07: arriba de la línea de tiempo del ensayo
      borderRadius: '6px', font: '700 14px monospace', color: '#000', background: '#ffd23f',
      pointerEvents: 'none',
    })
    document.body.appendChild(el)
  }
  return el
}
const usarPropuesta = (letra) => {
  letra = String(letra || '').toUpperCase()
  if (!PROPUESTAS[letra]) { console.warn(`[05_Perdido] no hay propuesta "${letra}" (${LETRAS.join(', ')})`); return }
  window.GP_PERDIDO_PROPUESTA = letra
  GP.estados.init({
    cancion: '05_Perdido',
    destino: V.C,
    controles: CONTROLES,
    estados: PROPUESTAS[letra].estados,
    alEntrar: () => V.alEntrarEstado(),   // cada cambio sacude todas las etapas (tapa el salto)
  })
  cartelPropuesta().textContent = `PROPUESTA ${letra} · ${PROPUESTAS[letra].nombre}  (Ctrl+Alt+P cambia)`
  console.info(`[05_Perdido] propuesta ${letra} · ${PROPUESTAS[letra].nombre}`)
}
V.propuesta = usarPropuesta
usarPropuesta(window.GP_PERDIDO_PROPUESTA)

// Ctrl+Alt+P = siguiente propuesta
if (window._gpPerdidoPropuestaTecla) window.removeEventListener('keydown', window._gpPerdidoPropuestaTecla, true)
window._gpPerdidoPropuestaTecla = (e) => {
  if (!e.ctrlKey || !e.altKey || e.code !== 'KeyP') return
  e.preventDefault(); e.stopPropagation()
  const i = LETRAS.indexOf(window.GP_PERDIDO_PROPUESTA)
  usarPropuesta(LETRAS[(i + 1) % LETRAS.length])
}
window.addEventListener('keydown', window._gpPerdidoPropuestaTecla, true)
// al pasar a otra canción (master): sacar el cartel y la tecla
if (GP.master && GP.master.alSalir) GP.master.alSalir(() => {
  window.removeEventListener('keydown', window._gpPerdidoPropuestaTecla, true)
  const el = document.getElementById('gp-perdido-propuesta'); if (el) el.remove()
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
