# Memoria del proceso · G&P — visuales en vivo con Hydra

Dec 14, 2026 · @Agus

*Entre septiembre y diciembre de 2026 armé, sin saber programar, las visuales en vivo de las cinco canciones de G&P con Hydra, hasta el show de presentación del primer EP, el 10 de diciembre. Esta es la bitácora de ese proceso: qué se hizo, en qué orden y cómo quedó todo al cerrar el proyecto.*

## 1. El proyecto

G&P (Gordo y Papu) es una banda, y yo hago sus visuales. El proyecto, al que llamamos Turismo interno, fue armar la imagen en vivo para la presentación de su primer EP: cinco canciones, cada una con su propio mundo visual.

La idea era que la imagen no fuera un video de fondo, sino algo vivo. Que reaccionara a las notas de los músicos, que cambiara cuando cambia la canción y que yo pudiera tocarla en el momento. Con el tiempo, las visuales terminaron funcionando más como un integrante de la banda que como un acompañamiento.

Vengo de la animación 3D. Cuando arranqué, en septiembre, no sabía JavaScript y era principiante en GitHub. Trabajé con estas herramientas:

| Herramienta | Para qué |
| --- | --- |
| Hydra | Sintetizador de video que corre en el navegador y se programa en vivo |
| Editor de Hydra local | La misma Hydra corriendo en mi compu, sin depender de internet (desde fines de noviembre) |
| Akai APC mini | Mi controlador principal: faders, pads y botones con luz |
| Korg padKONTROL | Por donde entra el MIDI de la banda desde su DAW |
| M-VAVE SMC-Mixer + Jamjum JP-Mini | Controladores de reemplazo cuando no tengo el Akai |
| GitHub, GitHub Desktop y Sublime Text | Guardar, versionar y editar el código |
| loopMIDI | Puertos MIDI virtuales para ensayar sin la banda |
| Claude | Compañero de código: escribe, analiza los ensayos y documenta |

## 2. Bitácora

El proyecto duró algo más de tres meses. Lo cuento mes a mes, en el orden en que pasaron las cosas.

### 2.1 Septiembre: arrancar sin saber programar

Arranqué a principios de septiembre con Hydra, el Akai y las ganas de que la imagen se moviera con la música. No intenté aprender JavaScript antes de empezar: fui armando sketches chicos que funcionaran, y entendía cada parte del código cuando la necesitaba cambiar.

Todo el proyecto se guardó en un repositorio público de GitHub, agustincal/gordoypapu. El repositorio fue el archivo de cada versión y, a la vez, el servidor: Hydra cargaba los scripts, las fotos y los videos directo desde ahí.

**La base del controlador.** El primer módulo propio fue una base MIDI para el Akai. Convierte cada fader en una variable (F1 a F8 y FMASTER) y cada pad en un botón con nombre (N11 a N88). Ahí apareció el primer problema real: un fader tenía una zona errática en la primera mitad del recorrido. Se resolvió con una zona muerta y una tabla de calibración por fader.

**Tres sketches de prueba.** Antes de tocar una canción hice tres exploraciones, y cada una dejó una idea que volvió en el show:

- **Moiré Drift:** dos osciladores superpuestos que el micrófono empuja. Fue la primera vez que un sonido de la sala movió la imagen.
- **Luz Rítmica:** un teclado de luz inspirado en Mary Hallock-Greenewalt. Los 64 pads del Akai son teclas: la fila elige el color y la columna, la forma. Después se transformó en los círculos de Vociferan.
- **VHS Zapping:** fotos que pasan como canales de TV, con look de VHS, y la voz que deforma la pantalla como un imán sobre un televisor de tubo. Fue la semilla de Buscando Placer.

