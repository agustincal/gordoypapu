// ============================================================
// GP_M-LIVE_v07.js  ·  LIVE/
// MASTER del show (Gordo y Papu) · Fase 3
// Rol: un solo sketch que queda cargado toda la noche y va llamando a cada
//      canción de LIVE/sketches/ sin tocarla. Entre canción y canción limpia
//      todo lo que la anterior dejó puesto (pantalla, update, MIDI, mic, videos).
// 06/12/2026 (v07: la ventana de salida copia el lienzo a 30 cuadros por segundo (antes 60): menos carga
//         para la placa de video. SALIDA_FPS lo cambia · medidor de rendimiento LIVE/arq/GP_rendimiento.js:
//         se prende solo al arrancar (MEDIR_RENDIMIENTO) y Ctrl+Alt+M lo apaga y baja el informe)
// Creado: 04/11/2026 (v01: primera versión, para el ensayo general — ver si
//         las 5 canciones cargan bien desde acá y si al ir y volver se ven igual)
//         04/11/2026: recargar pasa de Ctrl+Alt+R a Ctrl+Alt+9 (la R grababa a la vez con GP_tools)
//         06/11/2026 (v02: cartel de la canción arriba al medio · al cambiar de canción se apaga lo de
//         Perdido (cuadro de la cadena y sus luces): necesita el motor de Perdido LIVE-v1.4)
//         30/11/2026 (v03: modo LOCAL — en el editor de Hydra local (localhost) todo se lee del disco,
//         sin internet: canciones, arq, videos, imágenes, manuales y ensayos. En hydra.ojack.xyz sigue
//         leyendo de GitHub como siempre. Las canciones y los arq NO se tocan: el master les cambia
//         las direcciones de GitHub por las del disco al cargarlas)
//         30/11/2026 (v04: entre canción y canción pasa por NEGRO — fundido de salida, negro, fundido de
//         entrada (tiempos en NEGRO, abajo) · GP.master.alSalir(fn): cada canción anota lo que hay que
//         apagar al irse (relojes, cuadros, luces) y el master lo ejecuta al cambiar de canción)
//         + VENTANA DE SALIDA: una segunda ventana sólo con la imagen (sin código ni paneles) para el
//         proyector; el editor queda en tu pantalla · RESOLUCION de render fija (1920×1080)
//         03/12/2026 (v05: respeta el NEGRO HASTA EMPEZAR de GP_estados v1.8 — si la canción
//         nueva arranca en negro, el master no la prende: se prende con la 1.ª nota de estados (o 87))
//         03/12/2026 (v06: SIN paso por negro — cada canción ya empieza y termina en negro por sus
//         estados, así que el master corta seco. Sólo se asegura de que el lienzo quede visible
//         si la canción nueva no arranca en negro)
// ============================================================
//
// CÓMO SE USA
//   Pegá este sketch en Hydra y Ctrl+Shift+Enter. Arranca en la canción 1.
//
//   Teclado (funciona aunque el cursor esté en el código):
//     Ctrl+Alt+1 … 5   ir a esa canción
//     Ctrl+Alt+→ / ←   siguiente / anterior
//     Ctrl+Alt+0       negro (limpia y no carga nada)
//     Ctrl+Alt+9       recargar la canción actual (la R es del grabador de GP_tools)
//     Ctrl+Alt+8       abrir (o volver a conectar) la ventana de salida
//     Ctrl+Alt+M       medidor de rendimiento: apagar y bajar el informe (o volver a prender)
//   En Mac: Control + Option (no Cmd) + la misma tecla
//
//   Consola:
//     GP.master.ir(3)          ir a la canción 3
//     GP.master.siguiente()    GP.master.anterior()
//     GP.master.negro()
//     GP.master.informe()      tabla: cuántas veces cargó cada una, cuánto tardó, errores
//
//   Para las canciones:
//     GP.master?.alSalir?.(() => { ...apagar lo mío... })
//       se ejecuta una sola vez, cuando el master pasa a otra canción (o a negro).
//       Sin master (la canción sola) esa línea no hace nada.
//
// QUÉ PROBAR EN EL ENSAYO GENERAL
//   1. Cada canción carga sin errores (cartel verde arriba al medio; si falla, rojo
//      y el error en la consola).
//   2. MIDI, estados (canal 16 / botones 87-88) y FMASTER responden en cada una.
//   3. Ir y volver: 1 → 3 → 1 · 5 → 2 → 5. Si una canción se ve distinta la segunda vez,
//      algo de la anterior no se limpió: anotá cuál venía antes.
//   4. Cuánto tarda cada carga (GP.master.informe()).
//
// LAS CANCIONES NO SE TOCAN
//   El master lee el archivo de cada canción tal cual está en LIVE/sketches/ y lo
//   ejecuta. Sólo le cambia, al vuelo y sin guardar nada:
//     - GP_SHA  → usa el del master (así todo el show sale del mismo commit)
//     - no vuelve a cargar GP_midi / GP_estados / GP_tools (los carga el master una vez)
//     - en modo LOCAL: las direcciones de GitHub (raw / jsDelivr / API) pasan a ser las del disco
//
// MODO LOCAL (editor de Hydra en tu compu)
//   Necesita: el editor en D:\...\GIT\hydra corriendo (localhost:5173), la carpeta public\gp
//   apuntando a gordoypapu (mklink /J) y el vite.config.js de G&P (lista las carpetas de ensayos).
//   Lo que guardás en gordoypapu se ve al recargar la canción (Ctrl+Alt+9): sin commit ni push.
// ============================================================


