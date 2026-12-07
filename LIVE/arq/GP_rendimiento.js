// ============================================================
// GP_rendimiento.js  ·  LIVE/arq/
// Medidor de rendimiento para los ensayos (G&P · Fase 3)
// Creado: 06/12/2026 (v1.0)
//
// Qué hace: mientras está prendido, anota UNA LÍNEA POR SEGUNDO con
//   - fps de Hydra (ventana principal) y el peor cuadro de ese segundo (ms)
//   - cuadros trabados (más de 50 ms) en ese segundo
//   - fps de la ventana de salida (lo que llega al proyector)
//   - tareas largas de JavaScript (ms trabados en ese segundo)
//   - memoria de JavaScript (MB)
//   - canción, estado, si la ventana principal tiene foco y si Chrome la considera visible
// y además los EVENTOS: cambio de canción, cambio de estado, foco / sin foco, salida abierta / cerrada, errores.
//
// Uso:
//   Ctrl+Alt+M         prender / apagar. Al apagar baja dos archivos:
//                      rendimiento_<fecha>.json (para analizar con Claude) y rendimiento_<fecha>.csv (planilla)
//   GP.rendimiento.prender() / .apagar() / .estado() / .rescatar()
//   El master lo prende solo al arrancar (MEDIR_RENDIMIENTO = true en el master).
//   Cada 30 s guarda una copia en el navegador: si se cierra o recarga la página sin apagarlo,
//   GP.rendimiento.rescatar() baja lo último guardado.
//
// Cartelito arriba a la derecha (sólo en esta ventana, no sale al proyector):
//   ● MED 12:34 · hydra 60 · salida 30 · peor 22 ms   (rojo si hydra baja de 40 fps o la salida de 20)
// ============================================================
;(() => {
  window.GP = window.GP || {}
  const VERSION = 'v1.0'
  if (GP.rendimiento && GP.rendimiento.version === VERSION) return
  if (GP.rendimiento && GP.rendimiento.apagar) { try { GP.rendimiento.apagar(false) } catch (_) {} }

  const R = { version: VERSION }
  GP.rendimiento = R

  const CLAVE = 'gpRendimiento_copia'
  const TRABADO_MS = 50

  let midiendo = false
  let inicio = 0
  let fechaInicio = null
  let muestras = []
  let eventos = []

  // ---- contadores del segundo en curso ----
  let cuadros = 0, peorCuadro = 0, trabados = 0, ultimoCuadro = 0
  let cuadrosSalida = 0
  let tareasLargasMs = 0
  let rafId = 0, relojId = 0, copiaId = 0
  let observador = null
  let videoVigilado = null

  const ahora = () => performance.now()
  const seg = () => +((ahora() - inicio) / 1000).toFixed(1)
  const dos = n => String(n).padStart(2, '0')
  const fechaArchivo = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}_${dos(d.getHours())}-${dos(d.getMinutes())}`
  const reloj = s => `${Math.floor(s / 60)}:${dos(Math.floor(s % 60))}`

  const evento = (tipo, detalle = '') => { if (midiendo) eventos.push({ t: seg(), tipo, detalle: String(detalle) }) }

  const cancionActual = () => {
    const m = GP.master
    if (m && m.actual === 0) return 'negro'
    return (m && m._anterior) || (window._gpEstadosMem && window._gpEstadosMem.cancion) || '—'
  }
  const estadoActual = () => (window._gpEstadosMem && window._gpEstadosMem.numero) || 0

  // ---- cuadros de Hydra (ventana principal) ----
  const cuadro = (t) => {
    if (!midiendo) return
    if (ultimoCuadro) {
      const d = t - ultimoCuadro
      if (d > peorCuadro) peorCuadro = d
      if (d > TRABADO_MS) trabados++
    }
    ultimoCuadro = t
    cuadros++
    rafId = requestAnimationFrame(cuadro)
  }

  // ---- cuadros que llegan a la ventana de salida ----
  const videoSalida = () => {
    const w = GP.master && GP.master._salida
    try { return w && !w.closed ? w.document.getElementById('gp-salida-video') : null } catch (_) { return null }
  }
  const vigilarSalida = () => {
    const v = videoSalida()
    if (v === videoVigilado) return
    videoVigilado = v
    if (!v) { evento('salida', 'cerrada'); return }
    evento('salida', 'abierta')
    if (typeof v.requestVideoFrameCallback !== 'function') return
    const contar = () => {
      if (!midiendo || videoVigilado !== v) return
      cuadrosSalida++
      v.requestVideoFrameCallback(contar)
    }
    v.requestVideoFrameCallback(contar)
  }

  // ---- foco, visibilidad, errores ----
  const alFoco = () => evento('foco', 'tiene foco')
  const alSinFoco = () => evento('foco', 'perdió el foco')
  const alVisibilidad = () => evento('visible', document.visibilityState)
  const alError = (e) => evento('error', (e && (e.message || (e.reason && e.reason.message) || e.reason)) || 'error')

  // ---- cartelito ----
  const cartel = () => {
    let el = document.getElementById('gpRendimiento')
    if (!el) {
      el = document.createElement('div')
      el.id = 'gpRendimiento'
      el.style.cssText = 'position:fixed;top:6px;right:8px;z-index:99998;padding:3px 8px;border-radius:4px;' +
        'font:12px monospace;color:#fff;background:rgba(0,0,0,.6);pointer-events:none;white-space:nowrap'
      document.body.appendChild(el)
    }
    return el
  }

  // ---- una muestra por segundo ----
  let ultimaCancion = null, ultimoEstado = null
  const tic = () => {
    vigilarSalida()
    const c = cancionActual(), e = estadoActual()
    if (c !== ultimaCancion) { evento('canción', c); ultimaCancion = c }
    if (e !== ultimoEstado) { evento('estado', e); ultimoEstado = e }
    const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null
    const m = {
      t: seg(),
      cancion: c,
      estado: e,
      fps: cuadros,
      peorMs: Math.round(peorCuadro),
      trabados,
      salidaFps: videoVigilado ? cuadrosSalida : null,
      largasMs: Math.round(tareasLargasMs),
      memMB: mem,
      foco: document.hasFocus(),
      visible: document.visibilityState === 'visible',
    }
    muestras.push(m)
    const malo = m.fps < 40 || (m.salidaFps != null && m.salidaFps < 20)
    const el = cartel()
    el.style.background = malo ? 'rgba(190,0,0,.85)' : 'rgba(0,0,0,.6)'
    el.textContent = `● MED ${reloj(m.t)} · hydra ${m.fps} · salida ${m.salidaFps == null ? '—' : m.salidaFps} · peor ${m.peorMs} ms`
    cuadros = 0; peorCuadro = 0; trabados = 0; cuadrosSalida = 0; tareasLargasMs = 0
    // si Chrome frenó la ventana, el rAF pudo quedar parado: lo relanzamos
    if (!rafId) rafId = requestAnimationFrame(cuadro)
  }

  const datos = () => ({
    version: VERSION,
    inicio: fechaInicio && fechaInicio.toISOString(),
    duracionSeg: muestras.length ? muestras[muestras.length - 1].t : 0,
    navegador: navigator.userAgent,
    pantalla: `${screen.width}x${screen.height} @${window.devicePixelRatio}`,
    lienzo: (() => { const c = document.querySelector('canvas'); return c ? `${c.width}x${c.height}` : '—' })(),
    columnas: 't (s) · cancion · estado · fps hydra · peor cuadro ms · cuadros trabados (>50 ms) · fps salida · ms de tareas largas · memoria MB · foco · visible',
    muestras,
    eventos,
  })

  const guardarCopia = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos())) } catch (_) {} }

  const bajar = (texto, nombre, tipo) => {
    const url = URL.createObjectURL(new Blob([texto], { type: tipo }))
    const a = document.createElement('a')
    a.href = url; a.download = nombre; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 20000)
  }
  const csv = (d) => {
    const cab = 't,cancion,estado,fps,peorMs,trabados,salidaFps,largasMs,memMB,foco,visible'
    const filas = d.muestras.map(m => [m.t, m.cancion, m.estado, m.fps, m.peorMs, m.trabados,
      m.salidaFps == null ? '' : m.salidaFps, m.largasMs, m.memMB == null ? '' : m.memMB, m.foco ? 1 : 0, m.visible ? 1 : 0].join(','))
    return [cab, ...filas].join('\n')
  }
  const bajarTodo = (d) => {
    const base = `rendimiento_${fechaArchivo(d.inicio ? new Date(d.inicio) : new Date())}`
    bajar(JSON.stringify(d), `${base}.json`, 'application/json')
    setTimeout(() => bajar(csv(d), `${base}.csv`, 'text/csv'), 400)
  }

  R.prender = () => {
    if (midiendo) return R
    midiendo = true
    inicio = ahora(); fechaInicio = new Date()
    muestras = []; eventos = []
    cuadros = 0; peorCuadro = 0; trabados = 0; ultimoCuadro = 0; cuadrosSalida = 0; tareasLargasMs = 0
    ultimaCancion = null; ultimoEstado = null; videoVigilado = undefined
    evento('inicio', document.hasFocus() ? 'con foco' : 'sin foco')
    rafId = requestAnimationFrame(cuadro)
    relojId = setInterval(tic, 1000)
    copiaId = setInterval(guardarCopia, 30000)
    try {
      observador = new PerformanceObserver(lista => { for (const x of lista.getEntries()) tareasLargasMs += x.duration })
      observador.observe({ entryTypes: ['longtask'] })
    } catch (_) { observador = null }
    window.addEventListener('focus', alFoco)
    window.addEventListener('blur', alSinFoco)
    document.addEventListener('visibilitychange', alVisibilidad)
    window.addEventListener('error', alError)
    window.addEventListener('unhandledrejection', alError)
    window.addEventListener('beforeunload', guardarCopia)
    console.info(`[GP rendimiento] ${VERSION} midiendo · Ctrl+Alt+M para apagar y bajar el informe`)
    return R
  }

  R.apagar = (bajarArchivos = true) => {
    if (!midiendo) return R
    evento('fin')
    midiendo = false
    cancelAnimationFrame(rafId); rafId = 0
    clearInterval(relojId); clearInterval(copiaId)
    if (observador) { try { observador.disconnect() } catch (_) {} observador = null }
    window.removeEventListener('focus', alFoco)
    window.removeEventListener('blur', alSinFoco)
    document.removeEventListener('visibilitychange', alVisibilidad)
    window.removeEventListener('error', alError)
    window.removeEventListener('unhandledrejection', alError)
    window.removeEventListener('beforeunload', guardarCopia)
    const d = datos()
    guardarCopia()
    const el = document.getElementById('gpRendimiento'); if (el) el.remove()
    if (bajarArchivos) bajarTodo(d)
    console.info(`[GP rendimiento] apagado · ${d.muestras.length} s medidos · ${d.eventos.length} eventos`)
    return R
  }

  R.alternar = () => (midiendo ? R.apagar() : R.prender())
  R.estado = () => ({ midiendo, segundos: muestras.length, eventos: eventos.length })
  R.rescatar = () => {
    try {
      const t = localStorage.getItem(CLAVE)
      if (!t) { console.warn('[GP rendimiento] no hay copia guardada'); return R }
      bajarTodo(JSON.parse(t))
    } catch (err) { console.warn('[GP rendimiento] no pude rescatar la copia:', err) }
    return R
  }

  // ---- Ctrl+Alt+M (tecla física: con AltGr no se confunde) ----
  if (window._gpRendimientoTecla) window.removeEventListener('keydown', window._gpRendimientoTecla, true)
  window._gpRendimientoTecla = (e) => {
    if (!e.ctrlKey || !e.altKey || e.code !== 'KeyM') return
    e.preventDefault(); e.stopPropagation()
    R.alternar()
  }
  window.addEventListener('keydown', window._gpRendimientoTecla, true)

  console.info(`[GP rendimiento] ${VERSION} listo · Ctrl+Alt+M prende / apaga`)
})()
