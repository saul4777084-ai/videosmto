#!/usr/bin/env python3
"""Texturas de alta calidad para el motor de mapas «Tierra» (src/comun/Tierra.tsx).

Para cada región (en mosaicos Web Mercator) genera en public/mapas/:
  <region>_alt.png       R,G = altura "rellena" + 32768 (m, 16 bits)  ·  B = máscara de tierra actual (0..255)
                         La altura rellena es la cota a la que el mar inunda ese punto llegando desde el océano
                         (priority-flood): una depresión tras una montaña no se inunda hasta que el mar la supera.
  <region>_satelite.jpg  color Blue Marble (NASA) con el relieve sombreado encima; océano con batimetría
  <region>_relieve.jpg   colores de atlas físico (tintas hipsométricas) con sombreado
y public/mapas/nubes.jpg (nubes del mundo, equirectangular, en gris).

Datos:
  · alturas y batimetría: AWS Terrain Tiles (terrarium), s3.amazonaws.com/elevation-tiles-prod
  · color: NASA Blue Marble (paquete npm three-globe, example/img/earth-blue-marble.jpg); en las regiones con
    zoom >= 6, satélite real Sentinel-2 sin nubes a 10 m (ESA WorldCover 2021, esa-worldcover-s2 en Amazon S3)
  · costas: Natural Earth land-10m (paquete world-atlas)

Uso: python3 scripts/texturas_mapa.py [region ...]     (sin argumentos: todas)
"""
import io
import json
import math
import os
import subprocess
import sys
import tarfile
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from skimage.morphology import reconstruction

Image.MAX_IMAGE_PIXELS = None
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.expanduser("~/.cache/becario-reels/terrarium")
SALIDA = os.path.join(RAIZ, "public", "mapas")
META = os.path.join(RAIZ, "src", "comun", "tierra_fuentes.json")

# nombre: (zoom, x0, y0, columnas, filas) en mosaicos de 256 px
REGIONES = {
    "mundo": (4, 0, 0, 16, 16),
    "europa": (6, 28, 17, 11, 10),  # Atlántico a Turquía, del norte de África a Escandinavia
    "asia": (5, 16, 8, 14, 9),  # de Europa del Este a Corea y Japón
    "america_norte": (6, 14, 22, 8, 10),  # golfo de México, Florida y el Caribe
    "sudamerica": (6, 16, 29, 11, 12),  # Amazonas y Río de la Plata
    "mexico": (8, 56, 112, 5, 4),  # centro de México: Veracruz, Tlaxcala, volcanes y valle de México
    "valle": (10, 228, 454, 4, 4),  # valle de México (lago de Texcoco, Tenochtitlan), con mucho detalle
    "panama": (9, 140, 241, 5, 4),  # istmo de Panamá: canal, lago Gatún, Colón y Balboa
    "sumbawa": (7, 102, 65, 8, 4),  # Java oriental, Bali, Lombok, Sumbawa (volcán Tambora) y Flores
    "napoles": (10, 550, 381, 5, 6),  # golfo de Nápoles: Vesubio, Pompeya, Herculano, Miseno
    "terranova": (6, 21, 21, 3, 4),  # Terranova y los Grandes Bancos (naufragio del Titanic)
    "chernobil": (10, 594, 337, 7, 10),  # Chernóbil, Pripiat y Kiev (zona de exclusión)
    "berlin": (11, 1096, 667, 8, 10),  # Berlín: el muro alrededor del Berlín Occidental
    "malaca": (7, 97, 61, 5, 4),  # estrecho de Malaca: Sumatra, Malasia y Singapur
    "singapur": (11, 1612, 1014, 5, 5),  # isla de Singapur y su puerto
    "suiza": (8, 131, 88, 5, 4),  # Suiza y los Alpes
    "irlanda": (8, 120, 80, 5, 6),  # Irlanda y Dublín
    "luxemburgo": (10, 525, 344, 9, 11),  # Luxemburgo y las ciudades fronterizas de Francia, Bélgica y Alemania
    "esperance": (7, 106, 74, 4, 4),  # Skylab: Esperance, Balladonia y Rawlinna (Australia Occidental)
    "cheliabinsk": (8, 168, 75, 7, 11),  # meteorito de 2013: Cheliábinsk y el lago Chebarkul
    "yucatan": (8, 61, 109, 7, 7),  # cráter de Chicxulub, la península de Yucatán y el anillo de cenotes
    "hainan": (8, 204, 111, 5, 6),  # isla de Hainan: base de lanzamiento de Wenchang
    "eeuu": (6, 9, 21, 10, 7),  # Estados Unidos de California a Florida (reentrada del Columbia)
    "texas": (8, 58, 102, 6, 5),  # este de Texas y Luisiana: restos del Columbia (Nacogdoches, Hemphill)
    "tunguska": (8, 198, 71, 5, 5),  # río Podkamennaya Tunguska y Vanavara (explosión de 1908)
    "canada_norte": (6, 9, 11, 7, 12),  # Kosmos 954: del Gran Lago del Esclavo al lago Baker (Territorios del Noroeste)
    "kazajistan": (6, 40, 19, 10, 6),  # Baikonur: el mar de Aral, el Sir Daria y la estepa hasta Zhezkazgan
    "baikonur": (10, 689, 362, 8, 7),  # cosmódromo de Baikonur y la ciudad (antes Leninsk), junto al Sir Daria
    "nuevo_mexico": (8, 51, 101, 6, 4),  # Roswell: el rancho Foster (Corona), Alamogordo, White Sands y El Paso
    "area51": (9, 90, 198, 4, 4),  # Área 51: Groom Lake, Rachel y Las Vegas (Nevada)
    "alemania": (8, 134, 81, 5, 5),  # Paperclip: Peenemünde (Usedom), Nordhausen (Mittelwerk) y Berlín
    "cuba": (8, 67, 108, 9, 6),  # Cuba entera, Cayo Hueso y Miami: Bahía de Cochinos, Mariel, Guantánamo, Sierra Maestra
    "canaveral": (9, 139, 211, 5, 5),  # Cabo Cañaveral y el Centro Espacial Kennedy (Florida), de Orlando al Atlántico
    "golfo_mx": (8, 56, 106, 6, 5),  # sur de Texas y Tamaulipas: Corpus Christi, Brownsville, Matamoros y el golfo
    "starbase": (10, 233, 433, 5, 5),  # Starbase (Boca Chica), Brownsville, Matamoros, Port Isabel y Playa Bagdad
    "bocachica": (13, 1881, 3481, 6, 5),  # primer plano de Starbase: rampa de lanzamiento, el pueblo y la desembocadura del río Bravo
}