**El primer ensayo (24/9).** Para el primer ensayo con la banda armé un grabador: guarda cada mensaje MIDI con su momento y su aparato y, en paralelo, el audio de la sala. Esa noche la placa de video de la notebook desapareció del sistema. El cuelgue venía del sketch: cada recuadro esperaba un video desde internet y, con la red inestable, se quedaba colgado. Se resolvió con un tiempo límite de 4 segundos y, más adelante, precargando todo al arrancar.

**Leer la canción.** Las grabaciones mostraron que el clock de la banda era estable (24 pulsos por negra, 109 BPM en Buscando Placer) y que el temblor de la imagen venía de cargar fotos en cada disparo. Con los músicos convenimos un código: una nota en el canal 16 anuncia un cambio de parte. En Buscando Placer hubo 13 toques, todos sobre frases de 8 compases.

**El reproductor de ensayo (27/9).** Hace el camino inverso al grabador: vuelve a mandar la grabación como MIDI real por puertos virtuales mientras suena el audio. Desde ahí pude diseñar en casa, sin músicos ni hardware conectado.

**Buscando Placer, la primera canción.** A fines de septiembre el sketch ya era enorme y cada cambio rompía otra cosa. Lo separé en un motor con la lógica visual y un sketch con la configuración y el cableado MIDI. Los 13 toques del canal 16 se volvieron 13 estados. El 30/9 quedó escrito su arco dramático completo: primero en palabras, después en valores de los faders.

### 2.2 Octubre: cinco canciones y una base común

Octubre fue el mes de las canciones. Empezó con una en marcha y terminó con las cinco diseñadas, compartiendo la misma base.

**Fluorescente (5/10).** Partió de MIDILive, un sketch de tres canales: arpegio, bajo y batería. En la primera versión las notas graves frenaban el movimiento, y al analizarlo vi que mezclaba dos cosas: qué tan aguda es una nota y cuánto dura. Ganó la duración: una nota sostenida frena la imagen y una corta la acelera. El 15/10 sumó faders, mute por canal y rotación. El look salió de referencias que junté bajo el nombre "fluorescente": paneles LED en bloques de color y la pieza de mapping Signal / Interference.

**Vociferan (14/10).** La pensé como ambientes mínimos, con los círculos rojos y el strobe de 404.zero y los planos de color de Point of No Return. Cada nota de la melodía hace entrar un círculo de luz; la voz los hace temblar y el strobe rojo va sólo con el bombo.

**Fase 3: la carpeta LIVE (16/10).** Hasta acá cada canción tenía su carpeta con todo duplicado, hasta la base del controlador. Eso sirvió para explorar en paralelo, pero con cuatro canciones mantener cinco copias de todo se volvió un costo. Nació la carpeta LIVE, con una base común: un módulo MIDI que concentra el Akai y sus luces, uno de ensayo con el grabador y el reproductor, y uno de estados. Cada canción conservó sólo su motor visual.

Ese mismo día los estados pasaron a ser una idea común a todas las canciones: cualquier nota del canal 16 pasa al estado siguiente. Un estado es una foto de la consola (faders, botones, versión de cada efecto) que parte de la base de la canción y llega con un fundido corto. En vivo gana mi mano: si muevo un fader, manda hasta el próximo estado. También quedó la regla de trabajo: se desarrolla en producción y a LIVE pasa una sola versión validada por canción.

**James (17/10 al 20/10).** Tuvo tres vidas. Primero un muro de monitores de tubo en blanco y negro. Después formas puras que se transforman: no me convenció para James, pero integrada en Vociferan quedó bárbara. La tercera arrancó de cero con videos de Milian Mori como referencia: franjas que son puertas de luz blanca y se abren con el bajo. El 20/10 James pasó a LIVE, y su efecto de 8 bits pasó a la base común.

**Perdido (20/10 al 29/10).** La última canción arrancó con pocos videos de estilo VHS, modulados como en la síntesis de video modular (Sandin Image Processor, Atari Video Music, LZX). El Akai se convirtió en un procesador de ocho etapas en cadena, con cuatro videos: bolsa, ropa, lluvia y globitos. El 29/10 rehice sus primeros estados armando cada imagen con el Akai y capturándola como código.

