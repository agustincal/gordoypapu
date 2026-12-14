// ============================================================
// GP_estados  ·  LIVE/arq/GP_estados.js
// Genérico · Fase 3 · todas las canciones (Gordo y Papu)
// Rol: los estados de cada canción. Cada nota que llega por el canal de
//      estados (canal 16 del Korg, el código convenido con los músicos)
//      pasa al estado siguiente.
// Depende de: GP_midi (faders, toggles, versiones, mutes, LEDs).
//             GP_tools es opcional: si está cargado (ensayo) muestra el
//             estado arriba a la derecha. En el show no se ve.
// Actualizado: 2026-12-09 (v1.15: NOTA DE INICIO — config.notaInicio = 61: hasta que llega el 61, nada del canal
//              de estados cuenta (el DAW manda un 60 solo al arrancar y corría todos los estados un lugar).
//              61 = estado 1 · 60 = siguiente · 65 = apagón; después del 65 se vuelve a esperar el 61.
//              Otro 61 en medio de la canción = vuelve al estado 1. null = como antes (el master lo prende
//              canción por canción). No se usa en modo partes (Fluorescente: 61 = verso).
//              GP.estados.escucharNotas(id, fn): avisa qué hizo con cada nota del canal de estados (lo usa
//              GP_chequeo). Nuevos: GP.estados.cancion · .esperandoInicio)
//              2026-12-08 (v1.14: BOTÓN DE PÁNICO — GP.estados.restablecer() vuelve al estado actual tal como está
//              escrito: los faders vuelven a mandar el estado (hasta que los muevas), pads/versiones/mutes de los
//              estados y valores sueltos vuelven a su valor, en config.fundidoRestablecer s (0.5). Las animaciones
//              del estado siguen por donde iban (no vuelven a empezar). No cambia de estado ni de luz.
//              Botón rojo ↺ ESTADO del master (en tu pantalla, también en el show) · consola GP.estados.restablecer())
//              2026-12-08 (v1.13: AZAR — [desde, hasta, segundos, 'azar'] = cada N segundos salta a un valor
//              al azar entre desde y hasta, durante todo el estado · 'azar suave' = se desliza al valor nuevo
//              en vez de saltar. Ej: direccion: [0, 1, 0.59, 'azar'] = una dirección nueva en cada negra a 102 BPM)
//              2026-12-08 (v1.12: ANIMACIONES dentro del estado, para números (faders y valores sueltos):
//              en vez del valor, [desde, hasta, segundos] u opcional [desde, hasta, segundos, 'suave'].
//              desde = null → arranca de donde esté. Ej: direccion: [0, 1, 18.8] = una vuelta en el estado.
//              Si movés el fader, el fader manda (como siempre). Los colores ([r, g, b]) no se confunden:
//              sólo es animación si la base de ese valor es un número. Sin loops ni ida y vuelta.)
//              2026-12-07 (v1.11: PRENDER EN — por canción, la pantalla sigue en negro hasta el estado N:
//              GP.estados.init({ ..., prenderEn: 2 }) = el estado 1 queda en negro y se prende al entrar el 2.
//              Sin anotarlo: 1 (se prende con el primer 60, como antes). Suspendido se ve siempre)
//              2026-12-07 (v1.10: usa el filtro de GP_midi v1.21 (GP.midi.config.ignorar): por el canal de
//              estados sólo cuentan las notas 60–65; las demás (ej. las 71–81 de Buscando Placer) se ignoran)
//              2026-12-07 (v1.9: notas del ensayo del 06/12 — códigos de los músicos por el canal de estados:
//              60 = empezar · 65 = fin. En las canciones con lista de estados (todas hoy):
//              · 65 = apagón del final (fundido a negro de 2 s; por canción: GP.estados.init({ ..., fin: {...} }))
//                y no avanza de estado
//              · 60 al principio (o después de un 65) = arranca la canción desde el estado 1 y prende la luz
//              · cualquier otra nota (y el 60 en el medio de la canción) = siguiente estado, como siempre
//              En modo partes no cambia nada (ya usaba 60 inicio / 65 fin))
//              2026-12-03 (v1.8: NEGRO HASTA EMPEZAR — cada canción arranca en negro y se prende
//              con la primera nota del canal de estados (o con 87). En lista y en partes. Volver al
//              inicio (88, reiniciar, ▶ del ensayo desde el principio) la deja en negro otra vez.
//              Con los estados suspendidos (Ctrl+Alt+E, para diseñar) se ve siempre.
//              Por canción: GP.estados.init({ ..., negroHastaEmpezar: false }) lo apaga.)
//              2026-12-01 (v1.7: PARTES — la nota del canal 16 dice qué parte es:
//              60 inicio · 61 verso · 62 estribillo · 63 bajada rítmica · 64 outro · 65 fin.
//              Cada canción define un look por parte (con variantes por repetición) y cómo
//              se apaga al llegar el 65: corte a negro, fundido o strobo y apagón.
//              Se resincroniza sola: si se pierde una nota, la siguiente cae en su parte.
//              Las canciones con la lista vieja (estados: [...]) siguen andando igual.)
//              2026-11-06 (v1.6: botones al derecho — 87 (arriba) = siguiente · 88 (abajo) = anterior)
//              2026-11-04 (v1.5: GP.estados.nombres — nombre de cada control, para la caja de 'lo último que tocaste')
//              2026-10-25 (v1.4: pads con varios estados — N13: 0..3 · respeta el modo de cada pad de GP_midi)
//              2026-10-23 (v1.3: faders más directos — suavizado 0.1 → 0.04 s, mezclaToque 0.25 → 0.12 s)
//              2026-10-21 (v1.2: guardar capturas pasa a Ctrl+Alt+D)
//              2026-10-20 (v1.1: suspender, copiar estado, aviso de cambio, botones 87/88)
// ============================================================
//
// Un estado es una foto de la consola + ajustes de la canción:
//   - faders, toggles, versiones y mutes, como si los hubieras puesto a mano
//   - valores del visual que no tienen control físico (color, tiempos, etc.)
// En vivo podés tocar cualquier control: gana tu mano hasta el próximo estado.
//
// Uso en el sketch (después de V.init y de GP.midi.buttons):
//
//   GP.estados.init({
//     cancion: '03_Vociferan',
//     destino: V.C,              // la configuración del visual: acá se escriben los valores
//     controles: {               // nombre → control físico
//       tamano:  'F1',           //   F1..F8 = fader (valores de 0 a 1)
//       strobe:  'N11',          //   N11..N88 = pad: toggle (true / false) o de estados (0, 1, 2, 3)
//       forma:   'V3',           //   V1..V8 = versión del fader (0, 1 o 2)
//       melodia: 'M8',           //   M4..M8 = mute de esa fila de disparo (true = muteada)
//     },
//     estados: [
//       { nombre: 'intro',      tamano: 0.3, strobe: false },
//       { nombre: 'estribillo', tamano: 0.8, hue: 200 },
//       { como: 1, nombre: 'intro otra vez', tamano: 0.4 },   // el 1 con un cambio
//     ],
//     alEntrar: (estado, numero) => { },   // opcional: algo propio al entrar a un estado
//   })
//
// Reglas:
//   - Lo que un estado no anota sale de la base: el valor que tiene el
//     destino al llamar a init (o sea, lo que pusiste en V.init).
//   - como: N arranca del estado N y le aplica lo que anota este.
//   - fundido: segundos que tarda en pasar a ese estado (default 0.3).
//     Los números se funden; true/false y textos cambian al instante.
//   - Antes de la primera nota del canal 16 está el "inicio" (= la base).
//     Después del último estado, las notas se ignoran.
//   - Reevaluar el sketch NO vuelve al principio: re-aplica el estado
//     actual con los números nuevos (para curar sin perder el lugar).
//     GP.estados.reiniciar() vuelve al inicio (ej: antes de dar ▶ a un ensayo).
//
// ---- MODO PARTES (v1.7): la nota del canal 16 dice qué parte es ----
//   60 inicio · 61 verso · 62 estribillo · 63 bajada · 64 outro · 65 fin
//
//   GP.estados.init({
//     cancion, destino, controles,
//     partes: {
//       inicio:     { pulso: 0.3 },                         // un objeto = un solo look
//       verso:      [ { pulso: 0.5 }, { como: 'verso', kaleid: 0.3 } ],   // lista = variantes:
//       estribillo: [ { pulso: 0.8, flash: 0.5 } ],          //   1.ª vez la 1, 2.ª la 2… (después repite la última)
//       bajada:     { velocidad: 0, pulso: 1 },
//       outro:      { como: 'estribillo', fundido: 2 },     // como: 'parte' (1.ª variante) o 'parte 2'
//       fin:        { },                                    // look del final, antes de apagar
//     },
//     fin: { tipo: 'fundido', segundos: 2 },   // cómo se apaga en el 65:
//                                              //   'negro'   corte seco
//                                              //   'fundido' a negro en `segundos`
//                                              //   'strobo'  `destellos` destellos cada `ms`, y apagón
//     orden: ['inicio', 'verso', 'verso', 'estribillo', ...],   // opcional: la canción esperada
//                                              //   (87/88 la recorren; sin orden recorren las partes)
//   })
//
//   - La primera vez que llega el 61 es verso 1, la segunda verso 2, etc. El 60 vuelve a contar.
//   - Una parte que la canción no define: se avisa en la consola y no cambia nada.
//   - El apagón del 65 es una capa propia: no toca el FMASTER. Vuelve la luz con el 60
//     (o cualquier parte), con 88 (volver atrás) o al cargar otra canción.
//
// ---- NEGRO HASTA EMPEZAR (v1.8, en lista y en partes) ----
//   La canción arranca en negro (la misma capa que el apagón: no toca el FMASTER) y se prende,
//   con un fundido de `encender` segundos, con la primera nota del canal de estados o con 87.
//   Volver al inicio (88 hasta el principio, GP.estados.reiniciar(), ▶ del ensayo desde 0) = negro.
//   Con los estados suspendidos (Ctrl+Alt+E) se ve siempre, para poder diseñar.
//   Por canción: GP.estados.init({ ..., negroHastaEmpezar: false }) arranca prendida como antes.
//
// Ensayo / emergencia: botón redondo 87 (arriba) = siguiente · 88 (abajo) = anterior
// (LED prendido = hay a dónde ir · parpadean medio segundo en cada cambio ·
//  parpadean siempre = estados suspendidos).
// Consola: GP.estados.siguiente() · .anterior() · .ir(5) · .reiniciar() · .tabla()
//
// Diseñar estados:
//   Ctrl+Alt+E  suspender / reanudar (el canal de estados deja de mover; 87/88 siguen)
//   Ctrl+Alt+C  copiar el estado actual (consola + portapapeles + lista de capturas)
//   Ctrl+Alt+D  guardar las capturas en un archivo .js
//   GP.estados.alcanzar()  ir al estado en el que va la canción (después de reanudar)
// ============================================================

