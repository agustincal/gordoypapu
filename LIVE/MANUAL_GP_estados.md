# Manual · GP_estados (Fase 3 · LIVE)

Estados genéricos para todas las canciones. Vive en `LIVE/arq/GP_estados.js`.
Actualizado: 2026-12-01 · GP_estados v1.7 (**partes**: la nota del canal 16 dice qué parte es · apagón al final). La v1.7 se está probando en `produccion/01_Fluorescente/arq/GP_estados.js` (Fluorescente v06); cuando se valide pasa a `LIVE/arq`. Las canciones con la lista de estados de antes siguen andando igual.
Antes: 2026-11-06 · GP_estados v1.6 (87 arriba = siguiente · 88 abajo = anterior) (`GP.estados.nombres`: el nombre de cada control, lo usa la caja "lo último que tocaste" de GP_midi)

---

## 1. Qué es

Un **estado** es una foto de la consola más los ajustes propios de la canción:

- faders, toggles, versiones y mutes, como si los hubieras puesto a mano;
- valores del visual que no tienen control físico (color, tiempos, probabilidades…).

Por el **canal 16** llega el código convenido con los músicos. Hay dos maneras de usarlo:

- **Partes (v1.7, la nueva):** la nota dice qué parte de la canción empieza — 60 inicio · 61 verso · 62 estribillo · 63 bajada rítmica · 64 outro · 65 fin. Ver la sección 4b.
- **Lista (la de antes):** cada nota pasa al **estado siguiente**, sin importar cuál sea. Por defecto sirve el canal 16 de **cualquier aparato menos el Akai**, así funciona aunque cambie el cableado. El sketch nunca menciona el canal 16: lo maneja el módulo. El canal 16 no se muestra en el Akai; en el panel MIDI aparece marcado como `estados`.

En vivo podés tocar cualquier control: **gana tu mano hasta el próximo estado**.

---

## 2. Cómo se usa en un sketch

```js
await cargarGP('LIVE/arq/GP_midi.js')
await cargarGP('LIVE/arq/GP_tools.js')       // sólo ensayo
await cargarGP('LIVE/arq/GP_estados.js')
await cargarGP('LIVE/arq/GP_03_Vociferan__visual.js')

await GP.midi.start()
V.init({ ... })                 // 1. la BASE de la canción
GP.midi.buttons([...])          // 2. toggles
GP.midi.filas({ ... })          // 3. filas de disparo
GP.estados.init({               // 4. estados, siempre después de lo anterior
  cancion: '03_Vociferan',
  destino: V.C,                 // la configuración del visual: acá se escriben los valores
  controles: CONTROLES,
  estados: ESTADOS,
  alEntrar: (estado, numero) => { },   // opcional: algo propio al entrar a un estado
})
```

---

## 3. Controles

Nombre (el mismo que en `V.init`) → control físico.

```js
const CONTROLES = {
  tamano:    'F1',    // fader
  direccion: 'F2',
  strobe:    'N11',   // toggle
  forma:     'V3',    // versión del fader F3
  melodia:   'M8',    // mute de la fila 8 (M4..M8)
}
```

| Control | Qué es | Valores en los estados |
|---|---|---|
| `F1`..`F8` | fader | 0 a 1 |
| `N11`..`N88` | pad de las filas 1–3: toggle, o de varios estados (`GP.midi.buttons({ N13: 3 })`) | toggle: `true` / `false` · estados: 0, 1, 2 (hasta 3) |
| `V1`..`V8` | versión del efecto del fader (botones 64–71) | 0, 1 o 2 |
| `M4`..`M8` | mute de una fila de disparo | `true` = muteada |

- **Faders (takeover):** al entrar a un estado, el fader manda el valor del estado aunque esté físicamente en otro lado. Apenas lo movés, toma el control (con una transición corta). En el próximo estado vuelve a mandar el estado.
- **Toggles, versiones y mutes:** se aplican al entrar, con su LED. Los podés cambiar a mano hasta el próximo estado.
- Si un control no está en `V.init`, su base es 0 / `false`.

---

## 4. Estados

```js
const ESTADOS = [
  /* 1 */ { nombre: 'intro',            tamano: 0.35, strobe: false, release: 2 },
  /* 2 */ { nombre: 'entra la voz',     tamano: 0.5 },
  /* 3 */ { nombre: 'estribillo',       tamano: 0.7, hue: 0 },
  /* 4 */ { nombre: 'puente',           direccion: 0.5, hue: 200 },
  /* 5 */ { nombre: 'estribillo final', como: 3, tamano: 0.85, fundido: 1 },
]
```

- **Lo que un estado no anota sale de la base** (lo que pusiste en `V.init`). No hereda del estado anterior.
- **`como: N`** arranca del estado N y le cambia lo que anota. Para repetir un estado con cambios.
- **`fundido`**: segundos que tarda en llegar a ese estado (si no se anota: 0.3). Los números se funden; `true`/`false` y textos cambian al instante.
- **`nombre`**: opcional. Aparece en el cartel de ensayo y en la consola.
- **Antes de la primera nota del canal 16** está el estado 0, `inicio` (= la base).
- **Después del último estado**, las notas se ignoran.
- Si escribís un nombre que no existe en `V.init` (ej: `tamanio`), la consola avisa: probablemente es un error de tipeo.

