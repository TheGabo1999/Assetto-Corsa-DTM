"""Genera versiones livianas (WebP) de los cascos para la página.

Uso:  python tools/optimizar_cascos.py
Necesita Pillow (pip install pillow). Lee el casco de cada piloto de
data/drivers.json y escribe assets/cascos/<id>.webp (96 px) y
assets/cascos/grande/<id>.webp (320 px). Correlo cuando agregues un casco nuevo.
"""
import json, os, unicodedata
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def ascii_id(i):
    return unicodedata.normalize('NFKD', i).encode('ascii', 'ignore').decode()

for d in json.load(open(os.path.join(RAIZ, 'data', 'drivers.json'), encoding='utf-8'))['drivers']:
    origen = os.path.join(RAIZ, d['helmet'])
    if not os.path.exists(origen):
        print('sin casco:', d['id'])
        continue
    im = Image.open(origen).convert('RGBA')
    for carpeta, lado in (('', 96), ('grande', 320)):
        copia = im.copy()
        copia.thumbnail((lado, lado))
        copia.save(os.path.join(RAIZ, 'assets', 'cascos', carpeta, ascii_id(d['id']) + '.webp'), quality=85)
print('listo')