# ---------- descargas ----------

def mosaico(z, x, y):
    ruta = os.path.join(CACHE, str(z), str(x), f"{y}.png")
    if not os.path.exists(ruta):
        os.makedirs(os.path.dirname(ruta), exist_ok=True)
        url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
        for intento in range(4):
            try:
                datos = urllib.request.urlopen(url, timeout=60).read()
                break
            except Exception:
                if intento == 3:
                    raise
        with open(ruta, "wb") as f:
            f.write(datos)
    a = np.asarray(Image.open(ruta).convert("RGB"), dtype=np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def alturas(z, x0, y0, nx, ny):
    out = np.zeros((ny * 256, nx * 256), np.float32)
    trabajos = [(i, j) for j in range(ny) for i in range(nx)]
    with ThreadPoolExecutor(16) as ex:
        for (i, j), t in zip(trabajos, ex.map(lambda ij: mosaico(z, (x0 + ij[0]) % 2**z, y0 + ij[1]), trabajos)):
            out[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = t
    return out


def texturas_npm():
    """Blue Marble y nubes del paquete three-globe (se baja con npm pack una sola vez)."""
    dest = os.path.expanduser("~/.cache/becario-reels/three-globe")
    bm = os.path.join(dest, "earth-blue-marble.jpg")
    if not os.path.exists(bm):
        os.makedirs(dest, exist_ok=True)
        nombre = subprocess.check_output(["npm", "pack", "three-globe@2.45.6", "--silent"], cwd=dest, text=True).strip().splitlines()[-1]
        with tarfile.open(os.path.join(dest, nombre)) as t:
            for m in ("package/example/img/earth-blue-marble.jpg", "package/example/clouds/clouds.png"):
                with open(os.path.join(dest, os.path.basename(m)), "wb") as f:
                    f.write(t.extractfile(m).read())
    return bm, os.path.join(dest, "clouds.png")


# ---------- geometría ----------

def lat_de_fila(z, y0, filas):
    """latitud del centro de cada fila de píxeles (Web Mercator)."""
    py = (y0 * 256 + np.arange(filas) + 0.5) / (256 * 2**z)
    return np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * py))))