**Controladores de reemplazo (30/10).** Para cuando no tengo el Akai sumé la M-VAVE SMC-Mixer y la Jamjum JP-Mini, por Bluetooth. Un traductor los hace pasar por el Akai, así ninguna canción se entera del cambio.

### 2.3 Noviembre: el master del show y Hydra en la compu

Con las cinco canciones diseñadas, noviembre fue para juntarlas en un solo show y sacarlas de internet.

**El sketch master (4/11).** Es un solo sketch que queda cargado toda la noche y va activando cada canción sin salir de él. Entre canción y canción limpia lo que dejó la anterior: pantalla, MIDI, micrófono y videos. En el show carga sólo lo necesario y deja afuera las herramientas de ensayo. Ese mismo día se ordenó la carpeta de producción: nada de carpetas de fase aparte, las versiones nuevas van directo en `produccion/<canción>/sketches`.

**Estados con animaciones (6/11).** Un estado pasó a poder animar un valor mientras dura, no sólo fijarlo.

**Esta memoria (7/11).** Empecé a escribir este documento, con las cinco canciones diseñadas y el show todavía por delante.

**El editor de Hydra local (30/11).** Cloné el editor de Hydra en la compu, al lado del repositorio, para no depender de la red el día del show. Arranca con doble clic en un archivo `.bat`, que levanta el editor y abre Chrome con el master. El master lee todo del disco cuando corre local y de GitHub cuando corre en la web. Ese día quedó el master v04: pasa por negro entre canciones, abre una ventana de salida limpia para el proyector y dibuja a 1920 × 1080.

El mismo 30/11 se corrompió el `.git` local y GitHub Desktop dejó de encontrar el repositorio. Se reparó reemplazándolo por uno clonado de nuevo, y el viejo quedó guardado aparte. También se validaron en LIVE Buscando Placer con todos sus videos y James con los disparos a mano en la fila 4.

### 2.4 Diciembre: el ensayo general y la noche del show

Diciembre fueron diez días de ajustes finos, con la banda, hasta el show del 10.

**Antes del ensayo general (3/12).** La banda cambió el cableado y algunos canales MIDI. Fluorescente v07 se adaptó al mapa nuevo (bajo en la fila 8, arpegio en la 7, batería por clock en la 5) y pasó a LIVE junto con la base de estados. En Vociferan se movieron las funciones de cada fila según los canales nuevos, sin perder sus 13 estados. Buscando Placer volvió de videos a imágenes.

**El ensayo general (6/12).** Se pasó el show completo con el master. De ahí salieron las notas para la recta final: el orden del show (Buscando Placer, Fluorescente, James, Perdido, Vociferan), un botón de "siguiente canción", el fundido del FMASTER que no se veía en la ventana de salida y una convención de estados con la banda. Las grabaciones de esa noche salieron sin audio, y el grabador sumó un aviso de silencio.

**Las notas aplicadas (7/12).** El master v08 trajo el orden del show, el botón SIGUIENTE y un modo show sin herramientas de ensayo, con su propio `.bat`. Los estados quedaron simples en todas las canciones: cada cambio es una nota del canal 16 y el 65 marca el fin, con cierre a negro. La base MIDI empezó a filtrar notas sueltas que el DAW manda para otro secuenciador. En Fluorescente, la batería pasó a dispararla Hydra como una línea pregrabada, sacada con IA del stem de batería y sincronizada con el clock. Ese día también se acordó no pasar nada a LIVE hasta terminar de curar los estados con mi compañero de VJ: el master carga las versiones de prueba desde producción.

