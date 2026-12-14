// ============================================================
// GP_M-LIVE_v28.js  ·  LIVE/
// MASTER del show (Gordo y Papu) · Fase 3
// Rol: un solo sketch que queda cargado toda la noche y va llamando a cada
//      canción de LIVE/sketches/ sin tocarla. Entre canción y canción limpia
//      todo lo que la anterior dejó puesto (pantalla, update, MIDI, mic, videos).
// 14/12/2026 (v28: VERSIÓN FINAL — Fluorescente v15 y Perdido v09 (las del show) pasaron a LIVE/sketches:
//         PRUEBAS queda vacía y todo se carga de LIVE. Ningún otro cambio respecto de la v27)
// 10/12/2026 (v27: en ENSAYO (GP_Hydra_LIVE.bat) el fundido del FMASTER sólo oscurece la ventana de salida:
//         en tu pantalla Hydra se sigue viendo (con un cartel "FUNDIDO xx %"). En el SHOW sigue como antes.
//         Se cambia con FUNDIDO_SOLO_SALIDA, abajo)
// 10/12/2026 (v26: NOCHE DEL SHOW — las PRUEBAS también se cargan en el show (antes sólo en ensayo):
//         Fluorescente v15 (interludio) y Perdido v09 (propuesta F, la del show). SHOW.bat abre esta versión)
// 10/12/2026 (v25: MONTAJE NUEVO — los interludios van DENTRO de la canción anterior, como un estado extra al final.
//         · Elektro 1 sale del orden del show (su sketch queda en produccion/06_Elektro1)
//         · SIN_CIERRE (abajo): en esas canciones el 65 no apaga, avanza al estado siguiente (el del interludio);
//           el fundido a negro va a mano (FMASTER). Por ahora: Fluorescente (PRUEBA v15). Perdido todavía no
//         · el orden vuelve a ser el de antes: Ctrl+Alt+1 Buscando · 2 Fluorescente · 3 James · 4 Perdido · 5 Vociferan)
// 10/12/2026 (v24: PRUEBA de Elektro 1 v03 (arranca en negro, el primer 87 la prende))
// 10/12/2026 (v23: contraste / saturación SUAVES — el valor se desliza hasta donde está el control (antes
//         saltaba) · entiende las perillas de GIRO INFINITO (como las de la SMC: mandan "derecha / izquierda",
//         no una posición): cada click suma o resta un poco. Las perillas del padKONTROL son normales: igual que antes)
// 10/12/2026 (v22: CONTRASTE Y SATURACIÓN GENERALES — dos controles del Korg (padKONTROL), por encima de
//         todo: valen para todas las canciones y no se borran al cambiar de canción. Se ven igual en tu
//         pantalla y en la ventana de salida. Como todavía no sabemos qué número (CC) manda cada control,
//         se APRENDEN: Ctrl+Alt+L → mové el de CONTRASTE → mové el de SATURACIÓN. Queda guardado en esta
//         compu (no hay que repetirlo). Al medio = normal. Arrancan en normal hasta que los movés.
//         En la consola: GP.master.ajuste.normal() vuelve a normal · .olvidar() borra lo aprendido)
// 10/12/2026 (v21: ELEKTRO 1 — interludio nuevo entre Fluorescente y James (06_Elektro1, refrito de
//         Fluorescente). Por ahora sólo en ensayo, como PRUEBA de produccion (v02: con eco y ruido). Sus estados van A MANO
//         (87 / 88): el canal 16 no cambia nada en esa canción (lista A_MANO, abajo).
//         Ojo: el orden cambia los atajos — Ctrl+Alt+3 = Elektro 1 · 4 James · 5 Perdido · 6 Vociferan)
// 09/12/2026 (v20: EMPEZAR CON EL 61 — el DAW manda un 60 solo al arrancar y corría los estados un lugar.
//         Las canciones de EMPIEZA_CON_61 esperan el 61 (GP_estados v1.15): antes no cuenta nada.
//         + CHEQUEO del canal 16 (LIVE/arq/GP_chequeo.js, sólo ensayo): Ctrl+Alt+K. Perdido de prueba: v08)
// 09/12/2026 (v19: PRUEBA de Perdido v07 (propuestas C, D y E con animaciones))
// 09/12/2026 (v18: PRUEBA de Perdido v06 (produccion): 5 propuestas de estados, Ctrl+Alt+P cambia)
// 09/12/2026 (v17: Buscando Placer vertical validada y pasada a LIVE — PRUEBAS vacía otra vez)
// 09/12/2026 (v16: PRUEBA de Buscando Placer v16 (imágenes con su forma real, sin aplastar))
// 09/12/2026 (v15: PRUEBA de Buscando Placer v15 (imágenes del tamaño correcto en vertical))
// 09/12/2026 (v14: PRUEBA de Buscando Placer v14 (produccion), con los recuadros corregidos para vertical)
// 09/12/2026 (v13: PANTALLA VERTICAL para Buscando Placer — la pantalla está girada físicamente (sentido
//         horario, el borde de arriba queda a la derecha) y Windows la ve horizontal. Al cargar esa canción
//         Hydra dibuja en vertical (1080×1920) y la imagen se gira 90° antihorario para salir a 1920×1080.
//         En tu pantalla se ve igual que en la salida (girada). Al salir de la canción vuelve a horizontal.
//         Qué canciones van en vertical y para qué lado se gira: VERTICAL y GIRO, abajo)
// 09/12/2026 (v12: la pantalla de Agus va a 120 Hz y la v11 copiaba los 120 cuadros (el doble de lo
//         pensado). Ahora copia por tiempo: exactamente SALIDA_FPS por segundo, en cualquier pantalla)
// 09/12/2026 (v11: la salida se veía entrecortada: copiaba a 30 cuadros con un reloj propio, sin
//         sincronizar con Hydra (algunos cuadros se repetían y otros se salteaban). Ahora copia en cada
//         cuadro que dibuja la pantalla, a 60. SALIDA_FPS = 30 copia uno sí y uno no, parejo.
//         Ojo: si la ventana del editor queda minimizada, Chrome frena la copia; dejala visible)
// 09/12/2026 (v10: la ventana de salida se veía distinta al editor: donde el editor muestra fondo
//         oscuro, la salida mostraba blanco (como un flash aditivo, muy visible en Fluorescente).
//         Causa: las zonas transparentes del lienzo de Hydra. Al copiarlas a video, Chrome las aclara.
//         Ahora la salida copia el lienzo sobre NEGRO OPACO (igual que lo ves en el editor) antes de
//         mandarlo al proyector)
// 07/12/2026 (v09: PRUEBAS — en ensayo, una canción se puede cargar desde una versión de producción
//         sin pasarla a LIVE (lista PRUEBAS, abajo). En el show (GP_Hydra_SHOW.bat) siempre carga LIVE.
//         El aviso de carga dice "PRUEBA" cuando viene de producción)
// 07/12/2026 (v08: notas del ensayo del 06/12 —
//         · ORDEN DEL SHOW: Buscando Placer (dopamina) · Fluorescente (estación) · James (amigo mío) ·
//           Perdido · Vociferan (astronautas). Ctrl+Alt+1..5 siguen ese orden
//         · botón "SIGUIENTE ▶▶" en tu pantalla (arriba al medio, nunca sale al proyector): pasa a la
//           próxima canción del orden; después de la última, negro
//         · el fundido del FMASTER ahora también se ve en la ventana de salida (antes sólo en el editor)
//         · MODO SHOW: abierto con GP_Hydra_SHOW.bat (?show en la dirección) no carga GP_tools ni el
//           medidor de rendimiento. Con GP_Hydra_LIVE.bat (ensayo) carga todo como antes)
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
//     botón SIGUIENTE   (arriba al medio) la próxima canción del orden del show
//     Ctrl+Alt+1 … 5   ir a esa canción (en el orden del show)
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

