# G&P · Turismo interno — visuales en vivo con Hydra

Visuales MIDI reactivas de las cinco canciones de G&P (Gordo y Papu) para la presentación del primer EP, el 10/12/2026. Versión final, cerrada el 14/12/2026.

## Cómo se arranca

En la carpeta del editor de Hydra local (`GIT\hydra`, al lado de este repositorio):

- `GP_Hydra_SHOW.bat` — el show: sin herramientas de ensayo.
- `GP_Hydra_LIVE.bat` — ensayo: con grabador, reproductor y chequeo del canal 16.

Los dos levantan el editor, abren Chrome y cargan `LIVE/GP_M-LIVE_v28.js`, que lee todo del disco. En la web, el mismo master lee de este repositorio en GitHub.

## Qué hay

```
LIVE/
  GP_M-LIVE_v28.js     master del show: orden, SIGUIENTE, salida al proyector, fundido
  arq/                 base común (MIDI, estados, ensayo, chequeo, línea de tiempo, 8 bits) + un motor por canción
  sketches/            las 5 canciones, en la versión del show
  medios/              las 33 fotos de Buscando Placer y los 4 videos de Perdido
  ensayos/             los ensayos grabados de cada canción, del primero (audio del disco) al último (09/12)
  manuales/            un manual de bolsillo por canción (se ve en pantalla con Shift),
                       los manuales de la base MIDI y de los estados, y la bitácora del proyecto
```

## Orden del show

| # | Canción | Versión |
|---|---|---|
| 1 | 02 Buscando Placer | pantalla vertical |
| 2 | 01 Fluorescente | v15, con el interludio Elektro al final |
| 3 | 04 James | v10 |
| 4 | 05 Perdido | v09, propuesta F |
| 5 | 03 Vociferan | v11 |

Todo lo anterior (producción, experimentos, stems, videos sin usar y el historial completo) está en el backup del 14/12/2026 y en el historial de git.