**Pantallas y estados (9/12).** El master v12 dejó la ventana de salida idéntica al editor y sin cortes. Buscando Placer se adaptó a una pantalla vertical, girada físicamente en sentido horario. El DAW mandaba un 60 al inicio de cada canción que corría los estados un lugar, así que con el músico acordamos que la primera entrada sea un 61. Para revisar las notas de estado canción por canción se armó una herramienta de chequeo del canal 16. Para Perdido preparé cinco propuestas de estados para comparar.

**La noche del show (10/12).** El guion del show sumó dos interludios, Elektro 1 y 2. Primero se armaron como una canción aparte y finalmente quedaron como un estado extra, mínimo, al final de la canción anterior, con el fundido a negro a mano. Así quedó Fluorescente v15. Ese mismo día curé los 8 estados de Perdido mezclando las propuestas (Perdido v09, propuesta F). El master v26 cargó esas dos versiones también en el show, y el v27 hizo que, en ensayo, el fundido oscurezca sólo el proyector.

**El cierre (14/12).** Di por terminado el proyecto. Quedó hacer el backup completo, limpiar el repositorio para dejar sólo la versión final de las cinco canciones con sus manuales, y cerrar esta bitácora.

## 3. Las cinco canciones, como quedaron

Cada canción tiene su propia imagen y su propio motor, pero todas comparten la misma base. Están en el orden en que sonaron en el show.

| Orden | Canción | Tempo | Versión del show | Qué se ve |
| --- | --- | --- | --- | --- |
| 1 | 02 Buscando Placer | 109 BPM | v16, en pantalla vertical | Un collage de recuadros con fotos que se acumulan y se ensucian |
| 2 | 01 Fluorescente | 112 BPM | v15, con el interludio Elektro al final | Franjas de color que siguen al arpegio y al bajo |
| 3 | 04 James | 136 BPM | v10 | Puertas de luz blanca que se abren con el bajo |
| 4 | 05 Perdido | 70 BPM | v09, propuesta F | Cuatro videos que pasan por un procesador de ocho etapas |
| 5 | 03 Vociferan | 102 BPM | v11 | Círculos de luz y escenas de formas puras, strobe rojo con el bombo |

**Buscando Placer.** Fue la primera canción y con la que aprendí casi todo. Escuchando los stems armé una historia: alguien hace zapping, desilusionado porque nada le alcanza, hasta un quiebre seco desde el que todo explota. La imagen es un collage que nunca se borra: cada nota del bajo pega un recuadro nuevo con una foto encima de los anteriores. Los efectos se dividen en dos familias, los de cada recuadro y los de la escena entera. En el show se vio en una pantalla girada, en vertical.

**Fluorescente.** La pantalla se parte en franjas: el arpegio decide cuántas hay y de qué color, y la duración de cada nota acelera o frena el movimiento. La batería la dispara Hydra desde una línea pregrabada sacada del stem, sincronizada con el clock. Su último estado es el interludio Elektro, mínimo, que termina con un fundido a mano.

**James.** La pantalla se parte en franjas, y cada una es una puerta de luz blanca pura que se abre con el bajo. La batería abre una segunda capa desde el otro lado y, donde se pisan, la imagen se invierte. Los disparos a mano funcionan en cualquier estado. Acá entendí que el acento no está en la forma, sino en la transición.

**Perdido.** El Akai es un procesador de video: cada columna es una etapa de una cadena de ocho y cada fila, una familia de efectos (desplazar, feedback, color, contorno, simetría, deformar, glitch, estela). Cada etapa puede escuchar una voz de la banda. Los 8 estados del show salieron de mezclar las mejores ideas de cinco propuestas.

**Vociferan.** Cada nota de la melodía hace entrar un círculo de luz; las graves son grandes y las agudas, chicas. Los círculos se funden con las escenas de formas puras que nacieron para James. Cada escena cambia de familia de color, la voz hace temblar todo y el strobe rojo va sólo con el bombo. Tiene 13 estados.

## 4. El sistema final

