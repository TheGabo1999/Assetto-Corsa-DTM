"""Genera las versiones livianas (WebP) de los cascos que usa la página.

GitHub lo corre solo cada vez que subís una imagen a assets/helmets
(ver .github/workflows/cascos.yml). También se puede correr a mano:
    pip install pillow
    python tools/optimizar_cascos.py

Cómo elige la imagen de cada piloto:
  1. Si en assets/helmets hay un archivo con el nombre del piloto en minúsculas
     y con guiones (por ejemplo federico-schuin.png), usa ese.
  2. Si no, usa el casco que figura en data/drivers.json.
Sirve también para pilotos nuevos que todavía no están en data/drivers.json.

Escribe assets/cascos/<piloto>.webp (96 px) y assets/cascos/grande/<piloto>.webp (320 px).
"""
import json, os, re, unicodedata
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CASCOS = os.path.join(RAIZ, 'assets', 'helmets')
SALIDA = os.path.join(RAIZ, 'assets', 'cascos')
EXT = ('.png', '.jpg', '.jpeg', '.webp')
NOMBRE_PILOTO = re.compile(r'^[a-zà-ÿñ]+(-[a-zà-ÿñ]+)+$')


def nfc(s):
    return unicodedata.normalize('NFC', s)


def ascii_id(i):
    return unicodedata.normalize('NFKD', i).encode('ascii', 'ignore').decode()


def guardar(origen, pid):
    im = Image.open(origen).convert('RGBA')
    for carpeta, lado in (('', 96), ('grande', 320)):
        os.makedirs(os.path.join(SALIDA, carpeta), exist_ok=True)
        copia = im.copy()
        copia.thumbnail((lado, lado))
        copia.save(os.path.join(SALIDA, carpeta, ascii_id(pid) + '.webp'), quality=85)


# Imágenes con el nombre del piloto (tienen prioridad)
por_nombre = {}
for f in os.listdir(CASCOS):
    base, ext = os.path.splitext(f)
    if ext.lower() in EXT and NOMBRE_PILOTO.match(nfc(base)):
        por_nombre[nfc(base)] = os.path.join(CASCOS, f)

fichas = json.load(open(os.path.join(RAIZ, 'data', 'drivers.json'), encoding='utf-8'))['drivers']
hechos = set()
for d in fichas:
    pid = nfc(d['id'])
    origen = por_nombre.get(pid) or (os.path.join(RAIZ, d['helmet']) if d.get('helmet') else None)
    if origen and os.path.exists(origen):
        guardar(origen, pid)
        hechos.add(pid)
    else:
        print('Sin casco:', pid)

for pid, origen in por_nombre.items():
    if pid not in hechos:
        guardar(origen, pid)
        hechos.add(pid)
        print('Casco de piloto nuevo:', pid)

print(f'Listo: {len(hechos)} cascos.')