;(function () {
  window.GP = window.GP || {}
  const GP = window.GP
  const VERSION = 'v1.15'

  if (GP.estados && GP.estados._version === VERSION) return

  // ---- configuración general (igual para todas las canciones) ----
  const cfg = {
    fuente: null,                // aparato que manda los cambios (regex). null = cualquiera menos el Akai
    canal: 16,                   // canal de estados, 1..16 como lo muestra el panel
    antirrebote: 150,            // ms: dos notas más juntas que esto cuentan como una sola
    akai: /apc|akai_?ensayo/i,   // el APC mini (no /akai/ a secas: un teclado Akai no es la consola)
    botonSiguiente: 87,          // botones redondos de la columna derecha: el de arriba avanza
    botonAnterior: 88,           //   el de abajo retrocede (null = sin botón)
    avisoMs: 500,                // parpadeo de 87/88 al cambiar de estado (0 = sin aviso)
    fundido: 0.3,                // segundos entre estados, si el estado no dice otra cosa
    fundidoRestablecer: 0.5,     // v1.14: segundos que tarda el botón de pánico en volver al estado
    umbralToque: 3,              // cuánto hay que mover un fader (de 0 a 127) para tomar el control
    mezclaToque: 0.12,           // segundos que tarda en pasar del valor del estado al del fader
    suavizado: 0.04,             // segundos de suavizado del fader físico
    // modo partes (v1.7): nota del canal de estados → parte
    notasPartes: { 60: 'inicio', 61: 'verso', 62: 'estribillo', 63: 'bajada', 64: 'outro', 65: 'fin' },
    fin: { tipo: 'fundido', segundos: 2, destellos: 8, ms: 70 },   // apagón por defecto
    volverLuz: 0.3,              // segundos en volver la luz después de un apagón
    negroHastaEmpezar: true,     // v1.8: la canción arranca en negro hasta la 1.ª nota de estados
    encender: 0.3,               // v1.8: segundos del fundido al prender con la 1.ª nota
    notaEmpezar: 60,             // v1.9: código de los músicos (canal de estados) para empezar la canción
    notaFin: 65,                 // v1.9: código para el final → apagón (null = sin apagón, avanza como cualquier nota)
    notaInicio: null,            // v1.15: 61 = la canción empieza recién con el 61 (antes no cuenta nada). null = como antes
  }

  const RESERVADAS = new Set(['nombre', 'como', 'fundido'])
  const PARTES = ['inicio', 'verso', 'estribillo', 'bajada', 'outro', 'fin']
  const BASE_POR_TIPO = { fader: 0, toggle: false, version: 0, mute: false }

  // se conserva al reevaluar: en qué estado estamos
  const mem = window._gpEstadosMem || (window._gpEstadosMem = { cancion: null, numero: 0 })
  if (mem.suspendido == null) mem.suspendido = false   // modo diseño
  if (mem.sombra == null) mem.sombra = mem.numero      // en qué estado va la canción (aunque esté suspendido)
  if (!mem.vueltas) mem.vueltas = {}                    // modo partes: cuántas veces llegó cada parte
  if (mem.pos == null) mem.pos = -1                     // modo partes con orden: posición en el orden
  if (mem.armado == null) mem.armado = false            // v1.15: ya llegó la nota de inicio (61)

  // v1.15: avisos de cada nota del canal de estados (GP_chequeo): { nota, aparato, accion, numero, total, nombre }
  const oyentesNota = window._gpEstadosOyentes || (window._gpEstadosOyentes = {})
  const avisarNota = (info) => {
    for (const id in oyentesNota) {
      try { oyentesNota[id]({ ...info, numero, total: can ? can.lista.length - 1 : 0, nombre: (objetivo && objetivo.nombre) || '' }) }
      catch (err) { console.error(`[GP estados] oyente ${id}:`, err) }
    }
  }
  const esFuente = nombre => cfg.fuente ? cfg.fuente.test(nombre) : !cfg.akai.test(nombre)

  // ============================================================
  // Utilidades
  // ============================================================
  const clamp01 = v => Math.max(0, Math.min(1, v))
  const suave = t => t * t * (3 - 2 * t)
  const copia = v => Array.isArray(v) ? v.slice() : (v && typeof v === 'object') ? { ...v } : v
  const esNumeros = v => Array.isArray(v) && v.length > 0 && v.every(x => typeof x === 'number')
  const esFundible = (a, b) =>
    (typeof a === 'number' && typeof b === 'number') ||
    (esNumeros(a) && esNumeros(b) && a.length === b.length)
  const mezclar = (a, b, k) => {
    if (k >= 1 || !esFundible(a, b)) return copia(b)
    if (typeof a === 'number') return a + (b - a) * k
    return a.map((x, i) => x + (b[i] - x) * k)
  }

  const notaDeBoton = n => { const m = /^N([1-8])([1-8])$/.exec(n); return (m[1] - 1) * 8 + (m[2] - 1) }
  const nombreDeNota = n => `N${Math.floor(n / 8) + 1}${(n % 8) + 1}`

  const leerControl = (clave, ref) => {
    const s = String(ref).trim().toUpperCase()
    let m
    if ((m = /^F([1-8])$/.exec(s))) return { tipo: 'fader', ref: s }
    if ((m = /^N([1-8])([1-8])$/.exec(s))) return { tipo: 'toggle', ref: s }
    if ((m = /^V([1-8])$/.exec(s))) return { tipo: 'version', ref: `F${m[1]}` }
    if ((m = /^M([4-8])$/.exec(s))) return { tipo: 'mute', fila: Number(m[1]) }
    throw new Error(`GP estados: el control "${clave}: '${ref}'" no existe. Usá F1..F8, N11..N88, V1..V8 o M4..M8.`)
  }

  // ============================================================
  // Puente con GP_midi
  // ============================================================
  const midi = () => GP.midi || null
  const leerFisico = (c) => {
    const M = midi()
    if (!M) return BASE_POR_TIPO[c.tipo]
    if (c.tipo === 'fader') return M.fader(c.ref)           // 0..127
    if (c.tipo === 'toggle') return M.button(c.ref)
    if (c.tipo === 'version') return M.versionDe(c.ref)
    return M.muteado(c.fila)
  }
  const aplicarDiscreto = (c, v) => {
    const M = midi()
    if (!M) return
    if (c.tipo === 'toggle') M.setButton(c.ref, v)   // GP_midi lo ajusta al modo del pad
    else if (c.tipo === 'version') M.fijarVersion(c.ref, v | 0)
    else if (c.tipo === 'mute' && M.muteado(c.fila) !== !!v) M.mute(c.fila, !!v)
  }

  // ============================================================
  // Luz (v1.7): el apagón del fin. Funde el lienzo de Hydra y la ventana de
  // salida (proyector), igual que el master. No toca el FMASTER ni la cadena de Hydra.
  // ============================================================
  const luz = window._gpLuz || (window._gpLuz = { apagada: false, timer: null })
  const lienzo = () => document.getElementById('hydra-canvas') ||
    [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0]
  const videoSalida = () => {
    const w = GP.master && GP.master._salida
    try { return w && !w.closed ? w.document.getElementById('gp-salida-video') : null } catch (_) { return null }
  }
  const opacidad = (o, seg = 0) => {
    if (typeof document === 'undefined') return
    const c = lienzo()
    if (c && !document.body.style.background) document.body.style.background = '#000'
    for (const el of [c, videoSalida()]) {
      if (!el) continue
      el.style.transition = seg > 0 ? `opacity ${seg}s linear` : 'none'
      el.style.opacity = String(o)
    }
  }
  const apagar = (op = {}) => {
    const f = { ...cfg.fin, ...op }
    clearInterval(luz.timer)
    luz.apagada = true
    if (f.tipo === 'negro') { opacidad(0); return }
    if (f.tipo === 'strobo') {
      let i = 0
      const total = Math.max(1, f.destellos | 0) * 2
      luz.timer = setInterval(() => {
        i++
        if (i >= total) { clearInterval(luz.timer); opacidad(0); return }
        opacidad(i % 2 ? 0 : 1)
      }, Math.max(20, f.ms))
      return
    }
    opacidad(0, Math.max(0, f.segundos))   // fundido
  }
  const prender = (seg = cfg.volverLuz) => {
    if (!luz.apagada) return
    clearInterval(luz.timer)
    luz.apagada = false
    opacidad(1, seg)
  }

  // v1.8: la luz según dónde estamos
  //   inicio (0) → negro si la canción arranca en negro (salvo suspendido: se ve para diseñar)
  //   fin (modo partes) → apagón del 65 · cualquier otro → luz (con fundido si venía de negro)
  const luzSegun = (n, avisar = true) => {
    if (!can) return
    if (n === 0 && can.negro && !mem.suspendido) { if (!luz.apagada) apagar({ tipo: 'negro' }); return }
    if (n > 0 && n < (can.prenderEn || 1) && !mem.suspendido) { if (!luz.apagada) apagar({ tipo: 'negro' }); return }   // v1.11
    if (n > 0 && can.partes && can.info[n].parte === 'fin') { if (avisar && !mem.suspendido) apagar(can.fin); return }
    prender(n === 0 ? 0 : cfg.encender)
  }

  // ============================================================
  // Estado interno
  // ============================================================
  let can = null          // la canción cargada con init
  let numero = 0          // 0 = inicio · 1..N = estados
  let objetivo = {}       // valores del estado actual (ya resueltos)
  const desde = {}        // valores al momento del cambio (de ahí arranca el fundido)
  const valores = {}      // lo que se está usando ahora mismo
  const toque = {}        // fader → { base, tocado, t }
  const fisico = {}       // fader → posición física suavizada (0..1)
  let tCambio = 0, durFundido = 0, fundiendo = false
  let anim = {}           // v1.12: clave → { a, b, s, suave, t0 } (animaciones del estado actual)
  let ultimoTick = performance.now()
  let ultimaNota = -1e9

  // v1.12: ¿es una animación? [desde|null, hasta, segundos(, 'suave')] sobre un valor que en la base es número
  const esAnimacion = (k, v) => Array.isArray(v) && (v.length === 3 || v.length === 4) &&
    (v[0] === null || typeof v[0] === 'number') && typeof v[1] === 'number' && typeof v[2] === 'number' &&
    (v.length === 3 || typeof v[3] === 'string') && can && typeof can.lista[0][k] === 'number'
  const valorAnim = (an, ahora) => {
    if (an.azar) {   // v1.13: cada s segundos, un valor nuevo al azar entre a y b
      const paso = Math.max(0.02, an.s) * 1000
      const n = Math.floor((ahora - an.t0) / paso)
      if (n !== an.n) { an.n = n; an.prev = an.val; an.val = an.a + Math.random() * (an.b - an.a) }
      if (!an.suave || an.prev == null) return an.val
      return an.prev + (an.val - an.prev) * suave(clamp01((ahora - an.t0 - n * paso) / paso))
    }
    const x = an.s > 0 ? clamp01((ahora - an.t0) / (an.s * 1000)) : 1
    return an.a + (an.b - an.a) * (an.suave ? suave(x) : x)
  }
  const meta = k => (anim[k] ? (anim[k].azar ? anim[k].a : anim[k].b) : objetivo[k])   // a dónde va (para fundidos y discretos)

  const escribir = (k, v) => {
    if (v === undefined) return
    valores[k] = v
    if (can.destino) can.destino[k] = v
  }

  // ============================================================
  // Cada cuadro: fundidos + takeover de faders → destino
  // ============================================================
  const tick = () => {
    if (!can) return
    const ahora = performance.now()
    const dt = Math.min(100, Math.max(0, ahora - ultimoTick))
    ultimoTick = ahora
    const t = durFundido > 0 ? clamp01((ahora - tCambio) / (durFundido * 1000)) : 1
    const kf = suave(t)
    const aFisico = 1 - Math.exp(-dt / Math.max(1, cfg.suavizado * 1000))

    for (const k of can.claves) {
      const c = can.controles[k]
      if (!c && anim[k]) {
        // v1.12: valor suelto animado: se escribe hasta que termina
        const an = anim[k]
        if (!an.fin) { escribir(k, valorAnim(an, ahora)); if (!an.azar && ahora - an.t0 >= an.s * 1000) an.fin = true }
      } else if (!c) {
        // valores sueltos: sólo se escriben mientras dura el fundido (después
        // quedan quietos, así un ajuste a mano con Ctrl+Enter se respeta)
        if (fundiendo && esFundible(desde[k], objetivo[k])) escribir(k, mezclar(desde[k], objetivo[k], kf))
      } else if (c.tipo === 'fader') {
        const raw = leerFisico(c)
        const tk = toque[k]
        if (!tk.tocado && Math.abs(raw - tk.base) > cfg.umbralToque) { tk.tocado = true; tk.t = ahora }
        fisico[k] += (raw / 127 - fisico[k]) * aFisico
        const curado = anim[k] ? valorAnim(anim[k], ahora) : mezclar(desde[k], objetivo[k], kf)   // v1.12
        const m = tk.tocado ? suave(clamp01((ahora - tk.t) / Math.max(1, cfg.mezclaToque * 1000))) : 0
        escribir(k, typeof curado === 'number' ? curado + (fisico[k] - curado) * m : curado)
      } else {
        escribir(k, leerFisico(c))   // toggles, versiones y mutes: manda lo que está en la consola
      }
    }
    if (t >= 1) fundiendo = false
  }

  let erroresTick = 0
  if (window._gpEstadosLoop) cancelAnimationFrame(window._gpEstadosLoop)
  const loop = () => {
    try { tick() } catch (err) { if (erroresTick++ < 3) console.error('[GP estados]', err) }
    window._gpEstadosLoop = requestAnimationFrame(loop)
  }
  window._gpEstadosLoop = requestAnimationFrame(loop)

  // ============================================================
  // Entrar a un estado
  // ============================================================
  // LEDs de 87/88: fijos = hay a dónde ir · aviso = parpadeo corto al cambiar ·
  // suspendido = parpadeo continuo (el del Akai, valor 2)
  let avisoTimer = null
  const ledsBotones = (aviso) => {
    const M = midi()
    if (!M || !M.luz || !can) return
    clearInterval(avisoTimer)
    const total = can.lista.length - 1
    const poner = (ant, sig) => {
      if (cfg.botonAnterior != null) M.luz(cfg.botonAnterior, ant)
      if (cfg.botonSiguiente != null) M.luz(cfg.botonSiguiente, sig)
    }
    const fijos = () => mem.suspendido ? poner(2, 2)
      : can.orden ? poner(numero > 0 ? 1 : 0, mem.pos < can.orden.length - 1 ? 1 : 0)
      : poner(numero > 0 ? 1 : 0, numero < total ? 1 : 0)
    if (!aviso || mem.suspendido || !(cfg.avisoMs > 0)) { fijos(); return }
    let fase = 0
    const pasos = Math.max(2, Math.round(cfg.avisoMs / 125))
    poner(1, 1)
    avisoTimer = setInterval(() => {
      fase++
      if (fase >= pasos) { clearInterval(avisoTimer); fijos(); return }
      const prendido = fase % 2 === 0
      poner(prendido ? 1 : 0, prendido ? 1 : 0)
    }, 125)
  }

  const textoEstado = () => {
    const total = can.lista.length - 1
    let t = numero === 0 ? 'inicio' : `${numero}/${total} · ${objetivo.nombre}`
    if (can.partes && numero > 0) {
      const i = can.info[numero]
      const etiqueta = `${i.parte}${can.partes[i.parte].length > 1 ? ' ' + (i.variante + 1) : ''}`
      t = objetivo.nombre && objetivo.nombre !== etiqueta ? `${etiqueta} · ${objetivo.nombre}` : etiqueta
      if (can.orden) t = `${mem.pos + 1}/${can.orden.length} · ${t}`
    }
    if (luz.apagada) t += '  · ■ apagado'
    if (mem.suspendido) {
      t = `⏸ ${t}`
      if (mem.sombra !== numero) t += `  ·  canción en ${mem.sombra}`
    }
    return t
  }
  const cartel = (texto) => { if (GP.tools && GP.tools.cartel) GP.tools.cartel.mostrar(texto) }

  const mostrar = (origen, aviso = false) => {
    const texto = textoEstado()
    cartel(texto)
    ledsBotones(aviso)
    console.info(`[GP estados] ${texto}${origen ? `  (${origen})` : ''}`)
  }

  const entrar = (n, { fundir = true, avisar = true, origen = '', conservar = false, fundido = null, mantenerAnim = false, sinLuz = false } = {}) => {
    if (!can) return
    const total = can.lista.length - 1
    n = Math.max(0, Math.min(total, n | 0))
    const anterior = numero
    const proximo = can.lista[n]

    // el fundido arranca de lo que se ve ahora (incluye lo que hayas tocado a mano)
    for (const k of can.claves) {
      const ahora = can.destino && k in can.destino ? can.destino[k] : valores[k]
      desde[k] = copia(ahora === undefined ? proximo[k] : ahora)
    }

    numero = n
    mem.numero = n
    if (!mem.suspendido) mem.sombra = n
    objetivo = proximo
    const animAntes = mantenerAnim ? anim : {}   // v1.14: el pánico no reinicia las animaciones
    tCambio = performance.now()
    // v1.12: animaciones del estado
    anim = {}
    for (const k of can.claves) {
      const v = objetivo[k]
      if (!esAnimacion(k, v)) continue
      const ahora = desde[k]
      const modo = String(v[3] || '')
      anim[k] = { a: v[0] === null ? (typeof ahora === 'number' ? ahora : can.lista[0][k]) : v[0],
                  b: v[1], s: Math.max(0, v[2]), suave: /suave/.test(modo), azar: /azar/.test(modo),   // v1.13
                  t0: tCambio, fin: false, n: null, val: null, prev: null }
      if (animAntes[k]) { anim[k].a = animAntes[k].a; anim[k].t0 = animAntes[k].t0; anim[k].fin = false }   // v1.14
    }
    durFundido = fundido != null ? Math.max(0, fundido) : fundir ? Math.max(0, can.fundidos[n] || 0) : 0   // v1.14: fundido propio
    fundiendo = true

    for (const k of can.claves) {
      const c = can.controles[k]
      if (c && c.tipo === 'fader') {
        // takeover: el fader vuelve a mandar el estado hasta que lo muevas
        // (en modo diseño, al reevaluar, el fader que ya tocaste sigue mandando)
        const raw = leerFisico(c)
        if (fisico[k] == null) fisico[k] = raw / 127
        if (!(conservar && toque[k] && toque[k].tocado)) toque[k] = { base: raw, tocado: false, t: 0 }
      } else if (c) {
        // toggles, versiones, mutes: al instante (con su LED). En modo diseño, al
        // reevaluar, quedan como los dejaste en la consola.
        if (!conservar) aplicarDiscreto(c, meta(k))
      } else if (anim[k]) {
        // v1.12: lo anima tick()
      } else if (durFundido === 0 || !esFundible(desde[k], objetivo[k])) {
        escribir(k, copia(objetivo[k]))   // lo que no se funde, al instante
      }
    }
    tick()
    if (!sinLuz) luzSegun(n, avisar)   // v1.14: el pánico no toca la luz (ni prende después del 65)
    mostrar(origen, avisar && n !== anterior)
    if (avisar && can.alEntrar) {
      try { can.alEntrar(objetivo, n, anterior) } catch (err) { console.error('[GP estados] alEntrar:', err) }
    }
  }

  // ============================================================
  // Modo partes (v1.7)
  // ============================================================
  // índice (en can.lista) de la variante v de una parte (si no hay tantas, la última)
  const indiceDe = (parte, v) => {
    const l = can.partes[parte]
    return l ? l[Math.min(Math.max(0, v), l.length - 1)] : null
  }
  // con orden: cuántas veces apareció la parte antes de la posición p
  const vueltasHasta = (p) => {
    const v = {}
    for (let i = 0; i < p; i++) v[can.orden[i]] = (v[can.orden[i]] || 0) + 1
    return v
  }
  // ir a la posición p del orden
  const irPos = (p, origen) => {
    p = Math.max(0, Math.min(can.orden.length - 1, p))
    const parte = can.orden[p]
    const v = vueltasHasta(p)
    const n = indiceDe(parte, v[parte] || 0)
    mem.pos = p
    mem.vueltas = v
    mem.vueltas[parte] = (v[parte] || 0) + 1
    if (n == null) { console.warn(`[GP estados] el orden dice "${parte}" pero la canción no define esa parte`); return }
    entrar(n, { origen })
  }
  // llegó una nota del canal de estados
  const porNota = (nota) => {
    const parte = cfg.notasPartes[nota]
    if (!parte) { console.info(`[GP estados] nota ${nota} del canal ${cfg.canal}: no es ninguna parte (se ignora)`); return }
    if (parte === 'inicio') { mem.vueltas = {}; mem.pos = -1 }
    const v = mem.vueltas[parte] || 0
    mem.vueltas[parte] = v + 1
    if (can.orden) {
      // se ubica en la próxima aparición de esa parte en el orden (si no está, sigue contando igual)
      let j = -1
      for (let i = mem.pos + 1; i < can.orden.length; i++) if (can.orden[i] === parte) { j = i; break }
      if (j >= 0) mem.pos = j
      else console.info(`[GP estados] llegó ${parte}, que el orden no esperaba acá`)
    }
    const n = indiceDe(parte, v)
    if (n == null) { console.warn(`[GP estados] llegó "${parte}" (nota ${nota}) y la canción no define esa parte`); return }
    if (mem.suspendido) {
      mem.sombra = n
      cartel(textoEstado())
      console.info(`[GP estados] suspendido · la canción pasó a ${parte} ${v + 1}  (GP.estados.alcanzar() para ir)`)
      return
    }
    entrar(n, { origen: `canal ${cfg.canal} · nota ${nota}` })
  }

  // ============================================================
  // Mensajes MIDI: canal de estados + botones 87 (siguiente) / 88 (anterior) del Akai
  // ============================================================
  const procesar = (nombre, data) => {
    if (!can) return
    const [st, d1, d2] = data
    const esNota = st < 0xf0 && (st & 0xf0) === 0x90 && d2 > 0
    const canalDe = esNota ? (st & 0x0f) + 1 : 0
    if (bus.ignorar && bus.ignorar(nombre, data)) {   // v1.10: filtro de GP_midi (notas para otro secuenciador)
      if (canalDe === cfg.canal) avisarNota({ nota: d1, aparato: nombre, accion: 'filtrada' })   // v1.15
      return
    }
    if (!esNota) return
    const canal = canalDe
    if (canal === cfg.canal && !esFuente(nombre)) avisarNota({ nota: d1, aparato: nombre, accion: 'otra fuente' })   // v1.15
    if (canal === cfg.canal && esFuente(nombre)) {
      const ahora = performance.now()
      if (ahora - ultimaNota < cfg.antirrebote) { avisarNota({ nota: d1, aparato: nombre, accion: 'doble' }); return }
      ultimaNota = ahora
      if (can.partes) { porNota(d1); avisarNota({ nota: d1, aparato: nombre, accion: 'parte' }); return }   // v1.7: la nota dice la parte
      // v1.15: nota de inicio (61). Antes de que llegue, nada cuenta
      if (cfg.notaInicio != null) {
        if (d1 === cfg.notaInicio) {
          mem.armado = true
          mem.finLista = false
          if (mem.suspendido) {
            mem.sombra = Math.min(1, can.lista.length - 1)
            cartel(textoEstado())
            avisarNota({ nota: d1, aparato: nombre, accion: 'empieza (suspendido)' })
            return
          }
          mem.sombra = 0
          entrar(Math.min(1, can.lista.length - 1), { origen: `canal ${cfg.canal} · nota ${d1} (empieza)` })
          avisarNota({ nota: d1, aparato: nombre, accion: 'empieza' })
          return
        }
        if (!mem.armado) {
          console.info(`[GP estados] nota ${d1} ignorada: esperando el ${cfg.notaInicio}`)
          avisarNota({ nota: d1, aparato: nombre, accion: 'antes del inicio' })
          return
        }
      }
      // v1.9: 65 = fin (apagón, no avanza)
      if (cfg.notaFin != null && d1 === cfg.notaFin) {
        if (mem.suspendido) { console.info(`[GP estados] suspendido · llegó el fin (${d1}): no apago`); avisarNota({ nota: d1, aparato: nombre, accion: 'fin (suspendido)' }); return }
        mem.finLista = true
        if (cfg.notaInicio != null) mem.armado = false   // v1.15: después del fin se vuelve a esperar el 61
        apagar(can.fin)
        mostrar(`fin (${d1}) · apagón`)
        avisarNota({ nota: d1, aparato: nombre, accion: 'fin' })
        return
      }
      // v1.9: 60 después de un fin (o con la luz apagada por el fin) = la canción arranca de nuevo
      if (cfg.notaEmpezar != null && d1 === cfg.notaEmpezar && mem.finLista && !mem.suspendido) {
        mem.finLista = false
        mem.sombra = 0
        entrar(Math.min(1, can.lista.length - 1), { origen: `canal ${cfg.canal} · nota ${d1} (empezar)` })
        avisarNota({ nota: d1, aparato: nombre, accion: 'empieza' })
        return
      }
      if (mem.suspendido) {
        // modo diseño: no cambia, pero lleva la cuenta de por dónde va la canción
        mem.sombra = Math.min(mem.sombra + 1, can.lista.length - 1)
        cartel(textoEstado())
        console.info(`[GP estados] suspendido · la canción pasó al ${mem.sombra}  (GP.estados.alcanzar() para ir)`)
        avisarNota({ nota: d1, aparato: nombre, accion: 'siguiente (suspendido)' })
        return
      }
      const antes = numero
      E.siguiente(`canal ${cfg.canal}`)
      avisarNota({ nota: d1, aparato: nombre, accion: numero === antes ? 'sin más estados' : 'siguiente' })
      return
    }
    if (canal === 1 && cfg.akai.test(nombre)) {
      if (d1 === cfg.botonSiguiente) E.siguiente(`botón ${d1}`)
      else if (d1 === cfg.botonAnterior) E.anterior(`botón ${d1}`)
    }
  }

  // ============================================================
  // Bus MIDI compartido (mismo código en GP_midi.js y GP_tools.js)
  // ============================================================
  const bus = window._gpMidiBus || (window._gpMidiBus = { oyentes: {}, alCambiarPuertos: {}, acc: null, listo: null })
  if (!bus.conectar) {
    bus.escuchar = (id, fn) => { if (fn) bus.oyentes[id] = fn; else delete bus.oyentes[id] }
    bus.puertos = (id, fn) => { if (fn) bus.alCambiarPuertos[id] = fn; else delete bus.alCambiarPuertos[id] }
    bus.conectar = () => {
      if (!bus.listo) {
        bus.listo = navigator.requestMIDIAccess().then(acc => {
          bus.acc = acc
          const enganchar = () => {
            acc.inputs.forEach(entrada => {
              if (entrada.state !== 'connected') return
              entrada.onmidimessage = (msg) => {
                for (const id in bus.oyentes) {
                  try { bus.oyentes[id](entrada.name, msg.data, msg.timeStamp) } catch (err) { console.error(`[GP bus] ${id}:`, err) }
                }
              }
            })
            for (const id in bus.alCambiarPuertos) {
              try { bus.alCambiarPuertos[id](acc) } catch (err) { console.error(`[GP bus] ${id}:`, err) }
            }
          }
          bus.enganchar = enganchar
          acc.onstatechange = enganchar
          enganchar()
          return acc
        })
      }
      return bus.listo
    }
  }
  bus.escuchar('estados', procesar)

  // ============================================================
  // API
  // ============================================================
  const E = { _version: VERSION, config: cfg }

  E.init = (op = {}) => {
    const destino = op.destino || null

    const controles = {}
    for (const [clave, ref] of Object.entries(op.controles || {})) controles[clave] = leerControl(clave, ref)

    let estados = op.estados || []
    if (!Array.isArray(estados)) {
      estados = Object.keys(estados).map(Number).filter(n => n >= 1).sort((a, b) => a - b).map(n => op.estados[n])
    }

    // v1.7 modo partes: las variantes de cada parte se ponen en fila y se reusa todo lo de la lista
    let partes = null
    const info = [{ parte: null, variante: 0 }]
    if (op.partes) {
      partes = {}
      const plana = []
      for (const parte of Object.keys(op.partes)) {
        if (!PARTES.includes(parte)) console.warn(`[GP estados] parte "${parte}" desconocida: las partes son ${PARTES.join(', ')}`)
        const vars = Array.isArray(op.partes[parte]) ? op.partes[parte] : [op.partes[parte]]
        partes[parte] = []
        vars.forEach((e, i) => {
          const r = { ...(e || {}) }
          if (!r.nombre) r.nombre = vars.length > 1 ? `${parte} ${i + 1}` : parte
          plana.push(r)
          partes[parte].push(plana.length)            // índice en la lista (0 = inicio previo)
          info[plana.length] = { parte, variante: i }
        })
      }
      // como: 'verso' (1.ª variante) · 'verso 2' → número de la lista
      plana.forEach((e, i) => {
        if (typeof e.como !== 'string') return
        const m = /^\s*([a-z]+)\s*(\d+)?\s*$/i.exec(e.como)
        const l = m && partes[m[1]]
        if (!l) throw new Error(`GP estados: "${info[i + 1].parte}" dice como: '${e.como}', y esa parte no existe`)
        e.como = l[Math.min(Math.max(1, Number(m[2] || 1)), l.length) - 1]
      })
      estados = plana
    }

    // claves que manejan los estados: los controles + todo lo que anote algún estado
    const claves = new Set(Object.keys(controles))
    estados.forEach(e => Object.keys(e || {}).forEach(k => { if (!RESERVADAS.has(k)) claves.add(k) }))

    // base = lo que tiene el destino ahora (lo que puso V.init) + op.base
    const base = {}
    const sinBase = []
    for (const k of claves) {
      if (op.base && k in op.base) base[k] = copia(op.base[k])
      else if (destino && k in destino) base[k] = copia(destino[k])
      else if (controles[k]) base[k] = BASE_POR_TIPO[controles[k].tipo]
      else sinBase.push(k)
    }
    if (sinBase.length) {
      console.warn(`[GP estados] "${sinBase.join('", "')}" no existe en la configuración del visual: ¿error de tipeo? (si es nuevo, ponele un valor en V.init)`)
    }

    // resolver cada estado: base (o el estado de "como") + lo que anota
    const resueltos = []
    const resolver = (i, pila) => {
      if (resueltos[i]) return resueltos[i]
      if (pila.includes(i)) throw new Error(`GP estados: los "como" forman un círculo (${[...pila, i].map(x => x + 1).join(' → ')})`)
      const e = estados[i] || {}
      let previo = base
      if (e.como != null) {
        const j = Number(e.como) - 1
        if (!(j >= 0 && j < estados.length)) throw new Error(`GP estados: el estado ${i + 1} dice como: ${e.como}, y ese estado no existe`)
        previo = resolver(j, [...pila, i])
      }
      const r = {}
      for (const k of claves) r[k] = copia(previo[k])
      for (const [k, v] of Object.entries(e)) if (!RESERVADAS.has(k)) r[k] = copia(v)
      r.nombre = e.nombre || (e.como != null ? `${previo.nombre} (bis)` : `estado ${i + 1}`)
      resueltos[i] = r
      return r
    }

    const fundidoDefault = op.fundido != null ? Number(op.fundido) : cfg.fundido
    const inicio = { nombre: 'inicio' }
    for (const k of claves) inicio[k] = copia(base[k])
    const lista = [inicio]
    const fundidos = [fundidoDefault]
    estados.forEach((e, i) => {
      lista.push(resolver(i, []))
      fundidos.push(e && e.fundido != null ? Number(e.fundido) : fundidoDefault)
    })

    const cancion = op.cancion ?? (GP.tools && GP.tools.config ? GP.tools.config.cancion : null)
    can = { cancion, controles, claves: [...claves], lista, fundidos, destino, alEntrar: op.alEntrar || null,
            negro: op.negroHastaEmpezar ?? cfg.negroHastaEmpezar,    // v1.8
            prenderEn: Math.max(1, Number(op.prenderEn) || 1) }       // v1.11
    can.fin = { ...cfg.fin, ...(op.fin || {}) }   // v1.9: también en lista (apagón del 65)
    if (partes) {
      can.partes = partes
      can.info = info
      if (Array.isArray(op.orden) && op.orden.length) {
        const malas = op.orden.filter(p => !partes[p])
        if (malas.length) console.warn(`[GP estados] el orden nombra partes que la canción no define: ${[...new Set(malas)].join(', ')}`)
        can.orden = op.orden.slice()
      }
    }

    // los pads tienen que estar habilitados en GP_midi para que el Akai los cambie
    // (los que faltan entran como toggle; los que ya están conservan su modo)
    const M = midi()
    if (M && M.state) {
      const activos = M.state.activeButtons || []
      const faltan = Object.values(controles).filter(c => c.tipo === 'toggle' && !activos.includes(notaDeBoton(c.ref)))
      if (faltan.length) {
        if (M.modos) M.buttons({ ...M.modos(), ...Object.fromEntries(faltan.map(c => [c.ref, 'toggle'])) })
        else M.buttons([...activos.map(nombreDeNota), ...faltan.map(c => c.ref)])
      }
    } else if (!M) {
      console.warn('[GP estados] GP_midi no está cargado: los controles no van a responder')
    }

    // misma canción → seguimos en el mismo estado (reevaluar no vuelve al principio)
    if (mem.cancion !== cancion) {
      mem.cancion = cancion; mem.numero = 0; mem.sombra = 0; mem.suspendido = false
      mem.finLista = false             // v1.9
      mem.armado = false               // v1.15
      mem.vueltas = {}; mem.pos = -1
      prender(0)                       // canción nueva: si la anterior terminó en apagón, vuelve la luz
    }                                  // (v1.8: entrar() la vuelve a negro si arranca en negro)
    entrar(Math.min(mem.numero, lista.length - 1), { fundir: false, avisar: false, origen: 'init', conservar: mem.suspendido })
    return E
  }

  // con orden (modo partes), 87/88 recorren la canción esperada; si no, la lista de estados
  E.siguiente = (origen = 'código') => {
    if (!can) return E
    if (can.orden) {
      if (mem.pos >= can.orden.length - 1) { console.info('[GP estados] ya estás en el final del orden'); return E }
      irPos(mem.pos + 1, origen)
      return E
    }
    if (numero >= can.lista.length - 1) { console.info('[GP estados] ya estás en el último estado'); return E }
    entrar(numero + 1, { origen })
    return E
  }
  E.anterior = (origen = 'código') => {
    if (!can) return E
    if (can.orden) {
      if (mem.pos <= 0) { mem.pos = -1; mem.vueltas = {}; entrar(0, { origen }); return E }
      irPos(mem.pos - 1, origen)
      return E
    }
    if (numero <= 0) return E
    entrar(numero - 1, { origen })
    return E
  }
  E.ir = (n, origen = 'código') => { entrar(n, { origen }); return E }
  // modo partes: ir a una parte ('verso', 2 = segunda variante) como si hubiera llegado su nota
  E.parte = (parte, variante = 1) => {
    if (!can || !can.partes) { console.info('[GP estados] esta canción no usa partes'); return E }
    const n = indiceDe(parte, variante - 1)
    if (n == null) { console.warn(`[GP estados] la canción no define "${parte}"`); return E }
    entrar(n, { origen: 'código' })
    return E
  }
  // v1.14: botón de pánico — vuelve al estado actual tal como está escrito (deshace lo que tocaste a mano)
  E.restablecer = () => {
    if (!can) return E
    entrar(numero, { origen: 'pánico ↺', avisar: false, fundido: cfg.fundidoRestablecer, mantenerAnim: true, sinLuz: true })
    console.info(`[GP estados] ↺ restablecido: ${textoEstado()}`)
    return E
  }

  E.reiniciar = () => {
    mem.sombra = 0; mem.vueltas = {}; mem.pos = -1
    mem.finLista = false   // v1.9
    mem.armado = false     // v1.15
    prender(0)
    entrar(0, { fundir: false, origen: 'reiniciar' })   // v1.8: si arranca en negro, queda en negro
    return E
  }
  // apagón / luz a mano (prueba): GP.estados.apagar({ tipo: 'strobo' }) · GP.estados.luz()
  E.apagar = (op) => { apagar({ ...(can && can.fin), ...(op || {}) }); if (can) mostrar('apagón'); return E }
  E.luz = (seg) => { prender(seg); if (can) mostrar('luz'); return E }

  // ============================================================
  // Modo diseño: suspender los estados
  // ============================================================
  // Suspendido, el canal de estados no mueve nada (pero se cuenta por dónde va
  // la canción). 87/88 y la consola siguen navegando. Al reevaluar el sketch,
  // lo que tocaste a mano se conserva.
  E.suspender = (v = !mem.suspendido) => {
    mem.suspendido = !!v
    if (mem.suspendido) mem.sombra = numero
    luzSegun(numero, false)   // v1.8: suspendido se ve siempre · al reanudar en el inicio vuelve a negro
    if (can) mostrar(mem.suspendido ? 'suspendido: el canal de estados no mueve nada' : 'reanudado')
    if (!mem.suspendido && mem.sombra !== numero) console.info(`[GP estados] la canción va por el ${mem.sombra}: GP.estados.alcanzar() para ir`)
    return E
  }
  E.reanudar = ({ alcanzar = false } = {}) => { E.suspender(false); if (alcanzar) E.alcanzar(); return E }
  E.alcanzar = () => { if (can) entrar(mem.sombra, { origen: 'alcanzar' }); return E }

  // ============================================================
  // Copiar el estado actual (para pegarlo en ESTADOS)
  // ============================================================
  const CLAVE_CAPTURAS = c => `GP_estados_capturas_${c || 'sin_nombre'}`
  const leerCapturas = () => { try { return JSON.parse(localStorage.getItem(CLAVE_CAPTURAS(can && can.cancion)) || '[]') } catch (_) { return [] } }
  const grabarCapturas = l => { try { localStorage.setItem(CLAVE_CAPTURAS(can && can.cancion), JSON.stringify(l)) } catch (_) {} }

  const r2 = v => Math.round(v * 100) / 100
  const fmt = v => {
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : r2(v).toFixed(2)
    if (typeof v === 'string') return `'${v.replace(/'/g, "\\'")}'`
    if (Array.isArray(v)) return `[${v.map(fmt).join(', ')}]`
    if (v && typeof v === 'object') return JSON.stringify(v)
    return String(v)
  }
  const igual = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return r2(a) === r2(b)
    return JSON.stringify(a) === JSON.stringify(b)
  }
  const clave = k => /^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`

  // lo que se está viendo ahora: faders (con lo que tocaste), toggles, versiones,
  // mutes y los valores sueltos del visual (con lo que cambiaste con Ctrl+Enter)
  const valoresActuales = () => {
    const out = {}
    for (const k of can.claves) {
      const c = can.controles[k]
      if (c && c.tipo !== 'fader') out[k] = leerFisico(c)
      else if (c) out[k] = valores[k]
      else out[k] = can.destino && k in can.destino ? can.destino[k] : valores[k]
    }
    return out
  }

  // completo: true = todas las claves · false (default) = sólo lo que difiere de la base
  E.copiar = ({ completo = false, nombre } = {}) => {
    if (!can) return ''
    const base = can.lista[0]
    const ahora = valoresActuales()
    const partes = [`nombre: ${fmt(nombre || (numero === 0 ? 'nuevo' : `${objetivo.nombre} (copia)`))}`]
    for (const k of can.claves) {
      if (ahora[k] === undefined) continue
      if (!completo && igual(ahora[k], base[k])) continue
      partes.push(`${clave(k)}: ${fmt(ahora[k])}`)
    }
    const texto = `{ ${partes.join(', ')} },`
    const lista = leerCapturas()
    const hora = new Date().toTimeString().slice(0, 5)
    lista.push({ texto, desde: numero === 0 ? 'inicio' : `${numero} · ${objetivo.nombre}`, hora })
    grabarCapturas(lista)
    console.log(`%c[GP estados] captura ${lista.length} (desde ${lista[lista.length - 1].desde}):`, 'color:#9cf')
    console.log(texto)
    try { navigator.clipboard && navigator.clipboard.writeText(texto).catch(() => {}) } catch (_) {}
    cartel(`📋 captura ${lista.length} copiada`)
    setTimeout(() => cartel(textoEstado()), 1500)
    return texto
  }
  E.capturas = () => { const l = leerCapturas(); l.forEach((c, i) => console.log(`${i + 1} · ${c.hora} · desde ${c.desde}\n${c.texto}`)); return l }
  E.borrarCapturas = () => { grabarCapturas([]); console.info('[GP estados] capturas borradas'); return E }
  // descarga las capturas como un .js listo para copiar a ESTADOS
  E.guardarCapturas = () => {
    const l = leerCapturas()
    if (!l.length) { console.info('[GP estados] no hay capturas (Ctrl+Alt+C para copiar el estado actual)'); return E }
    const d = new Date()
    const dd = n => String(n).padStart(2, '0')
    const fecha = `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}_${dd(d.getHours())}-${dd(d.getMinutes())}`
    const cancion = (can && can.cancion) || 'sin_nombre'
    const cuerpo = [
      `// Estados capturados · ${cancion} · ${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())} ${dd(d.getHours())}:${dd(d.getMinutes())}`,
      '// Copiá las líneas que quieras dentro de ESTADOS, en el orden de la canción.',
      '// Sólo anotan lo que difiere de la base (V.init).',
      '',
      'const ESTADOS_CAPTURADOS = [',
      ...l.map((c, i) => `  /* ${i + 1} · ${c.hora} · desde ${c.desde} */\n  ${c.texto}`),
      ']',
      '',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([cuerpo], { type: 'text/javascript' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${cancion}_estados_capturados_${fecha}.js`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    console.info(`[GP estados] ${l.length} capturas guardadas en ${a.download}`)
    return E
  }

  // v1.15: avisos de lo que pasó con cada nota del canal de estados. fn = null lo saca
  E.escucharNotas = (id, fn) => { if (fn) oyentesNota[id] = fn; else delete oyentesNota[id]; return E }

  // ¿este aparato y canal (1..16) son los de los estados? (lo usa el panel de GP_tools)
  E.esCanalEstados = (nombre, canal) => canal === cfg.canal && esFuente(nombre)

  // ---- atajos de teclado (no escriben en el editor; usan la tecla física, así AltGr no molesta) ----
  if (typeof window.addEventListener === 'function') {
    if (window._gpEstadosAtajos) window.removeEventListener('keydown', window._gpEstadosAtajos, true)
    window._gpEstadosAtajos = (e) => {
      if (!e.ctrlKey || !e.altKey) return
      const acciones = { KeyE: () => E.suspender(), KeyC: () => E.copiar(), KeyD: () => E.guardarCapturas() }
      const accion = acciones[e.code]
      if (!accion) return
      e.preventDefault()
      e.stopPropagation()
      accion()
    }
    window.addEventListener('keydown', window._gpEstadosAtajos, true)
  }

  // valor que se está usando ahora (con takeover y fundido incluidos)
  E.valor = clave => valores[clave]

  // todos los estados ya resueltos, en una tabla en la consola
  E.tabla = () => {
    if (!can) return
    const filas = {}
    can.lista.forEach((e, i) => {
      const fila = {}
      for (const k of can.claves) {
        const v = e[k]
        fila[k] = typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.join(' ') : v
      }
      filas[i === 0 ? '0 · inicio' : `${i} · ${e.nombre}`] = fila
    })
    console.table(filas)
  }

  Object.defineProperties(E, {
    numero: { get: () => numero },                                  // 0 = inicio
    total: { get: () => (can ? can.lista.length - 1 : 0) },
    actual: { get: () => objetivo },                                // el estado actual, resuelto
    nombre: { get: () => (objetivo && objetivo.nombre) || '' },
    parte: { get: () => (can && can.partes && can.info[numero] ? can.info[numero].parte : null) },   // v1.7
    apagado: { get: () => luz.apagada },
    usaPartes: { get: () => !!(can && can.partes) },                 // v1.9 (lo usa la línea de tiempo de GP_tools)
    suspendido: { get: () => mem.suspendido },
    cancion: { get: () => (can ? can.cancion : null) },                                        // v1.15
    esperandoInicio: { get: () => !!(can && !can.partes && cfg.notaInicio != null && !mem.armado) },   // v1.15
    cancionEn: { get: () => mem.sombra },                            // por dónde va la canción
    // control físico → nombre en la canción: { F3: 'brillo', N11: 'strobe', V2: 'forma', M8: 'muteCanal1' }
    nombres: { get: () => {
      const m = {}
      if (!can) return m
      for (const [k, c] of Object.entries(can.controles)) {
        const ref = c.tipo === 'version' ? 'V' + String(c.ref).slice(1) : c.tipo === 'mute' ? 'M' + c.fila : c.ref
        if (ref && !m[ref]) m[ref] = k
      }
      return m
    } },
  })
  E._tick = tick   // para pruebas

  GP.estados = E
  if (bus.conectar && typeof navigator !== 'undefined' && navigator.requestMIDIAccess) bus.conectar().catch(() => {})
  console.info(`[GP estados] ${VERSION} cargado`)
})()