// v08: SHOW = abierto con GP_Hydra_SHOW.bat (pone window.GP_MODO_SHOW = true y ?show en la dirección).
//      Con GP_Hydra_LIVE.bat = ensayo. Para probar a mano: window.GP_MODO_SHOW = true antes de evaluar el master
const MODO_SHOW = window.GP_MODO_SHOW === true || /[?&]show\b/.test(location.search)

// true = ensayo (grabador, panel, reproductor con los ensayos de cada canción)
// false = show (no se carga GP_tools)
const CON_TOOLS = !MODO_SHOW

// 08/12: línea de tiempo de los estados en tu pantalla (GP_linea), sólo en el show. true = también en ensayo
const LINEA = MODO_SHOW

// v27: true = el FMASTER oscurece sólo la ventana de salida (el proyector); en tu pantalla Hydra se sigue viendo
//      para acomodar. false = se oscurecen las dos (como antes). Ahora: sólo en ensayo
const FUNDIDO_SOLO_SALIDA = !MODO_SHOW

// true = el medidor de rendimiento arranca solo (Ctrl+Alt+M lo apaga y baja rendimiento_<fecha>.json y .csv)
const MEDIR_RENDIMIENTO = !MODO_SHOW

// v08: el orden del show (el botón SIGUIENTE y Ctrl+Alt+1..5 siguen este orden)
//   [archivo de LIVE/sketches, nombre en el botón]
const SHOW = [
  ['02_Buscando_Placer', 'Buscando Placer · dopamina'],
  ['01_Fluorescente',    'Fluorescente · estación'],
  ['04_James',           'James · amigo mío'],
  ['05_Perdido',         'Perdido'],
  ['03_Vociferan',       'Vociferan · astronautas'],
]
const CANCIONES = SHOW.map(c => c[0])

