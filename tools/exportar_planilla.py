"""Exporta los resultados de la planilla Neo-FISA DTM (.ods) a los JSON de la página.

Uso (desde la carpeta del repositorio):
    python tools/exportar_planilla.py "ruta/a/Neo-FISA DTM.ods"

Qué hace:
  - Lee cada hoja cuyo nombre es un año (2000, 2001, ...).
  - Toma la lista de inscriptos (marca, auto, equipo, número, piloto) y la
    clasificación carrera por carrera (posiciones, Ret y puntos).
  - Si la planilla tiene la hoja "Parrillas" (la llena la macro GuardarParrilla),
    agrega la parrilla de salida de cada fecha.
  - Escribe data/seasons/AAAA.json y actualiza data/seasons/index.json.

No toca los textos escritos a mano (data/textos/AAAA.json) ni data/drivers.json.
Si un año del repositorio tiene más fechas corridas que la planilla, no lo pisa,
para no perder datos por usar una copia vieja. Para pisarlo igual: --forzar.

Solo usa la biblioteca estándar de Python: no hay que instalar nada.
"""
import json, os, re, sys, zipfile, unicodedata
import xml.etree.ElementTree as ET

T = '{urn:oasis:names:tc:opendocument:xmlns:table:1.0}'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'seasons')


def grid(table, maxc=60, maxr=200):
    rows = []
    for row in table.iter(T + 'table-row'):
        rep_rows = int(row.get(T + 'number-rows-repeated', '1'))
        cells = []
        for c in row:
            if not c.tag.endswith('table-cell'):
                continue
            txt = '\n'.join(''.join(p.itertext()) for p in c).strip()
            rep = int(c.get(T + 'number-columns-repeated', '1'))
            cells += [txt] * min(rep, maxc - len(cells))
            if len(cells) >= maxc:
                break
        for _ in range(min(rep_rows, 2)):
            rows.append(cells)
        if len(rows) >= maxr:
            break
    return rows


def es_bandera(ch):
    return 0x1F1E6 <= ord(ch) <= 0x1F1FF


def bandera_a_pais(s):
    letras = [chr(ord(ch) - 0x1F1E6 + 65) for ch in s if es_bandera(ch)]
    return ''.join(letras[:2]) or None


def separar_nombre(s):
    nombre = ''.join(ch for ch in s if not es_bandera(ch)).strip()
    return nombre, bandera_a_pais(s)


def slug(nombre):
    return re.sub(r'\s+', '-', nombre.strip().lower())


def celda(fila, i):
    return fila[i] if i < len(fila) else ''


def numero(v):
    return int(v) if re.fullmatch(r'\d+', v or '') else v


def temporada(rows, anio):
    h = next(i for i, r in enumerate(rows) if 'Pos' in r and 'Driver' in r)
    cab = rows[h]
    c_pos, c_piloto = cab.index('Pos'), cab.index('Driver')
    c_puntos = max(i for i, v in enumerate(cab) if v in ('Points', 'Puntos'))
    c_fechas = list(range(c_piloto + 1, c_puntos))
    banderas = rows[h + 1]
    fechas = [{'code': cab[c], 'country': bandera_a_pais(celda(banderas, c))} for c in c_fechas]

    ins = h + 1
    col = {k: rows[ins].index(k) for k in ('Manufacturer', 'Car', 'Entrant', 'No.', 'Driver', 'Rounds')}
    actual = {'Manufacturer': '', 'Car': '', 'Entrant': ''}
    inscriptos, tabla = [], []
    for r in rows[ins + 1:]:
        p = celda(r, col['Driver'])
        if p:
            for k in actual:
                if celda(r, col[k]):
                    actual[k] = celda(r, col[k])
            nombre, pais = separar_nombre(p)
            inscriptos.append({'id': slug(nombre), 'name': nombre, 'country': pais,
                               'number': numero(celda(r, col['No.'])), 'team': actual['Entrant'],
                               'manufacturer': actual['Manufacturer'], 'car': actual['Car'],
                               'rounds': celda(r, col['Rounds'])})
        p = celda(r, c_piloto)
        if p and re.fullmatch(r'\d+', celda(r, c_pos)):
            nombre, pais = separar_nombre(p)
            tabla.append({'pos': int(celda(r, c_pos)), 'id': slug(nombre), 'name': nombre, 'country': pais,
                          'results': [numero(celda(r, c)) for c in c_fechas],
                          'points': numero(celda(r, c_puntos))})
    corridas = sum(1 for i in range(len(fechas))
                   if any(isinstance(d['results'][i], int) or d['results'][i] in ('Ret', 'DNS', 'DSQ') for d in tabla))
    if corridas == 0:  # temporada sin empezar: el orden de la tabla no significa nada
        for d in tabla:
            d['points'] = 0
    return {'year': anio, 'rounds': fechas, 'roundsPlayed': corridas, 'entries': inscriptos, 'standings': tabla}