---

## 4b. Partes (v1.7)

Los músicos mandan por el canal 16 **qué parte empieza**:

| Nota | Parte | Nombre en el código |
|---|---|---|
| 60 | inicio | `inicio` |
| 61 | verso | `verso` |
| 62 | estribillo | `estribillo` |
| 63 | bajada rítmica | `bajada` |
| 64 | outro | `outro` |
| 65 | fin (apaga) | `fin` |

```js
const PARTES = {
  inicio:     { pulso: 0.3 },                          // un objeto = un solo look
  verso: [                                             // una lista = variantes por repetición
    { pulso: 0.5 },                                    //   1.er verso
    { como: 'verso', kaleid: 0.3 },                    //   2.º verso (y los siguientes)
  ],
  estribillo: [ { pulso: 0.8 }, { como: 'estribillo', colorama: 0.2 } ],
  bajada:     { velocidad: 0, pulso: 1 },
  outro:      { como: 'estribillo', fundido: 2 },
  fin:        { como: 'inicio' },                      // el look mientras se apaga
}
const FIN = { tipo: 'strobo', destellos: 8, ms: 70 }  // cómo se apaga en el 65
const ORDEN = ['inicio', 'verso', 'verso', 'estribillo', 'verso', 'estribillo', 'outro', 'fin']   // opcional

GP.estados.init({ cancion, destino: V.C, controles: CONTROLES, partes: PARTES, fin: FIN, orden: ORDEN })
```

- **Variantes:** la 1.ª vez que llega el 61 usa el verso 1, la 2.ª el verso 2… Si llega más veces que variantes, repite la última. El 60 vuelve a contar desde cero.
- **`como: 'verso'`** arranca de la 1.ª variante de esa parte; **`como: 'verso 2'`** de la 2.ª. Lo que no anota sale de la base, como siempre. `fundido` y `nombre` funcionan igual que en la lista.
- **Se resincroniza sola:** si se pierde una nota, la siguiente cae igual en su parte (con la lista, perder una nota corría toda la canción).
- Una parte que la canción no define (ej: llega el 63 y no hay `bajada`): avisa en la consola y no cambia nada.
- Una nota del canal 16 que no es 60–65 se ignora.

### El fin: apagón (nota 65)

Al llegar el 65 entra la parte `fin` y **se apaga la imagen** según `FIN`:

| `FIN` | Qué hace |
|---|---|
| `{ tipo: 'negro' }` | corte seco a negro |
| `{ tipo: 'fundido', segundos: 2 }` | fundido a negro (default: 2 s) |
| `{ tipo: 'strobo', destellos: 8, ms: 70 }` | strobo (destellos de `ms` cada uno) y apagón |

- Es una capa propia: **no toca el FMASTER** (el fundido del Akai sigue andando aparte). Apaga también la ventana de salida del proyector.
- **Vuelve la luz** con el 60 (otra vez inicio), con 88 (volver atrás), con `GP.estados.reiniciar()` o al cargar otra canción.
- Reemplaza el paso por negro que hacía el master entre canciones.
- Suspendido (modo diseño) el fin no apaga, así podés ver su look.
- Consola: `GP.estados.apagar()` (prueba el apagón de la canción) · `.apagar({ tipo: 'negro' })` · `.luz()` · `.apagado`.

### El orden (opcional)

`orden` es la canción como la esperamos (sale del ensayo). Sirve para **87 / 88**: con orden, recorren la canción parte por parte (verso 1, verso 2, estribillo 1…); sin orden, recorren la lista de partes y variantes. Las notas del canal 16 siempre mandan: si los músicos cambian algo, se ubica en la próxima aparición de esa parte. El cartel muestra `4/9 · estribillo 1`.

Consola: `GP.estados.parte('verso', 2)` va al verso 2 · `GP.estados.parte` (sin paréntesis) dice en qué parte estás.

---

## 5. Ajustes a mano

- `V.C.release = 2` + Ctrl+Enter: dura hasta el próximo estado que anote `release`. Si ningún estado anota `release`, queda.
- Los golpes de paleta de Vociferan cambian `hue` de la misma forma: hasta el próximo estado que anote `hue`.

---

## 6. Ensayo

