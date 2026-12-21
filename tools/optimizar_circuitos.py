"""Prepara los mapas de los circuitos que muestra la sección Carrera x Carrera.

GitHub lo corre solo cada vez que subís una imagen a assets/mapas
(ver .github/workflows/circuitos.yml). También se puede correr a mano:
    pip install pillow
    python tools/optimizar_circuitos.py

Nombre de cada imagen: el código del circuito que usa la planilla, por ejemplo
HOC.png, OSC.png o A1R.png. Si un circuito cambió de trazado, agregá el año:
HOC-2002.png se usa desde 2002 hasta el próximo año que tenga su propia imagen
(si no hay ninguna anterior, se usa también para los años previos), y HOC.png
queda para los años que no tengan una imagen con año.
Sirven .png, .jpg, .webp y .svg.

Escribe assets/circuitos/<nombre>.webp (o .svg) y data/circuitos.json, la lista
que lee la página.
"""
import json, os, re, shutil
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ORIGEN = os.path.join(RAIZ, 'assets', 'mapas')
SALIDA = os.path.join(RAIZ, 'assets', 'circuitos')
INDICE = os.path.join(RAIZ, 'data', 'circuitos.json')
NOMBRE = re.compile(r'^([A-Za-z0-9]{2,4})(?:-(\d{4}))?$')
LADO = 640

os.makedirs(SALIDA, exist_ok=True)
imagenes = {}   # código -> {año o 0: ruta}
for f in sorted(os.listdir(ORIGEN)):
    base, ext = os.path.splitext(f)
    m = NOMBRE.match(base)
    if not m or ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp', '.svg'):
        if not f.startswith('.') and f != 'LEEME.txt':
            print('Salteo (el nombre tiene que ser el código, como HOC.png o HOC-2002.png):', f)
        continue
    codigo, anio = m.group(1).upper(), int(m.group(2) or 0)
    nombre = codigo + (f'-{anio}' if anio else '')
    if ext.lower() == '.svg':
        destino = nombre + '.svg'
        shutil.copyfile(os.path.join(ORIGEN, f), os.path.join(SALIDA, destino))
    else:
        destino = nombre + '.webp'
        im = Image.open(os.path.join(ORIGEN, f)).convert('RGBA')
        im.thumbnail((LADO, LADO))
        im.save(os.path.join(SALIDA, destino), quality=90)
    imagenes.setdefault(codigo, {})[anio] = f'assets/circuitos/{destino}'

# La página busca primero CODIGO-AÑO y después CODIGO: se completa cada año
# de la lista de temporadas con la imagen que le corresponde.
anios = list(range(1984, 2031))
indice = {}
for codigo, porAnio in imagenes.items():
    if 0 in porAnio:
        indice[codigo] = porAnio[0]
    conAnio = sorted(a for a in porAnio if a)
    for a in anios:
        previos = [x for x in conAnio if x <= a]
        if previos:
            indice[f'{codigo}-{a}'] = porAnio[previos[-1]]
        elif conAnio and 0 not in porAnio:
            indice[f'{codigo}-{a}'] = porAnio[conAnio[0]]

with open(INDICE, 'w', encoding='utf-8') as fh:
    json.dump(dict(sorted(indice.items())), fh, ensure_ascii=False, indent=1)
print(f'Listo: {sum(len(v) for v in imagenes.values())} mapas de {len(imagenes)} circuitos.')