def parrillas(raiz):
    """Hoja Parrillas: Año | Fecha | Circuito | Pos | Piloto | Equipo.
    Devuelve {año: {fecha: [ {pos, id, name, country, team}, ... ]}}."""
    hoja = next((t for t in raiz.iter(T + 'table') if t.get(T + 'name') == 'Parrillas'), None)
    if hoja is None:
        return {}
    out = {}
    for r in grid(hoja, maxc=6, maxr=5000)[1:]:
        anio, fecha, pos, piloto = celda(r, 0), celda(r, 1), celda(r, 3), celda(r, 4)
        if not (re.fullmatch(r'\d{4}', anio) and re.fullmatch(r'\d+', fecha) and re.fullmatch(r'\d+', pos) and piloto):
            continue
        nombre, pais = separar_nombre(piloto)
        fila = {'pos': int(pos), 'id': slug(nombre), 'name': nombre, 'country': pais, 'team': celda(r, 5)}
        out.setdefault(int(anio), {}).setdefault(int(fecha), []).append(fila)
    for fechas in out.values():
        for lista in fechas.values():
            lista.sort(key=lambda d: d['pos'])
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    forzar = '--forzar' in sys.argv
    if not args:
        print(__doc__)
        sys.exit(1)
    raiz = ET.fromstring(zipfile.ZipFile(args[0]).read('content.xml'))
    os.makedirs(OUT, exist_ok=True)
    grillas = parrillas(raiz)
    for t in raiz.iter(T + 'table'):
        nombre = t.get(T + 'name') or ''
        if not re.fullmatch(r'\d{4}', nombre):
            continue
        try:
            s = temporada(grid(t), int(nombre))
        except (StopIteration, ValueError):
            print(f'{nombre}: no encontré la tabla, la salteo')
            continue
        if not any(d['id'] for d in s['standings']) and not s['entries']:
            print(f'{nombre}: sin pilotos cargados, la salteo')
            continue
        # Parrilla de cada fecha (None si no se guardó)
        g = grillas.get(int(nombre), {})
        s['grids'] = [g.get(i + 1) for i in range(len(s['rounds']))]
        destino = os.path.join(OUT, f'{nombre}.json')
        if os.path.exists(destino) and not forzar:
            previo = json.load(open(destino, encoding='utf-8'))
            if previo.get('roundsPlayed', 0) > s['roundsPlayed']:
                print(f'{nombre}: el repositorio tiene {previo["roundsPlayed"]} fechas y la planilla {s["roundsPlayed"]}; no lo piso (usá --forzar)')
                continue
        with open(destino, 'w', encoding='utf-8') as f:
            json.dump(s, f, ensure_ascii=False, indent=1)
        con_grilla = sum(1 for x in s['grids'] if x)
        print(f'{nombre}: {len(s["standings"])} pilotos, {s["roundsPlayed"]} de {len(s["rounds"])} fechas, {con_grilla} parrillas')
    anios = sorted(int(f[:4]) for f in os.listdir(OUT) if re.fullmatch(r'\d{4}\.json', f))
    with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8') as f:
        json.dump(anios, f)
    print('Temporadas en la página:', ', '.join(map(str, anios)))


if __name__ == '__main__':
    main()