def lon_de_columna(z, x0, cols):
    px = (x0 * 256 + np.arange(cols) + 0.5) / (256 * 2**z)
    return px * 360 - 180


def mascara_tierra(z, x0, y0, nx, ny, sobre=3):
    """Natural Earth land-10m rasterizada (con antialias por sobremuestreo)."""
    geo = json.loads(
        subprocess.check_output(
            ["node", "-e", "const t=require('topojson-client');const m=require('world-atlas/land-10m.json');process.stdout.write(JSON.stringify(t.feature(m,m.objects.land)))"],
            cwd=RAIZ,
        )
    )
    W, H = nx * 256 * sobre, ny * 256 * sobre
    img = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(img)
    n = 256 * 2**z * sobre

    def a_pixel(anillo):
        pts = []
        for lon, lat in anillo:
            lat = max(-85.05, min(85.05, lat))
            x = (lon + 180) / 360 * n - x0 * 256 * sobre
            y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - y0 * 256 * sobre
            pts.append((x, y))
        return pts

    geom = geo["features"][0]["geometry"]
    polis = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    def desenrollar(anillo):
        """quita los saltos de 180 a -180 (cruces del antimeridiano); la Antártida (llega al polo) se deja igual."""
        if min(lat for _, lat in anillo) < -89:
            return [anillo]
        out = [list(anillo[0])]
        for lon, lat in anillo[1:]:
            prev = out[-1][0]
            while lon - prev > 180:
                lon -= 360
            while lon - prev < -180:
                lon += 360
            out.append([lon, lat])
        return [[(lon + k, lat) for lon, lat in out] for k in (-360, 0, 360)]

    for poli in polis:
        for copia in desenrollar(poli[0]):
            d.polygon(a_pixel(copia), fill=255)
        for hueco in poli[1:]:
            for copia in desenrollar(hueco):
                d.polygon(a_pixel(copia), fill=0)
    return np.asarray(img.resize((nx * 256, ny * 256), Image.BOX), dtype=np.float32) / 255


def sombreado(alt, z, y0, exageracion):
    """sombreado multidireccional (luz principal desde el noroeste) de 0 a ~1.2."""
    filas = alt.shape[0]
    lat = lat_de_fila(z, y0, filas)
    paso = 40075016.0 / (256 * 2**z) * np.cos(np.radians(lat))  # metros por píxel en cada fila
    gy, gx = np.gradient(alt)
    gx = gx / paso[:, None] * exageracion
    gy = gy / paso[:, None] * exageracion
    pendiente = np.arctan(np.hypot(gx, gy))
    aspecto = np.arctan2(-gx, gy)
    total = np.zeros_like(alt)
    for az, peso in ((315, 0.6), (270, 0.2), (0, 0.2)):
        az = math.radians(az)
        alti = math.radians(42)
        total += peso * (math.sin(alti) * np.cos(pendiente) + math.cos(alti) * np.sin(pendiente) * np.cos(az - aspecto - math.pi / 2))
    return np.clip(total / math.sin(math.radians(42)), 0, 1.4)


def paleta(valores, paradas):
    xs = np.array([p[0] for p in paradas], np.float32)
    out = np.zeros(valores.shape + (3,), np.float32)
    for c in range(3):
        out[..., c] = np.interp(valores, xs, np.array([p[1][c] for p in paradas], np.float32))
    return out