// ---- configuración ----
// 'auto'  = en el editor local (localhost) lee del disco · en hydra.ojack.xyz lee lo último de GitHub
// 'local' = siempre del disco (sólo anda en el editor local)
// 'main'  = siempre lo último de GitHub
// un hash = ese commit de GitHub (GitHub Desktop → History → clic derecho → Copy SHA)
const GP_SHA = 'auto'

// true = ensayo (grabador 89, panel, reproductor con los ensayos de cada canción)
// false = show (no se carga GP_tools)
const CON_TOOLS = true

// true = el medidor de rendimiento arranca solo (Ctrl+Alt+M lo apaga y baja rendimiento_<fecha>.json y .csv)
const MEDIR_RENDIMIENTO = true

const CANCIONES = [
  '01_Fluorescente',
  '02_Buscando_Placer',
  '03_Vociferan',
  '04_James',
  '05_Perdido',
]
const CANCION_INICIAL = 1   // 0 = arrancar en negro

// resolución a la que dibuja Hydra (la ventana de salida la escala al proyector). null = la de la ventana
const RESOLUCION = [1920, 1080]

// ventana de salida para el proyector: sólo la imagen, sin código ni paneles
//   true  = se abre sola al cargar el master (la 1ª vez Chrome la bloquea: ícono a la derecha de la
//           barra de direcciones → "Permitir siempre ventanas emergentes de localhost" → Ctrl+Alt+8)
//   Arrastrala al proyector y hacé DOBLE CLIC adentro: pantalla completa (Esc para salir)
const SALIDA = true



// ---- de dónde se lee todo ----
const GP_LOCAL = GP_SHA === 'local' || (GP_SHA === 'auto' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))
const GP_REF = (GP_LOCAL || GP_SHA === 'auto') ? 'main' : GP_SHA   // lo que ven las canciones como GP_SHA
const GP_DISCO = '/gp/'                                            // public/gp del editor = carpeta gordoypapu

const urlGP = (ruta) => GP_LOCAL
  ? `${GP_DISCO}${ruta}?t=${Date.now()}`
  : GP_REF === 'main'
    ? `https://raw.githubusercontent.com/agustincal/gordoypapu/main/${ruta}?t=${Date.now()}`
    : `https://cdn.jsdelivr.net/gh/agustincal/gordoypapu@${GP_REF}/${ruta}`

