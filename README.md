# Neo-FISA DTM · Archivo histórico

Página con el histórico del campeonato Neo-FISA DTM, simulado en Assetto Corsa.

## Secciones

| Página | Qué muestra |
| --- | --- |
| `index.html` | Portada, campeones, cómo terminó la última temporada y la próxima |
| `seasons.html` | Relato de cada temporada, los autos, los equipos y los pilotos |
| `results.html` | Tabla de la temporada, Carrera x Carrera (mapa, parrilla y resultado de cada fecha), pelea por el título, equipos y marcas, compañeros y ganadores por circuito |
| `drivers.html` | Todos los pilotos, con buscador |
| `pilot.html?id=...` | Ficha de cada piloto |
| `history.html` | Campeones año por año, récords y títulos |
| `stats.html` | Estadísticas históricas (mismo diseño que antes) |

## De dónde salen los datos

Cada cosa se carga **en un solo lugar**. Victorias, podios, puntos, carreras,
posiciones y récords se calculan solos a partir de la tabla de resultados.

| Archivo | Qué tiene | Cómo se actualiza |
| --- | --- | --- |
| `data/seasons/AAAA.json` | Fechas, inscriptos, resultados y parrilla de cada carrera | Lo genera el exportador desde la planilla |
| `data/circuitos.json` | Mapas de circuitos disponibles | Lo genera GitHub al subir un mapa a `assets/mapas` |
| `data/seasons/index.json` | Lista de temporadas que muestra la página | Lo genera el exportador |
| `data/textos/AAAA.json` | Textos escritos a mano: relato, autos, resúmenes de cada piloto, equipos con sus imágenes | A mano |
| `data/drivers.json` | Ficha de cada piloto: país, debut, casco, destacados, poles y vueltas rápidas por año | A mano |

En `data/drivers.json` los campos de victorias, podios, puntos, posición y
carreras ya no se usan: la página los calcula desde la tabla.

## Después de cada fecha

Cargá los resultados en la planilla, como siempre. Después elegí una de estas dos formas.

### Opción A: subir la planilla a GitHub (no hay que instalar nada)

1. En GitHub, entrá a la carpeta `planilla` del repositorio.
2. Tocá **Add file** y después **Upload files**.
3. Arrastrá tu planilla `.ods` (si ya había una, se reemplaza) y tocá **Commit changes**.

GitHub lee la planilla y actualiza los resultados de la página solo, en uno o
dos minutos. Lo podés seguir en la pestaña **Actions**. Ojo: como el
repositorio es público, la planilla queda visible para quien entre.

### Opción B: en tu computadora con Windows

La primera vez, instalá Python desde https://www.python.org/downloads/ (al
instalar, marcá la casilla **Add python.exe to PATH**).

1. En la carpeta del repositorio, arrastrá tu planilla `.ods` y soltala sobre `exportar.bat`.
2. Se abre una ventana negra que dice qué temporadas actualizó. Apretá una tecla para cerrarla.
3. Subí a GitHub los archivos de la carpeta `data/seasons`.

### Qué hace el exportador

Lee cada hoja con nombre de año (2000, 2001, ...) y escribe
`data/seasons/AAAA.json`. Si un año del repositorio tiene más fechas corridas
que la planilla, no lo pisa, para no perder datos por usar una copia vieja.
Para pisarlo igual: `python tools/exportar_planilla.py planilla.ods --forzar`.

## Carrera x Carrera

En Resultados, cada fecha muestra el mapa del circuito, la parrilla de salida y
el resultado, con el casco, el piloto y el equipo.

**Parrillas.** La planilla guarda cada clasificación simulada en la hoja
`Parrillas` (módulo de macros `Parrillas`, que la llena sola si SimulateQualy
llama a `GuardarParrillaSinAviso`). La parrilla va a la primera fecha de la
temporada que todavía no tiene resultados; si simulás de nuevo la misma fecha,
se reemplaza. El exportador la lee junto con los resultados, así que no hay
que hacer nada más: subí la planilla como siempre.

**Resultado.** Sale de la tabla de la temporada (las posiciones de esa fecha);
los abandonos van al final.

**Mapas.** Subí la imagen a `assets/mapas` con el código del circuito que usa
la planilla como nombre: `HOC.png`, `OSC.png`, `A1R.png`... Si un circuito
cambió de trazado, agregá el año desde el que vale: `HOC-2002.png`. Sirven
`.png`, `.jpg`, `.webp` y `.svg`. GitHub prepara la versión liviana
(`assets/circuitos`) y la lista `data/circuitos.json` en uno o dos minutos.
Si una fecha no tiene mapa, se muestra el nombre del circuito.

Una opción práctica: el contorno que trae cada pista de Assetto Corsa, en
`content/tracks/<pista>/ui/outline.png` (o `ui/<trazado>/outline.png` si la
pista tiene varios trazados).

## Simulaciones anteriores

`data/archivo/` guarda los datos de simulaciones anteriores tal como estaban
(resultados, textos y fichas). La página no los muestra.

## Cascos

Para agregar o cambiar el casco de un piloto:

1. Guardá la imagen con el nombre del piloto en minúsculas y con guiones, por
   ejemplo `federico-schuin.png` (sirve `.png`, `.jpg` o `.webp`).
2. En GitHub, entrá a la carpeta `assets/helmets`, tocá **Add file** y después
   **Upload files**, arrastrá la imagen y tocá **Commit changes**.

GitHub genera solo la versión liviana que usa la página (`assets/cascos`), en
uno o dos minutos. Si ya había una imagen con ese nombre, se reemplaza. Sirve
también para pilotos nuevos que aparecen en la planilla.

## Probar en tu computadora

Los navegadores no dejan leer los JSON abriendo el archivo con doble clic.
Desde la carpeta del repositorio:

```
python -m http.server
```

y abrí http://localhost:8000