# Mismo agua que en src/comun/Tierra.tsx (AGUA): profundidad en metros
AGUA = [(0, (120, 205, 220)), (25, (66, 170, 208)), (200, (38, 124, 184)), (1000, (24, 88, 158)), (3000, (14, 58, 122)), (6000, (8, 34, 84))]
# Estilo "satelite", más oscuro (lo pidió el usuario): mar más profundo y tierra algo más apagada
AGUA_SAT = [(0, (48, 112, 138)), (25, (34, 94, 130)), (200, (22, 72, 118)), (1000, (14, 52, 100)), (3000, (8, 34, 78)), (6000, (5, 20, 52))]
OSCURO = 0.8  # brillo de la tierra
OSCURO_GAMMA = 1.18  # >1: medios tonos más oscuros (más contraste)
RODILLA = 120  # por encima de este brillo, los claros suben solo a la mitad
# Estilo "mapa" (como los vídeos de mapas virales): océano azul petróleo oscuro y casi uniforme
# Mismo agua que AGUA_MAPA en src/comun/Tierra.tsx
AGUA_MAPA = [(0, (44, 88, 100)), (30, (32, 74, 90)), (200, (25, 62, 81)), (1000, (21, 53, 73)), (3000, (18, 45, 65)), (6000, (13, 34, 52))]
TIERRA_ATLAS = [
    (-50, (113, 153, 93)), (0, (113, 153, 93)), (100, (132, 166, 102)), (300, (170, 180, 118)), (600, (201, 190, 135)),
    (1000, (205, 172, 124)), (1600, (184, 146, 108)), (2500, (158, 128, 104)), (3600, (146, 128, 118)), (4600, (214, 214, 220)), (5600, (246, 246, 250)),
]


# ---------- satélite real: Sentinel-2 sin nubes (ESA WorldCover 2021, mosaico anual a 10 m) ----------
# Teselas de 1° en COG con versiones reducidas dentro (1/2 … 1/16): se lee solo la resolución que hace falta.
# Se usa en las regiones con zoom >= S2_DESDE_ZOOM; el mundo y Asia siguen con la Blue Marble (a esa escala basta).
S2_URL = "https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com"
S2_DESDE_ZOOM = 6
S2_CACHE = os.path.expanduser("~/.cache/becario-reels/s2")


def s2_lista():
    """nombres de las teselas que existen (solo hay tierra), p. ej. {'N09W080', ...}; se guarda en caché."""
    ruta = os.path.join(S2_CACHE, "lista.json")
    if os.path.exists(ruta):
        return set(json.load(open(ruta)))
    import re
    import xml.etree.ElementTree as ET

    nombres, token = [], None
    while True:
        url = f"{S2_URL}/?list-type=2&max-keys=1000&prefix=rgbnir/2021/"
        if token:
            url += "&continuation-token=" + urllib.parse.quote(token)
        raiz = ET.fromstring(urllib.request.urlopen(url, timeout=120).read())
        ns = {"s": raiz.tag.split("}")[0][1:]}
        for k in raiz.findall("s:Contents/s:Key", ns):
            m = re.search(r"_([NS]\d\d[EW]\d\d\d)_S2RGBNIR\.tif$", k.text)
            if m:
                nombres.append(m.group(1))
        t = raiz.find("s:NextContinuationToken", ns)
        if t is None:
            break
        token = t.text
    os.makedirs(S2_CACHE, exist_ok=True)
    json.dump(sorted(nombres), open(ruta, "w"))
    return set(nombres)


def s2_nombre(lat0, lon0):
    """tesela cuya esquina inferior izquierda es (lat0, lon0), en grados enteros."""
    return f"{'N' if lat0 >= 0 else 'S'}{abs(lat0):02d}{'E' if lon0 >= 0 else 'W'}{abs(lon0):03d}"


def s2_color(refl):
    """reflectancia (0..1, bandas R,G,B) a color natural: sin neblina, curva suave y algo más de saturación."""
    x = np.clip(refl - np.array([0.008, 0.016, 0.03], np.float32), 0, None) * 4.2
    x = 1 - np.exp(-1.6 * x)
    g = x.mean(-1, keepdims=True)
    return np.clip(g + (x - g) * 1.35, 0, 1)


def s2_tesela(nombre, R):
    """una tesela de 1° a R píxeles por grado: RGBA uint8 (A = hay dato). En caché."""
    ruta = os.path.join(S2_CACHE, str(R), nombre + ".png")
    if os.path.exists(ruta):
        return np.asarray(Image.open(ruta))
    import rasterio
    from rasterio.enums import Resampling

    os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
    os.environ.setdefault("CPL_VSIL_CURL_ALLOWED_EXTENSIONS", ".tif")
    url = f"/vsicurl/{S2_URL}/rgbnir/2021/{nombre[:3]}/ESA_WorldCover_10m_2021_v200_{nombre}_S2RGBNIR.tif"
    for intento in range(4):
        try:
            with rasterio.open(url) as d:
                a = d.read([1, 2, 3], out_shape=(3, R, R), resampling=Resampling.average).astype(np.float32)
            break
        except Exception:
            if intento == 3:
                raise
    valido = (a.min(0) > 0).astype(np.uint8) * 255
    rgb = (s2_color(a.transpose(1, 2, 0) / 10000.0) * 255).astype(np.uint8)
    out = np.dstack([rgb, valido])
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    Image.fromarray(out, "RGBA").save(ruta)
    return out


