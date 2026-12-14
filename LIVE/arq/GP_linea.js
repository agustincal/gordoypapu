// ============================================================
// GP_linea  ·  LIVE/arq/GP_linea.js
// Genérico · todas las canciones (Gordo y Papu) · SÓLO MASTER DE SHOW
// Rol: línea de tiempo de los estados en TU pantalla (nunca sale al proyector).
//      Un bloque por estado, del largo que midió el ensayo del 06/12/2026 (en negras, con su BPM).
//      Con el primer 60 del canal de estados arranca el cursor; cada nota de estado (60–64) lo
//      vuelve a poner al principio de su bloque (se corrige sola si la banda se adelanta o se atrasa).
//      El avance se cuenta con el clock MIDI del DAW (si el tempo cambia, se ajusta sola); sin clock,
//      con el reloj y el BPM del ensayo. 65 = fin. Un 60 después del fin la vuelve a arrancar.
// Depende de: el bus MIDI de GP_midi (window._gpMidiBus) · GP.estados (opcional: nombre del estado).
// Lo carga el master (GP_M-LIVE) y le avisa la canción: GP.linea.cancion('03_Vociferan') · null = nada.
// Se oculta con el Shift (98) junto con los botones del master.
// Creado: 2026-12-08 (v1.0) · v1.1: en ensayo (con GP_tools) se dibuja más arriba, para no tapar el reproductor
// ============================================================

