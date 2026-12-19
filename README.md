# Neo-FISA DTM · Archivo histórico

Página con el histórico del campeonato Neo-FISA DTM, simulado en Assetto Corsa.

## Secciones

| Página | Qué muestra |
| --- | --- |
| `index.html` | Portada, campeones, cómo terminó la última temporada y la próxima |
| `seasons.html` | Relato de cada temporada, los autos, los equipos y los pilotos |
| `results.html` | Tabla carrera por carrera, pelea por el título, equipos y marcas, compañeros y ganadores por circuito |
| `drivers.html` | Todos los pilotos, con buscador |
| `pilot.html?id=...` | Ficha de cada piloto |
| `history.html` | Campeones año por año, récords y títulos |
| `stats.html` | Estadísticas históricas (mismo diseño que antes) |

## De dónde salen los datos

Cada cosa se carga **en un solo lugar**. Victorias, podios, puntos, carreras,
posiciones y récords se calculan solos a partir de la tabla de resultados.

| Archivo | Qué tiene | Cómo se actualiza |
| --- | --- | --- |
| `data/seasons/AAAA.json` | Fechas, inscriptos y resultados de cada carrera | Lo genera el exportador desde la planilla |
| `data/seasons/index.json` | Lista de temporadas que muestra la página | Lo genera el exportador |
| `data/textos/AAAA.json` | Textos escritos a mano: relato, autos, resúmenes de cada piloto, equipos con sus imágenes | A mano |
| `data/drivers.json` | Ficha de cada piloto: país, debut, casco, destacados, poles y vueltas rápidas por año | A mano |

En `data/drivers.json` los campos de victorias, podios, puntos, posición y
carreras ya no se usan: la página los calcula desde la tabla.

## Después de cada fecha

1. Cargá los resultados en la planilla, como siempre.
2. Desde la carpeta del repositorio:

   ```
   python tools/exportar_planilla.py "ruta/a/Neo-FISA DTM.ods"
   ```

3. Subí los cambios a GitHub.

El exportador no necesita instalar nada. Si un año del repositorio tiene más
fechas corridas que la planilla, no lo pisa (para no perder datos por usar una
copia vieja). Para pisarlo igual, agregá `--forzar`.

## Cascos

Las páginas usan versiones livianas en `assets/cascos/`. Cuando agregues un
casco nuevo en `assets/helmets/` y lo pongas en `data/drivers.json`, corré:

```
pip install pillow
python tools/optimizar_cascos.py
```

## Probar en tu computadora

Los navegadores no dejan leer los JSON abriendo el archivo con doble clic.
Desde la carpeta del repositorio:

```
python -m http.server
```

y abrí http://localhost:8000