def s2_en(z, x0, y0, nx, ny):
    """Sentinel-2 reproyectado a la región Mercator: (color 0..255 float, máscara 0..1 de dónde hay dato)."""
    lon = lon_de_columna(z, x0, nx * 256)
    lat = lat_de_fila(z, y0, ny * 256)
    dlon = 360 / (256 * 2**z)
    lat_max = min(80.0, float(np.abs(lat).max()))
    tope = 6000 if z >= 12 else 1500  # primeros planos (zoom 12+): más resolución, la región es pequeña
    R = int(min(tope, math.ceil(1.2 / (dlon * math.cos(math.radians(lat_max))))))
    la0, la1 = int(math.floor(lat.min())), int(math.ceil(lat.max()))
    lo0, lo1 = int(math.floor(lon.min())), int(math.ceil(lon.max()))
    lista = s2_lista()
    piezas = [(la, lo) for la in range(la0, la1) for lo in range(lo0, lo1) if s2_nombre(la, lo) in lista]
    print(f"  Sentinel-2: {len(piezas)} teselas a {R} px/grado", flush=True)
    mos = np.zeros(((la1 - la0) * R, (lo1 - lo0) * R, 4), np.uint8)
    hechas = 0
    with ThreadPoolExecutor(8) as ex:
        for (la, lo), t in zip(piezas, ex.map(lambda p: s2_tesela(s2_nombre(*p), R), piezas)):
            fila = (la1 - 1 - la) * R
            col = (lo - lo0) * R
            mos[fila:fila + R, col:col + R] = t
            hechas += 1
            if hechas % 200 == 0:
                print(f"    {hechas}/{len(piezas)}", flush=True)
    # muestreo bilineal (mosaico equirectangular, origen en la esquina noroeste)
    H, W = mos.shape[:2]
    fx = np.clip((lon - lo0) * R - 0.5, 0, W - 1.001)
    fy = np.clip((la1 - lat) * R - 0.5, 0, H - 1.001)
    xi, yi = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = (fx - xi)[None, :, None], (fy - yi)[:, None, None]
    m = mos.astype(np.float32)
    a, b = m[yi][:, xi], m[yi][:, xi + 1]
    c, d = m[yi + 1][:, xi], m[yi + 1][:, xi + 1]
    v = (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty
    alfa = v[..., 3:4] / 255
    color = v[..., :3] / np.maximum(alfa, 1e-3)  # sin el oscurecimiento del borde de la costa
    return np.clip(color, 0, 255), alfa[..., 0]


def blue_marble_en(bm, z, x0, y0, nx, ny):
    """reproyecta la Blue Marble (equirectangular) a la región Mercator, con interpolación bilineal."""
    W, H = bm.shape[1], bm.shape[0]
    lon = lon_de_columna(z, x0, nx * 256)
    lat = lat_de_fila(z, y0, ny * 256)
    fx = ((lon + 180) / 360 * W - 0.5) % W
    fy = np.clip((90 - lat) / 180 * H - 0.5, 0, H - 1.001)
    x0i = np.floor(fx).astype(int)
    y0i = np.floor(fy).astype(int)
    tx = (fx - x0i)[None, :, None]
    ty = (fy - y0i)[:, None, None]
    x1i = (x0i + 1) % W
    a = bm[y0i][:, x0i]
    b = bm[y0i][:, x1i]
    c = bm[y0i + 1][:, x0i]
    d = bm[y0i + 1][:, x1i]
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


def hacer_region(nombre, bm):
    z, x0, y0, nx, ny = REGIONES[nombre]
    print(f"· {nombre}: zoom {z}, {nx}×{ny} mosaicos ({nx*256}×{ny*256} px)", flush=True)
    alt = alturas(z, x0, y0, nx, ny)
    tierra = mascara_tierra(z, x0, y0, nx, ny)
    # la Antártida por debajo de -78° es tierra (la proyección corta en -85° y las costas del polo no cuentan)
    lat = lat_de_fila(z, y0, ny * 256)
    tierra[lat < -78] = np.maximum(tierra[lat < -78], (alt[lat < -78] > 0).astype(np.float32))
    es_tierra = tierra > 0.5

    # océano siempre por debajo de 0 y tierra con su altura; luego priority-flood desde el océano
    alt_mar = np.where(es_tierra, alt, np.minimum(alt, -1))
    semilla = np.where(es_tierra, alt_mar.max(), alt_mar)
    rellena = reconstruction(semilla, alt_mar, method="erosion").astype(np.float32)
    print("  inundación calculada", flush=True)

    v = np.clip(np.round(rellena + 32768), 0, 65535).astype(np.uint32)
    png = np.stack([(v >> 8).astype(np.uint8), (v & 255).astype(np.uint8), np.round(tierra * 255).astype(np.uint8)], -1)
    Image.fromarray(png, "RGB").save(os.path.join(SALIDA, f"{nombre}_alt.png"), optimize=True)

    exa = 3.2 * 2 ** ((8 - z) / 2)
    hs_t = sombreado(alt, z, y0, exa)
    hs_m = sombreado(np.minimum(alt, 0), z, y0, exa * 0.35)
    luz_t = (0.5 + 0.62 * hs_t)[..., None]
    luz_m = (0.72 + 0.32 * hs_m)[..., None]
    agua = paleta(np.maximum(-alt_mar, 0), AGUA) * luz_m
    m = tierra[..., None]

    # satélite: Blue Marble con el relieve sombreado y un poco más de saturación
    sat = blue_marble_en(bm, z, x0, y0, nx, ny)
    gris = sat.mean(-1, keepdims=True)
    sat = np.clip(gris + (sat - gris) * 1.18, 0, 255)
    sat_t = np.clip(sat * 1.08 * luz_t, 0, 255)
    # hielo (Blue Marble muy blanca y sin color): en el mar son plataformas de hielo, no agua
    hielo = np.clip((gris[..., 0] - 175) / 45, 0, 1) * np.clip(1 - (sat.max(-1) - sat.min(-1)) / 40, 0, 1)
    s2 = None
    if z >= S2_DESDE_ZOOM:
        # satélite real (Sentinel-2) donde haya dato; la imagen ya trae sus sombras, así que el relieve se suaviza
        s2, s2_va = s2_en(z, x0, y0, nx, ny)
        s2_va = s2_va[..., None]
        luz_s2 = (0.74 + 0.36 * hs_t)[..., None]
        sat_t = np.clip(s2 * luz_s2, 0, 255) * s2_va + sat_t * (1 - s2_va)
    hielo_mar = (hielo * (1 - tierra) * (np.abs(lat) > 55)[:, None])[..., None]
    # el usuario lo quiere algo más oscuro: mar más profundo y tierra un poco más apagada y con más contraste
    agua_sat = paleta(np.maximum(-alt_mar, 0), AGUA_SAT) * luz_m
    mar_sat = agua_sat * (1 - hielo_mar) + np.clip(sat * 0.9 * luz_t, 0, 255) * hielo_mar
    sat_osc = 255 * (np.clip(sat_t, 0, 255) / 255) ** OSCURO_GAMMA * OSCURO
    # los claros (desiertos, nieve) se comprimen para que no deslumbren
    lum = sat_osc.mean(-1, keepdims=True)
    sat_osc = sat_osc * np.where(lum > RODILLA, (RODILLA + (lum - RODILLA) * 0.55) / np.maximum(lum, 1), 1)
    Image.fromarray(np.clip(sat_osc * m + mar_sat * (1 - m), 0, 255).astype(np.uint8)).save(os.path.join(SALIDA, f"{nombre}_satelite.jpg"), quality=92)

    # atlas físico: tintas hipsométricas (el hielo de verdad sale blanco gracias a la Blue Marble)
    atlas = paleta(alt, TIERRA_ATLAS)
    atlas = atlas * (1 - hielo[..., None]) + np.array([240, 244, 250], np.float32) * hielo[..., None]
    atlas_t = np.clip(atlas * luz_t, 0, 255)
    mar_atlas = agua * (1 - hielo_mar) + np.clip(np.array([240, 244, 250], np.float32) * luz_t, 0, 255) * hielo_mar
    Image.fromarray(np.clip(atlas_t * m + mar_atlas * (1 - m), 0, 255).astype(np.uint8)).save(os.path.join(SALIDA, f"{nombre}_relieve.jpg"), quality=92)
    # mapa: satélite más oscuro y saturado, relieve marcado y mar oscuro (estilo de los vídeos de mapas virales)
    hs_mapa = sombreado(alt, z, y0, exa * 1.25)
    luz_mapa = (0.4 + 0.72 * hs_mapa)[..., None]
    bruto = blue_marble_en(bm, z, x0, y0, nx, ny)
    if s2 is not None:
        bruto = s2 * s2_va + bruto * (1 - s2_va)
    g2 = bruto.mean(-1, keepdims=True)
    mapa_t = np.clip((g2 + (bruto - g2) * 1.28) * 0.86 * luz_mapa, 0, 255)
    agua_mapa = paleta(np.maximum(-alt_mar, 0), AGUA_MAPA) * (0.86 + 0.18 * hs_m)[..., None]
    mar_mapa = agua_mapa * (1 - hielo_mar) + np.clip(bruto * 0.95 * luz_t, 0, 255) * hielo_mar
    Image.fromarray(np.clip(mapa_t * m + mar_mapa * (1 - m), 0, 255).astype(np.uint8)).save(os.path.join(SALIDA, f"{nombre}_mapa.jpg"), quality=92)
    # dibujo: el mapa "dibujado" de Napoleón, Colón y Vuelta al mundo (tierra verde con textura, mar azul liso)
    rng = np.random.default_rng(3)
    ruido = rng.standard_normal((ny * 256 // 4 + 1, nx * 256 // 4 + 1)).astype(np.float32)
    ruido = np.asarray(Image.fromarray(ruido).resize((nx * 256, ny * 256), Image.BICUBIC))
    luz_dib = (0.78 + 0.22 * hs_t + 0.07 * ruido)[..., None]
    verde = np.array([104, 148, 64], np.float32)
    # solo el hielo de verdad (Groenlandia y la Antártida): la nieve de invierno de Siberia o Canadá no
    lon = lon_de_columna(z, x0, nx * 256)
    casquete = (lat[:, None] < -60) | ((lat[:, None] > 59) & (lon[None, :] > -75) & (lon[None, :] < -10))
    hielo_d = (hielo * casquete)[..., None]
    tierra_dib = np.clip((verde * (1 - hielo_d) + np.array([236, 240, 244], np.float32) * hielo_d) * luz_dib, 0, 255)
    prof = np.clip(np.maximum(-alt_mar, 0) / 5000, 0, 1)[..., None] * 0.55
    mar_dib = np.array([34, 116, 172], np.float32) * (1 - prof) + np.array([16, 72, 128], np.float32) * prof
    mar_dib = mar_dib * (1 - hielo_mar) + np.array([236, 240, 244], np.float32) * hielo_mar
    Image.fromarray(np.clip(tierra_dib * m + mar_dib * (1 - m), 0, 255).astype(np.uint8)).save(os.path.join(SALIDA, f"{nombre}_dibujo.jpg"), quality=92)
    print("  texturas guardadas", flush=True)
    return {"z": z, "x0": x0, "y0": y0, "ancho": nx * 256, "alto": ny * 256}


def main():
    os.makedirs(SALIDA, exist_ok=True)
    bm_ruta, nubes_ruta = texturas_npm()
    bm = np.asarray(Image.open(bm_ruta).convert("RGB"), dtype=np.float32)
    nubes = os.path.join(SALIDA, "nubes.jpg")
    if not os.path.exists(nubes):
        n = Image.open(nubes_ruta).convert("RGBA")
        a = np.asarray(n, dtype=np.float32)
        gris = (a[..., 3] / 255) * (a[..., :3].mean(-1) / 255)
        Image.fromarray(np.clip(gris * 255, 0, 255).astype(np.uint8), "L").save(nubes, quality=90)
    meta = json.load(open(META)) if os.path.exists(META) else {}
    for nombre in sys.argv[1:] or list(REGIONES):
        meta[nombre] = hacer_region(nombre, bm)
    with open(META, "w") as f:
        json.dump(meta, f, indent=1)
    print("LISTO")


if __name__ == "__main__":
    main()