;(function () {
  if (!window.GP) window.GP = {}
  const GP = window.GP
  const VERSION = 'v1.1'
  if (GP.linea && GP.linea._version === VERSION) return

  // ---- largos de los estados (negras), medidos con el clock en el ensayo del 06/12/2026 ----
  //   bloque n = desde la nota de estado n hasta la siguiente. Para remedir una canción: cambiá su lista.
  const MAPAS = {
    '01_Fluorescente':    { bpm: 112, negras: [40, 64, 64, 104, 88, 64, 96, 32] },             // 60 61 61 62 61 61 62 64 · 65
    '02_Buscando_Placer': { bpm: 109, negras: [96, 64, 64, 64, 64, 64, 64, 48, 32, 64, 64] },  // el 1.º junta el 65 que llegó por error
    '03_Vociferan':       { bpm: 102, negras: [8, 32, 32, 32, 32, 64, 32, 48, 32, 32, 32, 32, 16, 32] },
    '04_James':           { bpm: 135, negras: [64, 64, 64, 64, 64, 64, 64, 64, 60] },
    '05_Perdido':         { bpm: 70,  negras: [4, 32, 48, 64, 16, 32, 30] },
  }

  const cfg = {
    canal: 16,                 // canal de estados
    notasEstado: [60, 61, 62, 63, 64],
    notaFin: 65,
    antirrebote: 150,          // ms entre dos notas de estado
    clockVivo: 300,            // ms sin clock = se cuenta con el reloj
    alto: 30,                  // px de la barra
  }

  const L = { _version: VERSION, mapas: MAPAS, config: cfg }
  if (GP.linea && GP.linea._quitar) GP.linea._quitar()
  GP.linea = L

  // ---- estado ----
  let mapa = null, nombreCancion = null
  let idx = -1                 // bloque actual (-1 = esperando el primer 60)
  let fin = false
  let tAncla = 0, ticksAncla = 0, ultimoTick = -1e9, ultimaNota = -1e9
  const tempos = []            // intervalos entre ticks (para el BPM real)

  const inicioDe = i => mapa.negras.slice(0, i).reduce((a, b) => a + b, 0)
  const total = () => mapa.negras.reduce((a, b) => a + b, 0)
  const bpmReal = () => {
    if (tempos.length < 12) return mapa ? mapa.bpm : 0
    const prom = tempos.reduce((a, b) => a + b, 0) / tempos.length
    const b = 60000 / (prom * 24)
    return b > 40 && b < 250 ? b : mapa.bpm   // si el clock da algo raro, el del ensayo
  }
  // negras desde la última nota de estado
  const negrasDesdeAncla = () => {
    const ahora = performance.now()
    if (ahora - ultimoTick < cfg.clockVivo) return ticksAncla / 24
    return (ahora - tAncla) / 60000 * (mapa ? mapa.bpm : 120)
  }

  // ---- MIDI ----
  const esConsola = nombre => /apc|akai|smc|jp/i.test(nombre)
  const recibir = (nombre, data) => {
    if (!mapa || esConsola(nombre)) return
    const st = data[0]
    if (st === 0xf8) {
      const ahora = performance.now()
      if (ahora - ultimoTick < 200) { tempos.push(ahora - ultimoTick); if (tempos.length > 96) tempos.shift() }
      ultimoTick = ahora
      ticksAncla++
      return
    }
    if ((st & 0xf0) !== 0x90 || !(data[2] > 0) || (st & 0x0f) + 1 !== cfg.canal) return
    const nota = data[1]
    const ahora = performance.now()
    if (ahora - ultimaNota < cfg.antirrebote) return
    if (nota === cfg.notaFin) { ultimaNota = ahora; fin = true; pintar(); return }
    if (!cfg.notasEstado.includes(nota)) return
    ultimaNota = ahora
    idx = (idx < 0 || fin) ? 0 : idx + 1
    fin = false
    tAncla = ahora; ticksAncla = 0
    pintar()
  }

  // ---- pantalla (fuera del lienzo: no sale al proyector) ----
  let caja = document.getElementById('gp-linea')
  if (!caja) { caja = document.createElement('div'); caja.id = 'gp-linea'; document.body.appendChild(caja) }
  Object.assign(caja.style, {
    position: 'fixed', left: '2%', width: '96%', bottom: '14px', zIndex: 10000,
    font: '700 13px monospace', color: '#fff', pointerEvents: 'none', display: 'none',
  })
  caja.innerHTML = `
    <div data-l="texto" style="margin-bottom:4px;text-shadow:0 0 3px #000,0 0 3px #000"></div>
    <div data-l="barra" style="position:relative;height:${cfg.alto}px;background:rgba(0,0,0,.75);border:1px solid #555;border-radius:4px;overflow:hidden">
      <div data-l="bloques" style="position:absolute;inset:0"></div>
      <div data-l="cursor" style="position:absolute;top:0;bottom:0;width:3px;background:#ff2a2a;box-shadow:0 0 6px #ff2a2a"></div>
    </div>`
  const el = k => caja.querySelector(`[data-l="${k}"]`)

  const armarBloques = () => {
    const b = el('bloques')
    b.innerHTML = ''
    if (!mapa) return
    const tot = total()
    mapa.negras.forEach((n, i) => {
      const d = document.createElement('div')
      Object.assign(d.style, {
        position: 'absolute', top: '0', bottom: '0', left: `${inicioDe(i) / tot * 100}%`, width: `${n / tot * 100}%`,
        borderRight: '1px solid #000', boxSizing: 'border-box', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '12px', overflow: 'hidden',
      })
      d.textContent = String(i + 1)
      d.dataset.i = i
      b.appendChild(d)
    })
  }

  const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

  const pintar = () => {
    if (!mapa) { caja.style.display = 'none'; return }
    caja.style.display = ''
    caja.style.bottom = GP.tools ? '84px' : '14px'   // en ensayo, arriba del reproductor de GP_tools (no lo tapa)
    const tot = total()
    const bpm = bpmReal()
    let pos = 0, texto = ''
    const nombre = (GP.estados && GP.estados.nombre) ? ` · ${GP.estados.nombre}` : ''
    if (fin) {
      pos = tot
      texto = `${nombreCancion} · ■ FIN`
    } else if (idx < 0) {
      texto = `${nombreCancion} · esperando el primer 60 · ${mapa.negras.length} estados · ${mmss(tot * 60 / mapa.bpm)}`
    } else {
      const largo = idx < mapa.negras.length ? mapa.negras[idx] : 0
      const dentro = negrasDesdeAncla()
      if (idx < mapa.negras.length) {
        pos = inicioDe(idx) + Math.min(dentro, largo)
        const falta = (largo - dentro) * 60 / bpm
        const prox = idx + 2 <= mapa.negras.length ? `próximo: ${idx + 2}` : 'después: fin'
        texto = `${nombreCancion} · estado ${idx + 1}/${mapa.negras.length}${nombre} · ${falta >= 0 ? `${prox} en ${mmss(falta)}` : `pasado ${mmss(-falta)}`} · ${Math.round(bpm)} BPM`
      } else {
        pos = tot
        texto = `${nombreCancion} · estado ${idx + 1} (más de los ${mapa.negras.length} del ensayo)${nombre} · ${Math.round(bpm)} BPM`
      }
    }
    el('texto').textContent = texto
    el('cursor').style.left = `calc(${pos / tot * 100}% - 1px)`
    el('cursor').style.display = idx < 0 && !fin ? 'none' : ''
    el('bloques').querySelectorAll('div').forEach(d => {
      const i = Number(d.dataset.i)
      d.style.background = fin || i < idx ? 'rgba(255,255,255,.10)' : i === idx ? 'rgba(124,252,0,.45)' : (i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.30)')
      d.style.color = i === idx && !fin ? '#000' : '#fff'
    })
  }

  // ---- API ----
  L.cancion = (nombre) => {
    nombreCancion = nombre || null
    mapa = nombre && MAPAS[nombre] ? MAPAS[nombre] : null
    idx = -1; fin = false; ticksAncla = 0; tempos.length = 0
    armarBloques()
    pintar()
    if (nombre && !mapa) console.info(`[GP linea] ${nombre}: sin mapa de estados (no se muestra)`)
    return L
  }
  L.estado = () => ({ cancion: nombreCancion, bloque: idx + 1, fin, negras: mapa ? negrasDesdeAncla() : 0, bpm: mapa ? bpmReal() : 0 })

  // ---- conexión ----
  const bus = window._gpMidiBus
  if (bus && bus.escuchar) bus.escuchar('linea', recibir)
  else console.warn('[GP linea] no encontré el bus MIDI de GP_midi: cargá GP_midi antes')
  const timer = setInterval(() => { if (mapa && idx >= 0 && !fin) pintar() }, 100)
  const ocu = window._gpOcultar || (window._gpOcultar = { visible: true, bins: false, oyentes: {} })
  ocu.oyentes.linea = (vis) => { caja.style.visibility = vis ? '' : 'hidden' }
  L._quitar = () => {
    clearInterval(timer)
    if (bus && bus.escuchar) bus.escuchar('linea', null)
    caja.style.display = 'none'
  }

  console.info(`[GP linea] ${VERSION} cargado`)
})()