Al cerrar el proyecto, el show es un sketch master que carga una base común y va llamando a cada canción. Todo vive en la carpeta `LIVE` del repositorio y corre desde el disco, sin internet.

**El arranque.** Dos archivos en la carpeta del editor de Hydra arrancan todo con doble clic: `GP_Hydra_SHOW.bat` para el show (sin herramientas de ensayo) y `GP_Hydra_LIVE.bat` para ensayar. Los dos levantan el editor, abren Chrome y cargan el master v28.

**El master (`GP_M-LIVE_v28`).** Sigue el orden del show y tiene un botón SIGUIENTE. Limpia todo entre canciones, gira la imagen para Buscando Placer y abre una ventana de salida limpia para el proyector, a 1920 × 1080. El FMASTER hace fundido a negro. Desde la v28 todo se carga de LIVE: las versiones del show de Fluorescente y Perdido ya están ahí.

**La base común (`LIVE/arq`).** Un módulo MIDI que concentra el Akai, sus luces y los controladores de reemplazo; uno de estados; uno de ensayo con el grabador y el reproductor; y piezas chicas para el chequeo del canal 16, la línea de tiempo de los estados, el rendimiento y el efecto de 8 bits. Cada canción tiene su motor visual al lado.

**Los estados.** Cada nota del canal 16 avanza un estado. La primera entrada es un 61 y el 65 marca el fin, salvo en Fluorescente, donde avanza al interludio. En vivo gana mi mano hasta el próximo estado.

**El mapa de las manos.** En casi todas las canciones las filas de arriba del Akai muestran lo que entra, una fila por canal y con mute, y las de abajo son los disparos propios de la canción. Dos botones avanzan y retroceden de estado. Perdido es la excepción: ahí la grilla es el procesador.

## 5. Tropiezos y aprendizajes

Casi todo lo que quedó bien resuelto salió de algo que falló primero.

**Lo que se rompió.**

- **La red en el lugar del show (24/9).** Un video que no llegaba colgó el sketch y la placa de video. De ahí salió la regla de tener todo en la compu, que terminó en el editor local.
- **Los errores de pegado.** Mientras pegaba código a mano aparecían bloques duplicados, llaves sin cerrar y puntos suspensivos copiados como código. Eso empujó a que Claude escribiera directo en los archivos.
- **La caché y los puertos virtuales.** El servicio que sirve los archivos de GitHub guardaba versiones viejas, y Chrome necesita reiniciarse entero después de crear un puerto MIDI virtual.
- **Notas que no eran para la imagen.** El padKONTROL movía dos faders del Akai en Vociferan, y el DAW mandaba un 60 al inicio que corría los estados. Se resolvieron dejando esos faders sin usar, filtrando notas y acordando el 61.
- **El `.git` corrompido (30/11).** Se reparó con un clon nuevo, sin perder nada.

**Lo que aprendí.**

- Separar el motor de la configuración: el sketch dice qué quiero y el motor sabe cómo hacerlo.
- Medir antes de adivinar: grabar los ensayos y analizarlos resolvió dudas que a ojo no se resolvían.
- Hacer visible la versión cargada, y subirla en cada cambio, ahorra horas de buscar errores que no existen.
- Primero el arco dramático en palabras, después los números. Un efecto fuerte vale más cuanto menos aparece.
- La transición pesa más que la forma, y las ideas viajan: lo que no sirve en una canción puede completar otra.
- Un solo camino de trabajo y versiones que no se pisan dan tranquilidad para probar.
- Un código simple convenido con los músicos alcanza: una nota en el canal 16 basta para que la imagen siga la canción.
- Con Claude, la decisión sigue siendo mía: él propone, escribe y mide; qué se tiene que sentir y la prueba con las manos no se delegan.

**Lo que quedó para una próxima vez.** En Fluorescente el primer estado entra antes que la primera nota, y en James el estado 8 entró a destiempo en el ensayo. También quedó pendiente mostrar Hydra directo en el proyector con una ventana de control aparte, en vez de copiar el lienzo.