// v20: canciones que empiezan recién con el 61 por el canal 16 (61 = estado 1 · 60 = siguiente · 65 = fin).
//   El 60 que manda el DAW al arrancar se ignora. Si la sesión de una canción todavía no tiene el 61,
//   ponela en false (si no, no arranca: igual se puede avanzar a mano con 87/88 o ⏮ ⏭ de la SMC).
//   Fluorescente usa partes (61 = verso): por ahora queda como antes.
// v21: canciones con los estados SÓLO A MANO (87 / 88 o ⏮ ⏭ de la SMC): el canal 16 no cambia nada
const A_MANO = {
  // '06_Elektro1': true,   // v25: Elektro 1 salió del orden
}

// v25: canciones SIN CIERRE — el 65 no apaga la pantalla: avanza al estado siguiente (el interludio).
//   El fundido a negro del final se hace a mano (FMASTER).
const SIN_CIERRE = {
  '01_Fluorescente': true,
}

const EMPIEZA_CON_61 = {
  '02_Buscando_Placer': true,
  '03_Vociferan':       true,
  '04_James':           true,
  '05_Perdido':         true,
}

// v09: PRUEBAS (v26: en ensayo Y en el show) — canción → sketch de producción a cargar en vez del de LIVE.
//   Para volver a LIVE: borrá (o comentá) la línea.
const PRUEBAS = {
  // 08/12/2026: vacía — Buscando v13, Fluorescente v14, James v10 y Vociferan v11 pasaron a LIVE
  // 09/12/2026: vacía — Buscando Placer v16 (vertical) pasó a LIVE
  // 14/12/2026: vacía — Fluorescente v15 y Perdido v09 (las del show) pasaron a LIVE
}
//   En vivo, sin reabrir: GP.master.pruebas['02_Buscando_Placer'] = 'produccion/…/…_v11.js' y Ctrl+Alt+9
const NOMBRES = SHOW.map(c => c[1])
const CANCION_INICIAL = 1   // 1 = la primera del orden · 0 = arrancar en negro

// resolución a la que dibuja Hydra (la ventana de salida la escala al proyector). null = la de la ventana
const RESOLUCION = [1920, 1080]

// v13: canciones que se dibujan en VERTICAL (para una pantalla girada físicamente)
const VERTICAL = {
  '02_Buscando_Placer': true,
}
// v13: hacia dónde se gira la imagen vertical para que se vea derecha en la pantalla girada.
//   -90 = la pantalla está girada en sentido horario (el borde de arriba queda a la derecha)
//    90 = girada en sentido antihorario (el borde de arriba queda a la izquierda)
const GIRO = -90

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

console.info(`[GP master] fuente: ${GP_LOCAL ? 'LOCAL (disco, sin internet)' : `GitHub · ${GP_REF}`} · ${MODO_SHOW ? 'SHOW (sin herramientas de ensayo)' : 'ENSAYO'}`)

// lo común, una sola vez
await cargarGP('LIVE/arq/GP_midi.js')
await cargarGP('LIVE/arq/GP_estados.js')
if (CON_TOOLS) await cargarGP('LIVE/arq/GP_tools.js')
if (MEDIR_RENDIMIENTO) await cargarGP('LIVE/arq/GP_rendimiento.js')
if (!MODO_SHOW) await cargarGP('LIVE/arq/GP_chequeo.js')   // v20: chequeo del canal 16 (Ctrl+Alt+K)
await GP.midi.start()
if (LINEA) await cargarGP('LIVE/arq/GP_linea.js')   // 08/12: línea de tiempo de los estados (sólo show)
if (RESOLUCION) setResolution(RESOLUCION[0], RESOLUCION[1])


