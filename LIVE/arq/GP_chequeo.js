// ============================================================
// GP_chequeo.js  ·  LIVE/arq/
// Genérico · SÓLO ENSAYO (el master no lo carga en el show) · Gordo y Papu
// Rol: chequear con el músico las notas de estados (canal 16) de cada canción.
//      Se ve sólo en tu pantalla (nunca sale al proyector). Ctrl+Alt+K lo muestra / esconde.
//   · la última nota del canal 16, grande: 61 EMPIEZA · 60 SIGUIENTE · 65 FIN · IGNORADA
//   · a qué estado llevó: "estado 4 de 7 · nombre" (los nombres de tu sketch)
//   · al llegar el 65, el resumen: ✓ llegaron todos · sobran · faltan
//   · REFERENCIA: guardás una pasada buena y las siguientes se comparan compás por compás
//   · alarmas: 65 antes de tiempo · notas tocadas a mano por el canal 16 · doble disparo ·
//     otro 61 en medio de la canción · notas por el canal 16 desde el Akai
//   · de qué aparato vino cada nota
//   Funciona igual con la banda o con el reproductor de ensayo de GP_tools.
// Necesita: GP_estados v1.15 o más nuevo (GP.estados.escucharNotas).
// Creado: 2026-12-09 (v1.0)
// ============================================================
;(function () {
  window.GP = window.GP || {}
  const GP = window.GP
  const VERSION = 'v1.0'

  if (GP.chequeo && GP.chequeo._version === VERSION) return
  if (GP.chequeo && GP.chequeo._quitar) GP.chequeo._quitar()

  const cfg = {
    akai: /apc|akai_?ensayo/i,     // el APC mini: no es el DAW
    tolerancia: 0.5,               // compases: hasta acá, una nota llegó "en el mismo lugar" que la referencia
    toleranciaSinReloj: 1000,      // ms, si no llega clock
    dawInicioMs: 1000,             // un 60 que llega en el primer segundo después del Start es el del DAW
    finTempranoMs: 20000,          // un 65 antes de esto (desde el Start) es un error
    filas: 14,                     // cuántas notas se ven en la lista
  }

  const C = GP.chequeo = { _version: VERSION, config: cfg }
  const CLAVE_VISIBLE = 'gp-chequeo-visible'
  const claveRef = c => `gp-chequeo-ref-${c}`

  // ---- estado de la pasada ----
  let t0 = null            // performance.now() del Start del DAW
  let relojes = []         // últimos tiempos de clock (para el compás)
  let pasada = []          // notas de esta pasada
  let cancion = null
  let ultimoInicio = null  // hubo un 61 en esta pasada
  let resumen = null

  const ahoraMs = () => performance.now()
  const negraMs = () => {
    if (relojes.length < 25) return null
    const n = relojes.length - 1
    return ((relojes[n] - relojes[0]) / n) * 24
  }
  const compasMs = () => { const q = negraMs(); return q ? q * 4 : null }
  const tiempoCancion = () => (t0 == null ? null : ahoraMs() - t0)
  const reloj = ms => {
    if (ms == null) return '—'
    const s = Math.max(0, ms / 1000)
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  }
  const corto = n => String(n || '').replace(/_?ensayo/i, ' (ensayo)').slice(0, 18)

  // ---- referencia (una pasada buena, por canción) ----
  const leerRef = () => { try { return JSON.parse(localStorage.getItem(claveRef(cancion)) || 'null') } catch (_) { return null } }
  const cambiosDe = lista => lista.filter(x => x.accion === 'empieza' || x.accion === 'siguiente' || x.accion === 'fin')
  C.guardarReferencia = () => {
    if (!cancion) { aviso('no hay canción cargada'); return C }
    const cambios = cambiosDe(pasada).map(x => ({ nota: x.nota, t: x.t, numero: x.numero, accion: x.accion }))
    if (!cambios.length) { aviso('todavía no llegó ninguna nota de estado en esta pasada'); return C }
    try { localStorage.setItem(claveRef(cancion), JSON.stringify({ fecha: new Date().toLocaleString(), compas: compasMs(), cambios })) } catch (_) {}
    aviso(`referencia guardada · ${cancion} · ${cambios.length} notas`)
    pintar()
    return C
  }
  C.borrarReferencia = () => {
    if (!cancion) return C
    try { localStorage.removeItem(claveRef(cancion)) } catch (_) {}
    aviso(`referencia borrada · ${cancion}`)
    pintar()
    return C
  }
  // compara el cambio número k de esta pasada con el de la referencia
  const comparar = (x, k) => {
    const ref = leerRef()
    if (!ref || x.t == null) return null
    const r = ref.cambios[k]
    if (!r) return { ok: false, texto: 'no está en la referencia (sobra)' }
    if (r.nota !== x.nota) return { ok: false, texto: `en la referencia era ${r.nota}` }
    if (r.t == null) return null
    const dt = x.t - r.t
    const cm = compasMs() || ref.compas
    if (cm) {
      const c = dt / cm
      return Math.abs(c) <= cfg.tolerancia
        ? { ok: true, texto: '✓ mismo compás' }
        : { ok: false, texto: `corrido ${c > 0 ? '+' : ''}${c.toFixed(1)} compases` }
    }
    return Math.abs(dt) <= cfg.toleranciaSinReloj
      ? { ok: true, texto: '✓ mismo lugar' }
      : { ok: false, texto: `corrido ${dt > 0 ? '+' : ''}${(dt / 1000).toFixed(1)} s` }
  }

  // ---- qué pasó con cada nota (lo avisa GP_estados) ----
  const TEXTO = {
    'empieza': 'EMPIEZA', 'siguiente': 'SIGUIENTE', 'fin': 'FIN',
    'antes del inicio': 'IGNORADA', 'filtrada': 'IGNORADA', 'doble': 'DOBLE', 'otra fuente': 'AKAI',
    'sin más estados': 'SOBRA', 'parte': 'PARTE',
    'empieza (suspendido)': 'EMPIEZA (pausa)', 'siguiente (suspendido)': 'SIGUIENTE (pausa)', 'fin (suspendido)': 'FIN (pausa)',
  }
  const COLOR = {
    'empieza': '#3ddc84', 'siguiente': '#4fc3ff', 'fin': '#ff5a5a', 'parte': '#4fc3ff',
    'antes del inicio': '#888', 'filtrada': '#888',
  }
  const ALARMA = '#ffa726'

  const alNota = (info) => {
    revisarCancion()
    const t = tiempoCancion()
    const x = { ...info, t, hora: reloj(t), alarma: null, extra: '' }

    if (info.accion === 'antes del inicio') {
      x.extra = info.nota === 60 && t != null && t < cfg.dawInicioMs ? '60 del DAW · normal' : `esperando el ${notaInicio()}`
    }
    if (info.accion === 'filtrada') x.alarma = `nota ${info.nota} por el canal 16: ¿tocada a mano?`
    if (info.accion === 'doble') x.alarma = 'doble disparo (dos notas casi juntas): contó una'
    if (info.accion === 'otra fuente') x.alarma = `llegó desde ${corto(info.aparato)}, no del DAW`
    if (info.accion === 'sin más estados') x.alarma = 'sobra: ya no hay más estados en el sketch'
    if (info.accion === 'empieza') {
      if (ultimoInicio != null) x.alarma = `otro ${info.nota} en medio de la canción: volvió al estado 1`
      ultimoInicio = t
    }
    if (info.accion === 'fin') {
      if (t != null && t < cfg.finTempranoMs) x.alarma = `65 a los ${reloj(t)}: demasiado temprano`
      else if (info.numero < info.total) x.alarma = `65 antes de tiempo: faltan ${info.total - info.numero} estados`
    }

    // comparación con la referencia (sólo las notas que cambian algo)
    if (info.accion === 'empieza' || info.accion === 'siguiente' || info.accion === 'fin') {
      const k = cambiosDe(pasada).length
      x.ref = comparar(x, k)
    }

    pasada.push(x)
    if (info.accion === 'fin') hacerResumen(info)
    destello(x)
    pintar()
  }
  const notaInicio = () => (GP.estados && GP.estados.config && GP.estados.config.notaInicio) || 61

  const hacerResumen = (info) => {
    const llegaron = info.numero
    const tiene = info.total
    const alarmas = pasada.filter(x => x.alarma).length
    const corridos = pasada.filter(x => x.ref && !x.ref.ok).length
    let linea
    if (llegaron === tiene) linea = `✓ llegaron los ${tiene} estados`
    else if (llegaron < tiene) linea = `✗ faltan ${tiene - llegaron}: llegaron ${llegaron} de ${tiene}`
    else linea = `✗ sobran ${llegaron - tiene}`
    const sobras = pasada.filter(x => x.accion === 'sin más estados').length
    if (sobras) linea = `✗ sobran ${sobras}: llegaron ${tiene + sobras} notas para ${tiene} estados`
    resumen = { linea, ok: llegaron === tiene && !sobras && !alarmas && !corridos, alarmas, corridos, hayRef: !!leerRef() }
  }

  const nuevaPasada = (porStart) => {
    pasada = []
    ultimoInicio = null
    resumen = null
    if (!porStart) t0 = null
  }

  // ---- reloj del DAW: Start y clock (con la banda o con el reproductor de ensayo) ----
  const bus = window._gpMidiBus
  const alMidi = (nombre, data, ts) => {
    if (cfg.akai.test(nombre)) return
    const st = data[0]
    if (st === 0xfa) {                       // Start: empieza una pasada nueva
      t0 = ahoraMs()
      relojes = []
      nuevaPasada(true)
      pintar()
    } else if (st === 0xf8) {                // clock: 24 por negra
      relojes.push(ahoraMs())
      if (relojes.length > 97) relojes.shift()
      if (t0 == null) t0 = ahoraMs()         // llegó a mitad de canción: cuenta desde acá
    }
  }

  // ============================================================
  // Pantalla (sólo en tu pantalla: es HTML encima del editor, la salida copia sólo el lienzo)
  // ============================================================
  const caja = document.createElement('div')
  caja.id = 'gp-chequeo'
  Object.assign(caja.style, {
    position: 'fixed', right: '12px', top: '130px', width: '360px', zIndex: 10001,
    background: 'rgba(10,10,10,0.92)', border: '1px solid #444', borderRadius: '8px',
    color: '#eee', font: '13px monospace', padding: '10px 12px', boxSizing: 'border-box',
  })
  caja.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <b>CHEQUEO · canal 16</b><span data-cerrar style="cursor:pointer;padding:0 4px" title="Ctrl+Alt+K">✕</span>
    </div>
    <div data-cancion style="color:#aaa;margin-bottom:6px"></div>
    <div style="display:flex;align-items:center;gap:14px">
      <div data-nota style="font:800 84px/1 monospace;min-width:120px;text-align:center;border-radius:8px;padding:4px 0">—</div>
      <div>
        <div data-accion style="font:800 22px monospace">esperando</div>
        <div data-aparato style="color:#aaa;margin-top:4px"></div>
      </div>
    </div>
    <div data-estado style="font:700 16px monospace;margin:8px 0 2px"></div>
    <div data-refsel style="color:#aaa"></div>
    <div data-alarma style="display:none;margin-top:6px;padding:6px;border-radius:6px;background:${ALARMA};color:#000;font-weight:700"></div>
    <div data-resumen style="display:none;margin-top:6px;padding:6px;border-radius:6px;font-weight:700"></div>
    <div data-lista style="margin-top:8px;max-height:300px;overflow:auto;border-top:1px solid #333;padding-top:6px"></div>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <button data-guardar>guardar como referencia</button>
      <button data-borrar>borrar referencia</button>
      <button data-limpiar>limpiar</button>
    </div>
    <div data-aviso style="color:#ffd23f;margin-top:6px;min-height:1em"></div>`
  for (const b of caja.querySelectorAll('button')) {
    Object.assign(b.style, { font: '12px monospace', background: '#222', color: '#eee', border: '1px solid #555', borderRadius: '4px', padding: '3px 6px', cursor: 'pointer' })
  }
  document.body.appendChild(caja)
  const q = s => caja.querySelector(`[data-${s}]`)
  q('cerrar').onclick = () => C.mostrar(false)
  q('guardar').onclick = () => C.guardarReferencia()
  q('borrar').onclick = () => C.borrarReferencia()
  q('limpiar').onclick = () => { nuevaPasada(true); pintar() }

  let avisoTimer = null
  const aviso = (t) => {
    q('aviso').textContent = t
    clearTimeout(avisoTimer)
    avisoTimer = setTimeout(() => { q('aviso').textContent = '' }, 4000)
  }

  let destelloTimer = null
  const destello = (x) => {
    const el = q('nota')
    const color = x.alarma ? ALARMA : (COLOR[x.accion] || '#ddd')
    el.textContent = x.nota
    el.style.color = '#000'
    el.style.background = color
    clearTimeout(destelloTimer)
    destelloTimer = setTimeout(() => { el.style.background = 'transparent'; el.style.color = color }, 350)
    q('accion').textContent = TEXTO[x.accion] || x.accion
    q('accion').style.color = color
    q('aparato').textContent = `${x.hora} · ${corto(x.aparato)}`
    const al = q('alarma')
    al.style.display = x.alarma ? '' : 'none'
    al.textContent = x.alarma ? `⚠ ${x.alarma}` : ''
  }

  // canción nueva (el master cargó otra): la lista empieza de cero
  const revisarCancion = () => {
    const c = (GP.estados && GP.estados.cancion) || null
    if (c !== cancion) { cancion = c; nuevaPasada(true) }
  }

  const pintar = () => {
    revisarCancion()
    const E = GP.estados
    q('cancion').textContent = `${cancion || (E && E.cancion) || 'sin canción'}${E && E.config && E.config.notaInicio != null ? ` · empieza con el ${E.config.notaInicio}` : ' · NO espera el 61 (como antes)'}`
    let est = ''
    if (!E || !E.escucharNotas) est = '⚠ necesita GP_estados v1.15'
    else if (E.esperandoInicio) est = `esperando el ${notaInicio()}…`
    else if (E.apagado && E.numero > 0) est = `fin · estado ${E.numero} de ${E.total}`
    else est = E.numero === 0 ? 'inicio' : `estado ${E.numero} de ${E.total} · ${E.nombre}`
    q('estado').textContent = est
    const ref = cancion ? leerRef() : null
    const cm = compasMs()
    q('refsel').textContent = `${ref ? `referencia: ${ref.fecha} (${ref.cambios.length} notas)` : 'sin referencia (guardá una pasada buena)'}${cm ? ` · compás ${(cm / 1000).toFixed(2)} s` : ''}`

    const rs = q('resumen')
    rs.style.display = resumen ? '' : 'none'
    if (resumen) {
      rs.style.background = resumen.ok ? '#3ddc84' : '#ff5a5a'
      rs.style.color = '#000'
      rs.textContent = `${resumen.linea}${resumen.alarmas ? ` · ${resumen.alarmas} alarmas` : ''}${resumen.hayRef ? (resumen.corridos ? ` · ${resumen.corridos} corridas` : ' · igual a la referencia') : ''}`
    }

    const filas = pasada.slice(-cfg.filas).reverse().map(x => {
      const color = x.alarma ? ALARMA : (COLOR[x.accion] || '#ddd')
      const destino = (x.accion === 'empieza' || x.accion === 'siguiente') ? ` → ${x.numero}/${x.total} ${x.nombre}` : ''
      const refT = x.ref ? ` <span style="color:${x.ref.ok ? '#3ddc84' : ALARMA}">${x.ref.texto}</span>` : ''
      const extra = x.alarma ? ` <span style="color:${ALARMA}">⚠ ${x.alarma}</span>` : (x.extra ? ` <span style="color:#888">${x.extra}</span>` : '')
      return `<div style="margin:2px 0"><span style="color:#888">${x.hora}</span> <b style="color:${color}">${x.nota}</b> ${TEXTO[x.accion] || x.accion}${destino}${refT}${extra}</div>`
    })
    q('lista').innerHTML = filas.join('') || '<div style="color:#666">todavía no llegó nada por el canal 16</div>'
  }

  // ---- mostrar / esconder ----
  C.mostrar = (v = caja.style.display === 'none') => {
    caja.style.display = v ? '' : 'none'
    try { localStorage.setItem(CLAVE_VISIBLE, v ? '1' : '0') } catch (_) {}
    return C
  }
  let visible = true
  try { visible = localStorage.getItem(CLAVE_VISIBLE) !== '0' } catch (_) {}
  caja.style.display = visible ? '' : 'none'

  const tecla = (e) => {
    if (!e.ctrlKey || !e.altKey || e.code !== 'KeyK') return
    e.preventDefault(); e.stopPropagation()
    C.mostrar()
  }
  window.addEventListener('keydown', tecla, true)

  // el ocultar de GP_midi (Shift solo) también lo esconde
  const ocu = window._gpOcultar
  if (ocu && ocu.oyentes) ocu.oyentes.chequeo = (v) => { if (!v) caja.style.display = 'none'; else C.mostrar(visible) }

  // ---- conectar ----
  if (bus && bus.escuchar) bus.escuchar('chequeo', alMidi)
  else console.warn('[GP chequeo] no encontré el bus MIDI (cargá GP_midi antes)')
  if (GP.estados && GP.estados.escucharNotas) GP.estados.escucharNotas('chequeo', alNota)
  else console.warn('[GP chequeo] necesita GP_estados v1.15 (escucharNotas)')

  // repintar cada medio segundo (estado actual, compás)
  const repintar = setInterval(() => { if (caja.style.display !== 'none') pintar() }, 500)

  C._quitar = () => {
    clearInterval(repintar)
    window.removeEventListener('keydown', tecla, true)
    if (bus && bus.escuchar) bus.escuchar('chequeo', null)
    if (GP.estados && GP.estados.escucharNotas) GP.estados.escucharNotas('chequeo', null)
    if (ocu && ocu.oyentes) delete ocu.oyentes.chequeo
    caja.remove()
  }
  C.limpiar = () => { nuevaPasada(true); pintar(); return C }
  C.pasada = () => pasada

  pintar()
  console.info(`[GP chequeo] ${VERSION} cargado · Ctrl+Alt+K muestra / esconde`)
})()