## Anexos

### A. Línea de tiempo

| Fecha (2026) | Hito |
| --- | --- |
| Principios de septiembre | Primeros sketches: Moiré Drift, Luz Rítmica y VHS Zapping; base MIDI del Akai |
| 24/9 | Primer ensayo con la banda, con Buscando Placer; grabador de MIDI y audio |
| 25/9 | Primeros estados por canal 16 |
| 27/9 | Reproductor de ensayo; Buscando Placer separado en motor y configuración |
| 28/9 a 30/9 | 13 estados y arco dramático completo de Buscando Placer |
| 5/10 | MIDILive por duración de nota, base de Fluorescente |
| 14/10 | Primera versión de Vociferan |
| 16/10 | Fase 3: carpeta LIVE, base común y estados genéricos |
| 17/10 a 20/10 | Las tres vidas de James; la versión de las puertas pasa a LIVE |
| 20/10 a 29/10 | Perdido: procesador en cadena, videos y estados capturados |
| 30/10 | SMC-Mixer y JP-Mini como reemplazo del Akai |
| 4/11 | Sketch master del show |
| 6/11 | Estados con animaciones |
| 7/11 | Empieza esta memoria |
| 30/11 | Editor de Hydra local, sin internet; master v04 |
| 3/12 | Canciones adaptadas al cableado nuevo de la banda |
| 6/12 | Ensayo general |
| 7/12 | Master v08 con orden del show y modo show; batería pregrabada en Fluorescente |
| 9/12 | Salida al proyector sin cortes; Buscando Placer vertical; estados desde el 61 |
| 10/12 | Interludio Elektro; estados finales de Perdido; show de presentación del EP |
| 14/12 | Cierre: versiones del show pasadas a LIVE (master v28), backup y limpieza del repositorio |

### B. Glosario

| Término | Qué es |
| --- | --- |
| Hydra | Sintetizador de video que corre en el navegador y se programa con código en vivo |
| Sketch | El archivo de una canción: su configuración, sus estados y el cableado MIDI |
| Motor | El archivo con la lógica visual de una canción |
| Master | El sketch que queda cargado toda la noche y va llamando a cada canción |
| Estado | Una foto de la consola y de los valores visuales para una parte de la canción |
| Canal 16 | El canal MIDI convenido con la banda para pasar al estado siguiente (61 empieza, 65 cierra) |
| Gana tu mano | En vivo, el control que muevo manda sobre el estado hasta el próximo |
| Fila de disparo | Fila del Akai que muestra las notas de un canal; se puede mutear o tocar a mano |
| Clock | Los 24 pulsos por negra que manda la banda y marcan el tempo |
| Ensayo | Grabación de MIDI y audio que se reproduce sin la banda |
| Producción y LIVE | La carpeta donde se desarrolla y la que tiene la única versión validada de cada canción |
| PRUEBAS | Lista del master para cargar una versión de producción en lugar de la de LIVE |
| FMASTER | El fader master: fundido a negro en todas las canciones |
| Interludio | Estado extra al final de una canción, mínimo, mientras la banda toca Elektro |

### C. Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Código del show | Repositorio agustincal/gordoypapu, carpeta `LIVE` (master, `arq` y `sketches`) |
| Arranque | `GP_Hydra_SHOW.bat` y `GP_Hydra_LIVE.bat`, en la carpeta del editor de Hydra |
| Manuales de bolsillo | `LIVE/manuales`, uno por canción, y los manuales de la base MIDI y los estados |
| Manuales completos | Proyecto en Claude: un manual por canción, el de la base MIDI y ensayo, el de estados y la hoja de ruta del mapeo MIDI |
| Ensayos grabados | `LIVE/ensayos`, por canción |
| Historia completa | El backup de la carpeta del repositorio, con todas las versiones y el historial |