// ============================================================
// MASTER
// ============================================================
;(() => {
  const VERSION = 'v28'
  const SALIDA_FPS = 60   // v11: cuadros por segundo de la ventana de salida (30 = más liviano, uno sí y uno no)
  const viejo = GP.master
  const M = GP.master = {
    _version: VERSION,
    pruebas: PRUEBAS,             // v09: se puede cambiar desde la consola
    actual: viejo ? viejo.actual : 0,          // 0 = negro · 1..5 = canción
    informeDatos: viejo ? viejo.informeDatos : {},
    cargando: false,
    _arrancado: viejo ? viejo._arrancado : false,
    _alSalir: viejo && viejo._alSalir ? viejo._alSalir : [],   // lo que anotó la canción actual
    _salida: viejo ? viejo._salida : null,                     // ventana de salida (proyector)
    _stream: viejo ? viejo._stream : null, _streamDe: viejo ? viejo._streamDe : null,
    _copia: viejo ? viejo._copia : null,                       // v10: copia opaca del lienzo (salida)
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
    // v08: capa negra del FMASTER también en la salida (la del editor es una capa encima del lienzo,
    //      y la ventana de salida copia sólo el lienzo: por eso no se veía el fundido)
    if (!d.getElementById('gp-salida-fundido')) {
      const f = d.createElement('div')
      f.id = 'gp-salida-fundido'
      f.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none'
      d.body.appendChild(f)
    }
    // v10: el video sale de una copia OPACA del lienzo (lienzo de Hydra pintado sobre negro), no del
    //      lienzo directo: así las zonas transparentes se ven negras, como en el editor
    if (!M._copia) {
      const k = document.createElement('canvas')
      M._copia = { lienzo: k, ctx: k.getContext('2d', { alpha: false }) }
    }
    if (!M._stream || M._streamDe !== M._copia.lienzo) {
      M._stream = M._copia.lienzo.captureStream(0)          // 0 = un cuadro cada vez que copiamos
      M._streamDe = M._copia.lienzo
    }
    if (v.srcObject !== M._stream) v.srcObject = M._stream
    v.play().catch(() => {})
    v.style.opacity = c.style.opacity || '1'
    M._salida = w
    console.info('[GP master] ventana de salida conectada · arrastrala al proyector y doble clic = pantalla completa')
    return M
  }

  // v08: copia la opacidad de la capa del FMASTER (GP_midi, #gpFundido) a la ventana de salida
  clearInterval(window._gpSalidaFundido)
  window._gpSalidaFundido = setInterval(() => {
    const w = M._salida
    if (!w || w.closed) return
    let f = null
    try { f = w.document.getElementById('gp-salida-fundido') } catch (_) { return }
    if (!f) return
    const capa = document.getElementById('gpFundido')
    const o = capa ? (capa.style.opacity || '0') : '0'
    if (f.style.opacity !== o) f.style.opacity = o
  }, 1000 / SALIDA_FPS)

  // v27: FUNDIDO SÓLO EN LA SALIDA — esconde la capa negra del FMASTER en tu pantalla (su opacidad igual
  //      se sigue copiando a la salida) y muestra un cartel con cuánto está fundido el proyector
  ;(() => {
    const viejo = document.getElementById('gp-fundido-solo-salida'); if (viejo) viejo.remove()
    const cartelViejo = document.getElementById('gp-fundido-cartel'); if (cartelViejo) cartelViejo.remove()
    clearInterval(window._gpFundidoCartel)
    if (!FUNDIDO_SOLO_SALIDA) return
    const st = document.createElement('style')
    st.id = 'gp-fundido-solo-salida'
    st.textContent = '#gpFundido{visibility:hidden !important}'
    document.head.appendChild(st)
    const cartelF = document.createElement('div')
    cartelF.id = 'gp-fundido-cartel'
    Object.assign(cartelF.style, {
      position: 'fixed', top: '12px', right: '12px', zIndex: 10001, padding: '6px 10px', borderRadius: '6px',
      font: '700 14px monospace', color: '#fff', background: '#c00', pointerEvents: 'none', display: 'none',
    })
    document.body.appendChild(cartelF)
    window._gpFundidoCartel = setInterval(() => {
      const capa = document.getElementById('gpFundido')
      const o = capa ? parseFloat(capa.style.opacity || '0') || 0 : 0
      if (o > 0.01) { cartelF.style.display = 'block'; cartelF.textContent = `FUNDIDO ${Math.round(o * 100)} % (sólo en el proyector)` }
      else cartelF.style.display = 'none'
    }, 100)
  })()

  // v10: copia el lienzo de Hydra sobre negro opaco y lo manda a la ventana de salida.
  //      Sólo trabaja mientras la ventana de salida está abierta
  //      v11: sincronizada con los cuadros de la pantalla (requestAnimationFrame), no con un reloj aparte
  clearInterval(window._gpSalidaCopia)
  cancelAnimationFrame(window._gpSalidaCopiaRAF)
  //      v12: por tiempo, no por cantidad de cuadros (sirve con pantallas de 60, 120 o 144 Hz)
  const cada = 1000 / SALIDA_FPS
  let ultimaCopia = 0
  const copiar = (ahora) => {
    window._gpSalidaCopiaRAF = requestAnimationFrame(copiar)
    if (ahora - ultimaCopia < cada - 2) return     // 2 ms de margen para no saltear de más
    ultimaCopia = ahora
    const w = M._salida
    if (!w || w.closed || !M._copia || !M._stream) return
    const c = lienzo(); if (!c || !c.width) return
    const k = M._copia.lienzo, ctx = M._copia.ctx
    const giro = M._giro || 0                                      // v13: canción vertical → se gira
    const kw = giro ? c.height : c.width, kh = giro ? c.width : c.height
    if (k.width !== kw || k.height !== kh) { k.width = kw; k.height = kh }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, k.width, k.height)
    if (giro) {
      ctx.translate(kw / 2, kh / 2)
      ctx.rotate(giro * Math.PI / 180)
      ctx.filter = M._filtro || 'none'                            // v22: contraste / saturación
      ctx.drawImage(c, -c.width / 2, -c.height / 2)
      ctx.filter = 'none'
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    } else {
      ctx.filter = M._filtro || 'none'                            // v22: contraste / saturación
      ctx.drawImage(c, 0, 0)
      ctx.filter = 'none'
    }
    const t = M._stream.getVideoTracks()[0]
    if (t && t.requestFrame) t.requestFrame()
  }
  window._gpSalidaCopiaRAF = requestAnimationFrame(copiar)

  // ============================================================
  // v22: CONTRASTE Y SATURACIÓN GENERALES (dos controles del Korg, por encima de todo)
  //   · Se aplican al final: en tu pantalla (filtro del lienzo) y en la ventana de salida (en la copia).
  //     No pasan por Hydra: al cambiar de canción no se borran.
  //   · Qué control es cada uno se APRENDE: Ctrl+Alt+L → mové CONTRASTE → mové SATURACIÓN.
  //     Se guarda en esta compu (localStorage). Si querés fijarlo a mano: AJUSTE_FIJO, abajo.
  //   · Control al medio (64) = normal. Abajo = menos · arriba = más (rangos en AJUSTE_RANGO).
  //   · Al abrir arrancan en normal; toman el control cuando los movés.
  // ============================================================
  const AJUSTE_RANGO = {
    contraste:  [0.5, 1, 1.6],   // [abajo, al medio, arriba]
    saturacion: [0,   1, 2],     // 0 = blanco y negro
  }
  // si ya sabés qué manda el Korg: { aparato: 'padKONTROL', canal: 1, cc: 20 } (canal 1–16). null = aprender
  const AJUSTE_FIJO = { contraste: null, saturacion: null }
  const AJUSTE_CLAVE = 'GP_master_ajuste_v22'
  const AJUSTE_SUAVE = 0.15      // v23: segundos que tarda en llegar a donde está el control (0 = salta)
  const AJUSTE_PASO_GIRO = 3     // v23: perillas de giro infinito: cuánto mueve cada click (de 0 a 127)

  const A = M.ajuste = {
    valores: { contraste: 1, saturacion: 1 },
    objetivo: { contraste: 1, saturacion: 1 },     // v23: hacia dónde se desliza
    posicion: { contraste: 64, saturacion: 64 },   // v23: posición virtual (perillas de giro infinito)
    mapa: { ...AJUSTE_FIJO },
    aprendiendo: null,           // 'contraste' | 'saturacion' | null
  }
  try {
    const guardado = JSON.parse(localStorage.getItem(AJUSTE_CLAVE) || '{}')
    for (const k of ['contraste', 'saturacion']) if (!A.mapa[k] && guardado[k]) A.mapa[k] = guardado[k]
  } catch (_) {}
  const guardarAjuste = () => { try { localStorage.setItem(AJUSTE_CLAVE, JSON.stringify(A.mapa)) } catch (_) {} }

  const escala = ([lo, med, hi], v) => v <= 64 ? lo + (med - lo) * (v / 64) : med + (hi - med) * ((v - 64) / 63)
  const NOMBRE_AJUSTE = { contraste: 'CONTRASTE', saturacion: 'SATURACIÓN' }

  // cartelito en tu pantalla (fuera del lienzo: no sale al proyector)
  let ajusteEl = document.getElementById('gp-master-ajuste')
  if (!ajusteEl) {
    ajusteEl = document.createElement('div')
    ajusteEl.id = 'gp-master-ajuste'
    document.body.appendChild(ajusteEl)
  }
  Object.assign(ajusteEl.style, {
    position: 'fixed', bottom: '8px', left: '8px', zIndex: 10000, padding: '4px 8px', borderRadius: '4px',
    font: '700 12px monospace', color: '#7CFC00', background: 'rgba(0,0,0,.7)', pointerEvents: 'none',
  })
  const pintarAjuste = () => {
    const { contraste: c, saturacion: s } = A.valores
    const normal = Math.abs(c - 1) < 0.01 && Math.abs(s - 1) < 0.01
    if (A.aprendiendo) ajusteEl.textContent = `APRENDIENDO · mové el control de ${NOMBRE_AJUSTE[A.aprendiendo]} (Ctrl+Alt+L cancela)`
    else ajusteEl.textContent = `contraste ${c.toFixed(2)} · saturación ${s.toFixed(2)}${normal ? ' (normal)' : ''}` +
      (!A.mapa.contraste || !A.mapa.saturacion ? ' · sin aprender: Ctrl+Alt+L' : '')
    ajusteEl.style.color = A.aprendiendo ? '#ffcc00' : normal ? '#7CFC00' : '#00e5ff'
  }
  const aplicarAjuste = () => {
    const { contraste: c, saturacion: s } = A.valores
    const normal = Math.abs(c - 1) < 0.01 && Math.abs(s - 1) < 0.01
    M._filtro = normal ? 'none' : `contrast(${c.toFixed(3)}) saturate(${s.toFixed(3)})`
    const lz = lienzo()
    if (lz) lz.style.filter = normal ? '' : M._filtro
    pintarAjuste()
  }
  A.normal = () => {
    for (const k of ['contraste', 'saturacion']) { A.valores[k] = A.objetivo[k] = 1; A.posicion[k] = 64 }
    aplicarAjuste(); return A
  }
  // v23: deslizamiento suave hacia el objetivo
  clearInterval(window._gpAjusteSuave)
  let ajusteAntes = performance.now()
  window._gpAjusteSuave = setInterval(() => {
    const ahora = performance.now(), dt = (ahora - ajusteAntes) / 1000
    ajusteAntes = ahora
    let cambio = false
    for (const k of ['contraste', 'saturacion']) {
      const d = A.objetivo[k] - A.valores[k]
      if (Math.abs(d) < 0.002) { if (d) { A.valores[k] = A.objetivo[k]; cambio = true } continue }
      A.valores[k] += AJUSTE_SUAVE > 0 ? d * Math.min(1, dt / AJUSTE_SUAVE * 3) : d
      cambio = true
    }
    if (cambio) aplicarAjuste()
  }, 1000 / 60)
  // v23: ¿perilla de giro infinito? La SMC por nombre; las demás, si mandan el mismo valor 3 veces seguidas
  //      (una perilla normal nunca repite: cambia de a uno)
  const esGiro = (m, val) => {
    if (/smc/i.test(m.aparato)) return true
    if (m.giro) return true
    m._rep = val === m._ult ? (m._rep || 0) + 1 : 0
    m._ult = val
    if (m._rep >= 2 && (val < 16 || val > 112 || (val > 56 && val < 72))) m.giro = true
    return !!m.giro
  }
  A.olvidar = () => { A.mapa = { contraste: null, saturacion: null }; guardarAjuste(); A.normal(); return A }
  A.aprender = () => {
    A.aprendiendo = A.aprendiendo ? null : 'contraste'
    if (A.aprendiendo) { A._yaUsado = null; avisar('Ctrl+Alt+L · mové el control de CONTRASTE', 'carga', true) }
    else avisar('aprender: cancelado')
    pintarAjuste()
    return A
  }

  const AKAI_AJUSTE = /apc|akai/i   // el Akai (y la SMC / JP-Mini traducidas) no cuentan
  window._gpMidiBus.escuchar('masterAjuste', (nombre, data) => {
    const [st, cc, val] = data
    if ((st & 0xf0) !== 0xb0 || cc >= 120) return            // sólo CC (no los de "todas las notas apagadas")
    if (AKAI_AJUSTE.test(nombre)) return
    const canal = (st & 0x0f) + 1
    if (A.aprendiendo) {
      const yo = { aparato: nombre, canal, cc }
      if (A._yaUsado && A._yaUsado.aparato === nombre && A._yaUsado.canal === canal && A._yaUsado.cc === cc) return
      A.mapa[A.aprendiendo] = yo
      if (A.aprendiendo === 'contraste') {
        A._yaUsado = yo
        A.aprendiendo = 'saturacion'
        avisar(`contraste = ${nombre} · canal ${canal} · CC ${cc} → ahora mové SATURACIÓN`, 'carga', true)
      } else {
        A.aprendiendo = null
        guardarAjuste()
        avisar(`✓ aprendido · saturación = ${nombre} · canal ${canal} · CC ${cc}`)
        console.info('[GP master] contraste / saturación aprendidos:', JSON.stringify(A.mapa))
      }
      pintarAjuste()
      return
    }
    for (const k of ['contraste', 'saturacion']) {
      const m = A.mapa[k]
      if (m && m.cc === cc && m.canal === canal && nombre.includes(m.aparato)) {
        if (esGiro(m, val)) {
          // 1..63 = derecha · 65..127 = izquierda (como la SMC)
          const dir = val > 0 && val < 64 ? val : val > 64 ? -(val - 64) : 0
          A.posicion[k] = Math.max(0, Math.min(127, A.posicion[k] + dir * AJUSTE_PASO_GIRO))
        } else A.posicion[k] = val
        A.objetivo[k] = escala(AJUSTE_RANGO[k], A.posicion[k])
      }
    }
  })
  aplicarAjuste()

  // ---- v08: botón SIGUIENTE (en tu pantalla, fuera del lienzo: no sale al proyector ni a la grabación) ----
  let boton = document.getElementById('gp-master-siguiente')
  if (!boton) {
    boton = document.createElement('button')
    boton.id = 'gp-master-siguiente'
    document.body.appendChild(boton)
  }
  Object.assign(boton.style, {
    position: 'fixed', top: '52px', left: '50%', transform: 'translateX(-50%)', zIndex: 10000,
    padding: '10px 18px', borderRadius: '6px', border: '2px solid #7CFC00',
    font: '700 15px monospace', color: '#7CFC00', background: 'rgba(0,0,0,.8)', cursor: 'pointer',
  })
  const pintarBoton = () => {
    const n = M.actual
    const prox = n >= CANCIONES.length ? 1 : n + 1
    const ultima = n === CANCIONES.length
    boton.textContent = M.cargando ? '… cargando'
      : ultima ? `SIGUIENTE ▶▶  ■ negro (fin del set)`
      : `SIGUIENTE ▶▶  ${prox} · ${NOMBRES[prox - 1]}`
    boton.style.opacity = M.cargando ? '.5' : '1'
    boton.title = n > 0 ? `ahora: ${n} · ${NOMBRES[n - 1]}` : 'ahora: negro'
  }
  M._pintarBoton = pintarBoton
  boton.onclick = (e) => { e.currentTarget.blur(); M.siguienteShow() }
  // se oculta con el Shift (98) junto con las demás cajas
  const ocu = window._gpOcultar || (window._gpOcultar = { visible: true, bins: false, oyentes: {} })
  // ---- 08/12: botón rojo ↺ ESTADO (pánico): vuelve al estado actual tal como está escrito (GP_estados v1.14) ----
  let panico = document.getElementById('gp-master-panico')
  if (!panico) {
    panico = document.createElement('button')
    panico.id = 'gp-master-panico'
    document.body.appendChild(panico)
  }
  Object.assign(panico.style, {
    position: 'fixed', top: '12px', right: '12px', zIndex: 10001,   // arriba a la derecha (lejos de SIGUIENTE)
    padding: '10px 18px', borderRadius: '6px', border: '2px solid #ff2a2a',
    font: '700 15px monospace', color: '#fff', background: 'rgba(200,0,0,.85)', cursor: 'pointer',
  })
  panico.textContent = '↺ ESTADO'
  panico.title = 'pánico: vuelve al estado actual tal como está escrito (deshace lo que tocaste a mano)'
  panico.onclick = (e) => {
    e.currentTarget.blur()
    if (!(GP.estados && GP.estados.restablecer)) { avisar('↺ necesita GP_estados v1.14 (recargá el master)', 'error', true); return }
    GP.estados.restablecer()
    panico.style.background = '#fff'; panico.style.color = '#c00'
    setTimeout(() => { panico.style.background = 'rgba(200,0,0,.85)'; panico.style.color = '#fff' }, 150)
  }
  ocu.oyentes.master = (vis) => {
    boton.style.visibility = vis ? '' : 'hidden'
    panico.style.visibility = vis ? '' : 'hidden'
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

  // ---- v13: orientación (horizontal / vertical girada) ----
  M._giro = 0
  const ESTILO_LIENZO = ['position', 'left', 'top', 'width', 'height', 'transform', 'transformOrigin']
  const orientar = (vertical) => {
    const c = lienzo(); if (!c) return
    if (!M._estiloLienzo) M._estiloLienzo = Object.fromEntries(ESTILO_LIENZO.map(p => [p, c.style[p]]))
    if (vertical) {
      const [w, h] = RESOLUCION || [1920, 1080]
      setResolution(Math.min(w, h), Math.max(w, h))              // 1080 × 1920
      // en tu pantalla: el lienzo vertical girado, llenando la ventana (igual que la salida)
      Object.assign(c.style, {
        position: 'fixed', left: '50%', top: '50%', width: '100vh', height: '100vw',
        transformOrigin: 'center', transform: `translate(-50%, -50%) rotate(${GIRO}deg)`,
      })
      M._giro = GIRO
    } else {
      if (RESOLUCION) setResolution(RESOLUCION[0], RESOLUCION[1])
      Object.assign(c.style, M._estiloLienzo)
      M._giro = 0
    }
  }
  M.orientar = orientar

  // ---- ir a una canción ----
  M.ir = async (n) => {
    n = Number(n)
    if (M.cargando) { console.info('[GP master] esperá: todavía está cargando'); return M }
    if (!(n >= 0 && n <= CANCIONES.length)) { console.warn(`[GP master] no hay canción ${n}`); return M }

    M.cargando = true
    M.limpiar()
    M.actual = n

    pintarBoton()
    orientar(n > 0 && !!VERTICAL[CANCIONES[n - 1]])              // v13
    if (GP.estados && GP.estados.config)                          // v20: ¿espera el 61?
      GP.estados.config.notaInicio = n > 0 && A_MANO[CANCIONES[n - 1]] ? -1                // v21: nunca llega → el canal 16 no cuenta
        : n > 0 && EMPIEZA_CON_61[CANCIONES[n - 1]] ? 61 : null
    if (GP.estados && GP.estados.config)                          // v25: sin cierre → el 65 avanza como cualquier nota
      GP.estados.config.notaFin = n > 0 && SIN_CIERRE[CANCIONES[n - 1]] ? null : 65
    if (n === 0) {
      avisar('■ negro')
      visible()                   // limpio = negro; el lienzo queda listo para la próxima
      M._anterior = null
      if (GP.linea) GP.linea.cancion(null)
      M.cargando = false
      pintarBoton()
      return M
    }

    const nombre = CANCIONES[n - 1]
    const prueba = M.pruebas[nombre]                              // v26: también en el show (antes: !MODO_SHOW && …)
    const ruta = prueba || `LIVE/sketches/${nombre}.js`
    const desde = M._anterior || '—'
    const dato = M.informeDatos[nombre] || (M.informeDatos[nombre] = { cargas: 0, errores: 0, ultimaSeg: null, maxSeg: 0, ultimoError: '' })
    avisar(`… ${n} · ${nombre}${prueba ? ' · PRUEBA' : ''}`, 'carga', true)
    if (prueba) console.info(`[GP master] PRUEBA: ${nombre} se carga de ${prueba}`)
    console.info(`[GP master] → ${n} · ${nombre} (venía de ${desde})`)

    const t0 = performance.now()
    try {
      const codigo = preparar(await textoGP(ruta), ruta)
      await new AsyncFunction(codigo)()
      const seg = (performance.now() - t0) / 1000
      dato.cargas++; dato.ultimaSeg = +seg.toFixed(2); dato.maxSeg = Math.max(dato.maxSeg, dato.ultimaSeg)
      avisar(`▶ ${n} · ${nombre}${prueba ? ' · PRUEBA' : ''} · ${seg.toFixed(1)} s`)
      console.info(`[GP master] ✓ ${nombre} en ${seg.toFixed(2)} s`)
    } catch (err) {
      dato.errores++; dato.ultimoError = String(err && err.message || err)
      avisar(`✗ ${n} · ${nombre}: ${dato.ultimoError}`, 'error', true)
      console.error(`[GP master] ✗ ${nombre}:`, err)
      M.limpiar()
    }
    M._anterior = nombre
    if (GP.linea) GP.linea.cancion(nombre)   // 08/12: la línea de tiempo arranca esperando el primer 60
    // corte seco: si la canción arranca en negro (GP_estados v1.8) queda en negro hasta su 1.ª nota de estados
    if (!(GP.estados && GP.estados.apagado)) visible()
    else avisar(`■ ${n} · ${nombre} · en negro hasta la 1.ª nota de estados (o 87)`)
    M.cargando = false
    pintarBoton()
    return M
  }

  M.siguiente = () => M.ir(Math.min(M.actual + 1, CANCIONES.length))
  // v08: el botón — después de la última, negro; desde negro, la primera
  M.siguienteShow = () => M.ir(M.actual >= CANCIONES.length ? 0 : M.actual + 1)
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
    else if (e.code === 'KeyL') accion = M.ajuste.aprender      // v22: aprender contraste / saturación
    else if (d) accion = () => M.ir(Number(d[2]))
    else if (e.code === 'ArrowRight') accion = M.siguiente
    else if (e.code === 'ArrowLeft') accion = M.anterior
    if (!accion) return
    e.preventDefault(); e.stopPropagation()
    accion()
  }
  window.addEventListener('keydown', window._gpMasterTeclas, true)

  avisar(GP_LOCAL ? '● LOCAL · disco' : `● GitHub · ${GP_REF}`)
  pintarBoton()
  if (SALIDA) M.abrirSalida()
  if (MEDIR_RENDIMIENTO && GP.rendimiento) GP.rendimiento.prender()
  console.info(`[GP master] ${VERSION} listo · Ctrl+Alt+1..${CANCIONES.length} · Ctrl+Alt+→ ← · Ctrl+Alt+0 negro · Ctrl+Alt+9 recargar · Ctrl+Alt+8 salida · Ctrl+Alt+L contraste/saturación · GP.master.informe()`)
})()

// primera vez: arranca en la canción inicial · al reevaluar el master: se queda donde estaba
if (!GP.master._arrancado) {
  GP.master._arrancado = true
  await GP.master.ir(CANCION_INICIAL)
}