- **Botones redondos 87 (arriba) = estado siguiente · 88 (abajo) = anterior.** LED prendido = hay a dónde ir. Sirven también de emergencia en el show.
- **Aviso de cambio:** cada vez que entra un estado, 87 y 88 parpadean medio segundo (`config.avisoMs`, 0 = sin aviso).
- **Cartel arriba a la derecha** (`3/5 · estribillo`), sólo si está cargado GP_tools. En el show no aparece.
- **Botones chicos debajo del cartel**, en dos renglones: **⏭ próximo · ⏮ anterior · ⏸ pausa · ⟲ reiniciar** (con símbolos) y **⧉ copiar · ⤓ guardar · ✕ borrar**. Pausa / copiar / guardar hacen lo mismo que Ctrl+Alt+E / C / D (los atajos siguen); reiniciar = `GP.estados.reiniciar()` (vuelve al inicio); borrar = `GP.estados.borrarCapturas()` (vacía la lista de capturas de la canción). La pausa se pinta amarilla mientras está activa. Son de GP_tools: sólo en ensayo, la tecla P los oculta con los demás paneles.
- **Reevaluar el sketch no vuelve al principio**: re-aplica el estado actual con los números nuevos. Así se cura un estado sin perder el lugar.
- **`GP.estados.reiniciar()`** vuelve al inicio. Hacelo antes de dar ▶ a un ensayo grabado.
- Consola:
  - `GP.estados.siguiente()` · `.anterior()` · `.ir(4)`
  - `GP.estados.numero` · `.nombre` · `.actual` (el estado resuelto)
  - `GP.estados.tabla()` → todos los estados ya resueltos, en una tabla (para ver el arco de la canción)
  - `GP.estados.valor('tamano')` → lo que se está usando ahora

---

## 7. Diseñar estados

### Suspender (modo diseño) · Ctrl+Alt+E · botón ⏸

- El canal 16 deja de cambiar el estado. **87 / 88 y la consola siguen navegando**, así vas al estado que querés trabajar.
- 87 y 88 parpadean todo el tiempo y el cartel muestra `⏸`.
- Se sigue contando por dónde va la canción: el cartel dice `canción en 7`. Al reanudar te quedás donde estás; `GP.estados.alcanzar()` salta al estado en el que va la canción.
- **Reevaluar el sketch, suspendido, conserva lo que tocaste a mano** (faders tomados, toggles, versiones, mutes). Así cambiás números del código sin perder el look que armaste con la consola.
- Consola: `GP.estados.suspender()` (alterna) · `.suspender(true / false)` · `.reanudar({ alcanzar: true })` · `.suspendido` · `.cancionEn`.

### Copiar el estado actual · Ctrl+Alt+C · botón copiar

Arma con la consola y el código el look que querés y apretá **Ctrl+Alt+C** (o el botón **copiar**):

- arma la línea del estado con **sólo lo que difiere de la base** (lo mismo que escribirías a mano), por ejemplo
  `{ nombre: 'estribillo (copia)', tamano: 0.78, strobe: true, hue: 123 },`
- la deja en el portapapeles (pegala directo en `ESTADOS`) y en la consola;
- la suma a la **lista de capturas** de la canción (se guarda en el navegador, sobrevive a recargar).

Incluye faders (con lo que tocaste), toggles, versiones, mutes y los valores sueltos del visual (también lo que cambiaste con Ctrl+Enter). Números con 2 decimales.

- `GP.estados.copiar({ completo: true })` = todas las claves, no sólo las distintas.
- `GP.estados.copiar({ nombre: 'pico' })` = con nombre.

### Guardar las capturas en un archivo · Ctrl+Alt+D · botón guardar

(Era Ctrl+Alt+G, pero en Chrome choca con Drive.) Descarga `<cancion>_estados_capturados_<fecha>.js` con todas las capturas, cada una con la hora y de qué estado partió, listas para copiar a `ESTADOS`. Guardalo en la carpeta de la canción si querés conservarlo.

- Por consola: `GP.estados.guardarCapturas()`.
- `GP.estados.capturas()` las lista en la consola · `GP.estados.borrarCapturas()` vacía la lista.

### Flujo sugerido

1. Ctrl+Alt+E (suspender) y andá con 87 / 88 al estado que querés diseñar (o uno vacío al final).
2. Buscá el look con faders, toggles y versiones; ajustá números del visual en el código y reevaluá (lo de la consola se conserva).
3. Ctrl+Alt+C. Pegá la línea en `ESTADOS`, en su lugar.
4. Repetí. Al final, Ctrl+Alt+D (guardar) para tener todas en un archivo.
5. Ctrl+Alt+E para reanudar, y `GP.estados.reiniciar()` antes de dar ▶ al ensayo.

---

## 8. Configuración general

En `GP.estados.config` (igual para todas las canciones; se cambia en `GP_estados.js` si cambia el hardware):

| Campo | Valor | Qué es |
|---|---|---|
| `fuente` | `null` | aparato que manda los cambios (regex). `null` = cualquiera menos el Akai (incluye `korg_Ensayo`) |
| `canal` | 16 | canal de estados |
| `notasPartes` | 60…65 | nota → parte (modo partes) |
| `fin` | fundido 2 s | apagón por defecto si la canción no dice `fin` |
| `volverLuz` | 0.3 s | cuánto tarda en volver la luz después de un apagón |
| `antirrebote` | 150 ms | dos notas más juntas cuentan como una |
| `botonSiguiente` / `botonAnterior` | 87 / 88 | `null` = sin botón |
| `avisoMs` | 500 | parpadeo de 87/88 al cambiar de estado |
| `fundido` | 0.3 s | fundido por defecto |
| `umbralToque` | 3 | cuánto hay que mover un fader (0..127) para tomar el control |
| `mezclaToque` | 0.12 s | transición del valor del estado al del fader |
| `suavizado` | 0.04 s | suavizado del fader físico |