// modo LOCAL: cambia en el texto de un script las direcciones de GitHub por las del disco
//   raw.githubusercontent.com/agustincal/gordoypapu/<rama>/…  → /gp/…   (canciones, Perdido, manuales, ensayos)
//   cdn.jsdelivr.net/gh/agustincal/gordoypapu@<sha>/…          → /gp/…   (canciones con hash)
//   api.github.com/repos/<repo>/contents/…                     → /gp-lista/…  (lista de ensayos de GP_tools)
const localizar = (texto) => !GP_LOCAL ? texto : texto
  .replace(/https:\/\/raw\.githubusercontent\.com\/(?:agustincal\/gordoypapu|\$\{e\.repo\})\/(?:main|\$\{GP_SHA\}|\$\{e\.rama\})\//g, GP_DISCO)
  .replace(/https:\/\/cdn\.jsdelivr\.net\/gh\/agustincal\/gordoypapu@(?:main|\$\{GP_SHA\})\//g, GP_DISCO)
  .replace(/https:\/\/api\.github\.com\/repos\/(?:agustincal\/gordoypapu|\$\{e\.repo\})\/contents\//g, '/gp-lista/')

const textoGP = async (ruta) => {
  const res = await fetch(urlGP(ruta), { cache: 'no-store' })
  if (!res.ok) throw new Error(`no encontré ${ruta} (${res.status})`)
  return res.text()
}
const cargarGP = async (ruta) => { (0, eval)(localizar(await textoGP(ruta)) + `\n//# sourceURL=${ruta}`) }

console.info(`[GP master] fuente: ${GP_LOCAL ? 'LOCAL (disco, sin internet)' : `GitHub · ${GP_REF}`}`)

// lo común, una sola vez
await cargarGP('LIVE/arq/GP_midi.js')
await cargarGP('LIVE/arq/GP_estados.js')
if (CON_TOOLS) await cargarGP('LIVE/arq/GP_tools.js')
await cargarGP('LIVE/arq/GP_rendimiento.js')
await GP.midi.start()
if (RESOLUCION) setResolution(RESOLUCION[0], RESOLUCION[1])


// ============================================================
// MASTER
// ============================================================
;(() => {
  const VERSION = 'v07'
  const SALIDA_FPS = 30   // v07: cuadros por segundo de la ventana de salida (60 = como antes, más pesado)
  const viejo = GP.master
  const M = GP.master = {
    _version: VERSION,
    actual: viejo ? viejo.actual : 0,          // 0 = negro · 1..5 = canción
    informeDatos: viejo ? viejo.informeDatos : {},
    cargando: false,
    _arrancado: viejo ? viejo._arrancado : false,
    _alSalir: viejo && viejo._alSalir ? viejo._alSalir : [],   // lo que anotó la canción actual
    _salida: viejo ? viejo._salida : null,                     // ventana de salida (proyector)
    _stream: viejo ? viejo._stream : null, _streamDe: viejo ? viejo._streamDe : null,
  }
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor

  // ---- cartel arriba al medio ----
  let cartel = document.getElementById('gp-master-cartel')
  if (!cartel) {
    cartel = document.createElement('div')
    cartel.id = 'gp-master-cartel'
    document.body.appendChild(cartel)
  }
  Object.assign(cartel.style, {
    position: 'fixed', top: '12px', left: '50%', transform: 'translateX(-50%)', zIndex: 10000,
    padding: '8px 12px', borderRadius: '6px', font: '600 14px monospace',
    color: '#000', background: '#7CFC00', pointerEvents: 'none',
    transition: 'opacity .4s', opacity: 0,
  })
  let cartelTimer = null
  const avisar = (texto, tipo = 'ok', fijo = false) => {
    cartel.textContent = texto
    cartel.style.background = tipo === 'error' ? '#ff4040' : tipo === 'carga' ? '#ffd23f' : '#7CFC00'
    cartel.style.opacity = 1
    clearTimeout(cartelTimer)
    if (!fijo) cartelTimer = setTimeout(() => { cartel.style.opacity = 0 }, 3000)
  }

  // ---- el lienzo de Hydra ----
  const lienzo = () => document.getElementById('hydra-canvas') ||
    [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0]
  // sin fundidos: si la canción anterior dejó el lienzo apagado (estados), lo vuelve visible de golpe
  const visible = () => {
    const c = lienzo(); if (!c) return
    if (!document.body.style.background) document.body.style.background = '#000'
    for (const el of [c, videoSalida()]) {
      if (!el) continue
      el.style.transition = 'none'
      el.style.opacity = '1'
    }
  }

  // ---- ventana de salida (proyector): el lienzo de Hydra en vivo, sin nada encima ----
  const videoSalida = () => {
    const w = M._salida
    try { return w && !w.closed ? w.document.getElementById('gp-salida-video') : null } catch (_) { return null }
  }
  M.abrirSalida = () => {
    const c = lienzo()
    if (!c) { console.warn('[GP master] no encontré el lienzo de Hydra'); return M }
    const w = window.open('', 'gp-salida', 'width=960,height=540')
    if (!w) {
      avisar('Chrome bloqueó la ventana de salida: permití ventanas emergentes de localhost y Ctrl+Alt+8', 'error', true)
      return M
    }
    const d = w.document
    d.title = 'G&P · SALIDA'
    d.body.style.cssText = 'margin:0;background:#000;overflow:hidden;cursor:none'
    let v = d.getElementById('gp-salida-video')
    if (!v) {
      v = d.createElement('video')
      v.id = 'gp-salida-video'
      v.muted = true; v.autoplay = true; v.playsInline = true
      v.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#000'
      d.body.appendChild(v)
      // doble clic = pantalla completa en el proyector (Esc para salir)
      d.addEventListener('dblclick', () => {
        if (d.fullscreenElement) d.exitFullscreen().catch(() => {})
        else d.documentElement.requestFullscreen().catch(() => {})
      })
    }
    if (!M._stream || M._streamDe !== c) { M._stream = c.captureStream(SALIDA_FPS); M._streamDe = c }
    if (v.srcObject !== M._stream) v.srcObject = M._stream
    v.play().catch(() => {})
    v.style.opacity = c.style.opacity || '1'
    M._salida = w
    console.info('[GP master] ventana de salida conectada · arrastrala al proyector y doble clic = pantalla completa')
    return M
  }

  // ---- lo que anotan las canciones para apagar al irse ----
  M.alSalir = (fn) => { if (typeof fn === 'function') M._alSalir.push(fn); return M }
  const correrAlSalir = () => {
    const lista = M._alSalir.splice(0)
    for (const fn of lista) { try { fn() } catch (err) { console.warn('[GP master] alSalir:', err) } }
  }

  // ---- limpieza general: deja Hydra y el MIDI como recién abiertos ----
  M.limpiar = () => {
    // lo que la canción anotó en GP.master.alSalir (relojes, cuadros, luces propias)
    correrAlSalir()

    // MIDI: botones, faders, filas, LEDs y funciones de la canción anterior
    try {
      GP.midi.reset()
      GP.midi.versiones({})
      GP.midi.alMensaje(null)      // también apaga el Shift directo de Perdido
      GP.midi.alDisparo(null)
      GP.midi.alVersion(null)
      GP.midi.fundido(true)
    } catch (err) { console.warn('[GP master] limpiar MIDI:', err) }

    // respaldo: Perdido todavía no usa alSalir (el cuadro de la cadena y sus luces)
    try { if (GP.perdido && GP.perdido.apagar) GP.perdido.apagar() } catch (err) { console.warn('[GP master] apagar Perdido:', err) }

    // videos e imágenes de s0..s3 (Perdido, Buscando Placer): pausar antes de soltar
    for (const s of [s0, s1, s2, s3]) {
      try { if (s.src && typeof s.src.pause === 'function') s.src.pause() } catch (e) {}
    }

    // pantalla, update y fuentes
    hush()
    update = () => {}
    speed = 1
    bpm = 30
    render(o0)

    // mic: valores de Hydra por defecto y barras ocultas
    if (typeof a !== 'undefined' && a) {
      try { a.setBins(4); a.setCutoff(2); a.setSmooth(0.4); a.setScale(10); a.hide() } catch (e) {}
    }
  }

  // ---- preparar el texto de la canción (sin tocar el archivo) ----
  const COMUNES = /^\s*await\s+cargarGP\(\s*['"]LIVE\/arq\/GP_(midi|estados|tools)\.js['"]\s*\).*$/gm
  const preparar = (texto, ruta) => localizar(texto
    .replace(/const\s+GP_SHA\s*=\s*['"][^'"]*['"]/, `const GP_SHA = '${GP_REF}'`)
    .replace(COMUNES, (linea, cual) => `// [master] GP_${cual} ya está cargado`))
    + `\n//# sourceURL=${ruta}`

  // ---- ir a una canción ----
  M.ir = async (n) => {
    n = Number(n)
    if (M.cargando) { console.info('[GP master] esperá: todavía está cargando'); return M }
    if (!(n >= 0 && n <= CANCIONES.length)) { console.warn(`[GP master] no hay canción ${n}`); return M }

    M.cargando = true
    M.limpiar()
    M.actual = n

    if (n === 0) {
      avisar('■ negro')
      visible()                   // limpio = negro; el lienzo queda listo para la próxima
      M._anterior = null
      M.cargando = false
      return M
    }

    const nombre = CANCIONES[n - 1]
    const ruta = `LIVE/sketches/${nombre}.js`
    const desde = M._anterior || '—'
    const dato = M.informeDatos[nombre] || (M.informeDatos[nombre] = { cargas: 0, errores: 0, ultimaSeg: null, maxSeg: 0, ultimoError: '' })
    avisar(`… ${n} · ${nombre}`, 'carga', true)
    console.info(`[GP master] → ${n} · ${nombre} (venía de ${desde})`)

    const t0 = performance.now()
    try {
      const codigo = preparar(await textoGP(ruta), ruta)
      await new AsyncFunction(codigo)()
      const seg = (performance.now() - t0) / 1000
      dato.cargas++; dato.ultimaSeg = +seg.toFixed(2); dato.maxSeg = Math.max(dato.maxSeg, dato.ultimaSeg)
      avisar(`▶ ${n} · ${nombre} · ${seg.toFixed(1)} s`)
      console.info(`[GP master] ✓ ${nombre} en ${seg.toFixed(2)} s`)
    } catch (err) {
      dato.errores++; dato.ultimoError = String(err && err.message || err)
      avisar(`✗ ${n} · ${nombre}: ${dato.ultimoError}`, 'error', true)
      console.error(`[GP master] ✗ ${nombre}:`, err)
      M.limpiar()
    }
    M._anterior = nombre
    // corte seco: si la canción arranca en negro (GP_estados v1.8) queda en negro hasta su 1.ª nota de estados
    if (!(GP.estados && GP.estados.apagado)) visible()
    else avisar(`■ ${n} · ${nombre} · en negro hasta la 1.ª nota de estados (o 87)`)
    M.cargando = false
    return M
  }

  M.siguiente = () => M.ir(Math.min(M.actual + 1, CANCIONES.length))
  M.anterior = () => M.ir(Math.max(M.actual - 1, 1))
  M.recargar = () => M.ir(M.actual)
  M.negro = () => M.ir(0)
  M.informe = () => {
    console.table(Object.fromEntries(CANCIONES.map(c => [c, M.informeDatos[c] || { cargas: 0 }])))
    return M
  }

  // ---- teclado: Ctrl+Alt+… (en captura, para que el editor no lo escriba) ----
  if (window._gpMasterTeclas) window.removeEventListener('keydown', window._gpMasterTeclas, true)
  window._gpMasterTeclas = (e) => {
    if (!(e.ctrlKey && e.altKey)) return
    let accion = null
    const d = /^(Digit|Numpad)(\d)$/.exec(e.code)
    if (d && d[2] === '9') accion = M.recargar
    else if (d && d[2] === '8') accion = M.abrirSalida
    else if (d) accion = () => M.ir(Number(d[2]))
    else if (e.code === 'ArrowRight') accion = M.siguiente
    else if (e.code === 'ArrowLeft') accion = M.anterior
    if (!accion) return
    e.preventDefault(); e.stopPropagation()
    accion()
  }
  window.addEventListener('keydown', window._gpMasterTeclas, true)

  avisar(GP_LOCAL ? '● LOCAL · disco' : `● GitHub · ${GP_REF}`)
  if (SALIDA) M.abrirSalida()
  if (MEDIR_RENDIMIENTO && GP.rendimiento) GP.rendimiento.prender()
  console.info(`[GP master] ${VERSION} listo · Ctrl+Alt+1..${CANCIONES.length} · Ctrl+Alt+→ ← · Ctrl+Alt+0 negro · Ctrl+Alt+9 recargar · Ctrl+Alt+8 salida · GP.master.informe()`)
})()

// primera vez: arranca en la canción inicial · al reevaluar el master: se queda donde estaba
if (!GP.master._arrancado) {
  GP.master._arrancado = true
  await GP.master.ir(CANCION_INICIAL)
}
