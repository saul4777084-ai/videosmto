"""Música y efectos de «Mordiscos espaciales», sintetizados y sincronizados con src/Bocados/episodio<N>.json.
Uso: python3 scripts/audio_bocados.py [N] [muelas]  →  public/bocados/audio<N>[-muelas].wav
Con «muelas» (src/Bocados/ReelMuelas.tsx) hay brazo mecánico en vez de ovni y mandíbula gigante entre personajes."""
import json, os, sys, wave
import numpy as np
from sintesis import SR, campanita, crujidos, fallo, filtro, golpe, mordisco, norm, rng, ruido, silbido, t_

RAIZ = os.path.join(os.path.dirname(__file__), "..")
N = sys.argv[1] if len(sys.argv) > 1 else "1"
MUELAS = "muelas" in sys.argv[2:]
D = json.load(open(f"{RAIZ}/src/Bocados/episodio{N}.json"))
P = D["pruebas"]
dur = [p["entra"] + p["aprieta"] + p["fin"] for p in P]
ini = np.concatenate([[0], np.cumsum(dur)]).astype(int)
fin_juego = int(ini[-1])
total = fin_juego + D["final"]
L = int(total / 30 * SR)
musica, efectos = np.zeros((L + SR * 2, 2)), np.zeros((L + SR * 2, 2))
midi = lambda n: 440 * 2 ** ((n - 69) / 12)


def pon(pista, x, f, vol, pan=0.0):
    i = max(0, int(f / 30 * SR))
    n = min(len(x), len(pista) - i)
    pista[i:i + n, 0] += x[:n] * vol * (1 - max(0, pan))
    pista[i:i + n, 1] += x[:n] * vol * (1 + min(0, pan))


# ---------- música: funk espacial a 120 (una negra = 15 fotogramas) ----------
def bajo(n, d=0.2):
    t = t_(d)
    fa = midi(n) * t
    x = (2 * (fa % 1) - 1) * 0.6 + np.sin(2 * np.pi * fa)
    return norm(filtro(x, "lowpass", 620)) * np.exp(-t * 7) * np.minimum(1, t / 0.004)


def pluck(n, d=0.22):
    t = t_(d)
    f = midi(n) * (1 + 0.004 * np.sin(2 * np.pi * 6 * t))
    fa = np.cumsum(f) / SR
    return norm(np.sign(np.sin(2 * np.pi * fa)) * 0.4 + np.sin(4 * np.pi * fa) * 0.5) * np.exp(-t * 15)


bombo = golpe(140, 46, 0.24)
palma = norm(filtro(ruido(0.14), "bandpass", [900, 4200])) * np.exp(-t_(0.14) * 32)
plato = norm(filtro(ruido(0.05), "highpass", 7500)) * np.exp(-t_(0.05) * 90)
personaje = lambda f: P[max(0, int(np.searchsorted(ini, f, "right")) - 1 if f < fin_juego else len(P) - 1)]["quien"]
orden = list(D["personajes"])
PATRON = [0, None, 0, 12, None, 10, 7, None, 0, None, 3, 5, None, 7, 10, None]  # semicorcheas de dos tiempos
MELO = [None, 12, None, None, 15, None, 12, None, None, 17, None, 15, None, None, 10, None]
ACORDES = [0, 0, 3, -2]
if N == "2":  # episodio 2: más saltarín y en mayor
    PATRON = [0, None, 7, None, 12, None, 7, 4, 0, None, 7, None, 9, None, 7, 5]
    MELO = [16, None, 19, None, None, 16, None, 12, None, 14, None, 16, None, 19, 21, None]
    ACORDES = [0, 5, -3, 7]
if N == "3":  # episodio 3: marcha cómica de circo
    PATRON = [0, None, None, None, 7, None, None, 7, 0, None, None, None, 7, None, 11, None]
    MELO = [12, None, 11, 12, 16, None, 12, None, 19, None, 18, 19, 16, None, 12, 7]
    ACORDES = [0, 7, 5, 0]
if N == "4":  # monstruos: menor, a paso de puntillas
    PATRON = [0, None, None, 3, None, None, 6, None, 0, None, None, 3, None, 6, 5, None]
    MELO = [12, None, 15, None, 18, None, 15, None, None, 13, None, 12, None, None, 11, 12]
    ACORDES = [0, 0, -4, -1]
if N == "5":  # granja: bajo de campo (tónica-quinta) y melodía de banjo
    PATRON = [0, None, None, None, 7, None, None, None, 0, None, None, None, 7, None, 9, 11]
    MELO = [12, 16, 19, 16, 24, 19, 16, 19, 12, 16, 21, 16, 19, 16, 14, 16]
    ACORDES = [0, 5, 7, 0]
if N == "6":  # fiesta: tumbao de cumbia
    PATRON = [0, None, None, None, None, None, 7, None, 12, None, None, None, None, None, 7, 4]
    MELO = [None, None, 12, 16, None, None, 19, 16, None, None, 12, 17, None, 19, None, 16]
    ACORDES = [0, 0, 5, 7]
paso = 3.75
for k in range(int(fin_juego / paso)):
    f = k * paso
    raiz = 33 + orden.index(personaje(f))  # sube un semitono con cada personaje
    acorde = ACORDES[(k // 32) % 4]
    q = k % 16
    if PATRON[q] is not None:
        pon(musica, bajo(raiz + acorde + PATRON[q]), f, 0.34)
    if MELO[q] is not None and (k // 16) % 2:
        pon(musica, pluck(raiz + 36 + acorde + MELO[q]), f, 0.075, 0.4 if q % 2 else -0.4)
    if k % 4 == 0:
        pon(musica, bombo, f, 0.42)
    if k % 8 == 4:
        pon(musica, palma, f, 0.17)
    if k % 2:
        pon(musica, plato, f, 0.05, 0.3)

# ---------- voces inventadas ----------
VOZ = {"astronauta": (190, (650, 1100, 2500)), "chimpance": (330, (800, 1500, 2900)), "marciano": (430, (500, 1900, 3300)), "robot": (150, (600, 1200, 2400)), "tiburon": (85, (380, 850, 1900)), "agujero": (48, (180, 420, 900)),
       "abuela": (270, (750, 1700, 2900)), "perro": (210, (620, 1250, 2500)), "unicornio": (380, (900, 1800, 3100)), "yeti": (100, (420, 900, 2000)), "trex": (62, (320, 760, 1800)), "sol": (58, (240, 560, 1200)),
       "vampiro": (165, (520, 1050, 2600)), "pirata": (120, (600, 1000, 2300)), "castor": (300, (560, 1800, 3000)), "gorila": (82, (460, 820, 1900)), "cocodrilo": (70, (360, 900, 2100)), "inodoro": (92, (260, 520, 1100)),
       "zombi": (105, (420, 780, 2000)), "momia": (130, (380, 900, 2200)), "bruja": (340, (820, 1700, 3200)), "frank": (78, (420, 760, 1700)), "lobo": (125, (420, 1100, 2400)), "calabaza": (66, (300, 640, 1500)),
       "gato": (420, (900, 1900, 3300)), "conejo": (460, (700, 2100, 3400)), "cabra": (260, (700, 1500, 2700)), "cerdo": (190, (480, 1300, 2500)), "toro": (74, (340, 700, 1700)), "lavadora": (110, (300, 900, 1600)),
       "payaso": (310, (760, 1600, 3000)), "chef": (175, (560, 1150, 2500)), "rey": (140, (520, 980, 2300)), "luchador": (115, (560, 1000, 2200)), "vikingo": (88, (480, 860, 2000)), "volcan": (46, (180, 420, 900))}


def voz(q, d, curva_tono, fuerza=1.0):
    t = t_(d)
    f0, forms = VOZ[q]
    f = f0 * np.interp(t / d, np.linspace(0, 1, len(curva_tono)), curva_tono) * (1 + 0.025 * np.sin(2 * np.pi * 7 * t))
    if q == "robot":
        f = f0 * np.round(f / f0 * 4) / 4
    fa = np.cumsum(f) / SR
    s = 2 * (fa % 1) - 1 + 0.12 * ruido(d)
    if q == "robot":
        s = np.sign(s) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 55 * t)))
    if q == "marciano":
        s *= 0.6 + 0.4 * np.sin(2 * np.pi * 24 * t)
    x = sum(filtro(s, "bandpass", [c * 0.8, c * 1.25]) / (k + 1) for k, c in enumerate(forms))
    env = np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.09)
    return norm(np.tanh(norm(x) * 1.8 * fuerza)) * env


MATERIAL = {"malvavisco": (220, 1500), "galleta": (1300, 7000), "casco": (900, 6500), "satelite": (1500, 9000), "meteorito": (300, 4200), "cohete": (500, 7500), "luna": (260, 3600), "saturno": (400, 5000),
            "dona": (240, 1800), "hueso": (1100, 6500), "telescopio": (1300, 8500), "rover": (700, 7500), "ovni": (900, 8500), "diamante": (3000, 12000), "marte": (260, 3800), "jupiter": (200, 2600),
            "hamburguesa": (260, 1900), "coco": (700, 4800), "tronco": (350, 3600), "ladrillo": (420, 5200), "candado": (1300, 9000), "yunque": (600, 7000), "caja": (500, 6500), "auto": (400, 7000),
            "paleta": (2200, 9000), "manzana": (900, 5200), "escoba": (900, 6000), "ataud": (350, 3600), "lapida": (380, 4600), "caldero": (500, 6000), "campana": (900, 8000), "castillo": (260, 4200),
            "zanahoria": (900, 5600), "maiz": (800, 5000), "bota": (240, 1900), "celular": (1600, 9500), "cubeta": (900, 8000), "sarten": (700, 7500), "bici": (1100, 9000), "tractor": (400, 7000),
            "taco": (1300, 7500), "sandia": (300, 2600), "balon": (240, 2000), "guitarra": (500, 5200), "tele": (900, 8500), "ancla": (600, 7000), "refri": (500, 7000), "barco": (350, 6500)}
METAL = {"casco", "satelite", "cohete", "telescopio", "rover", "ovni", "candado", "yunque", "caja", "auto", "caldero", "campana", "cubeta", "sarten", "bici", "tractor", "tele", "ancla", "refri", "barco"}
BLANDO = {"malvavisco", "dona", "hamburguesa", "bota", "sandia", "balon"}
GIGANTES = {"agujero", "sol", "inodoro", "calabaza", "lavadora", "volcan"}


def bocado(o):
    d = 0.6
    t = t_(d)
    a, b = MATERIAL[o]
    if o in BLANDO:  # blando: chof elástico
        x = np.sin(2 * np.pi * np.cumsum(300 - 330 * t) / SR) * np.exp(-t * 9) + 0.5 * norm(filtro(ruido(d), "lowpass", 900)) * np.exp(-t * 16)
        return norm(x)
    x = norm(filtro(ruido(d), "bandpass", [a, b])) * np.exp(-t * 14)
    k = crujidos(0.26, 95, 25, (a + b) / 2)
    x[: len(k)] += 0.8 * k[: len(x)]
    if o in METAL:
        x += sum(0.2 * np.sin(2 * np.pi * f * t) * np.exp(-t * 9) for f in (530, 890, 1430, 2310))
    if o == "diamante":  # tintineo de cristal
        for _ in range(22):
            i, tt = int(rng.random() * 0.4 * SR), t_(0.16)
            c = np.sin(2 * np.pi * (2800 + rng.random() * 5600) * tt) * np.exp(-tt * 34) * 0.26
            x[i:i + len(c)] += c[: len(x) - i]
    g = golpe(150, 45, 0.4)
    x[: len(g)] += 0.8 * g
    return norm(x)


def rayo(sube):  # rayo tractor del ovni
    t = t_(0.45)
    u = t / 0.45 if sube else 1 - t / 0.45
    f = 420 + 700 * u + 60 * np.sin(2 * np.pi * 17 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.45)


def brazo():  # pistón neumático que mete el objeto
    t = t_(0.4)
    aire = norm(filtro(ruido(0.4), "highpass", 2500)) * np.exp(-((t - 0.1) / 0.09) ** 2)
    motor = np.sign(np.sin(2 * np.pi * np.cumsum(90 + 260 * t) / SR)) * np.sin(np.pi * t / 0.4)
    x = 0.5 * aire + 0.35 * filtro(motor, "lowpass", 1100)
    c = golpe(420, 160, 0.09)
    x[-len(c):] += 0.6 * c
    return x


def mandibula():  # muelas gigantes que se cierran sobre la pantalla
    x = np.zeros(int(0.7 * SR))
    w = silbido(0.27)
    x[: len(w)] += 0.7 * w
    i = int(0.26 * SR)
    for g in (golpe(210, 48, 0.42), 0.8 * norm(crujidos(0.1, 160, 60, 2600)), 0.5 * norm(filtro(ruido(0.05), "bandpass", [1200, 5200]) * np.exp(-t_(0.05) * 90))):
        n = min(len(g), len(x) - i)
        x[i:i + n] += g[:n]
    return norm(x)


def tension(d, base):
    t = t_(d)
    f = base * 2 ** (1.6 * (t / d) ** 1.4)
    fa = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(fa) + 0.4 * np.sin(2 * fa) + 0.25 * np.sin(3 * fa)) * (0.25 + 0.75 * t / d) * np.minimum(1, (d - t) / 0.02) * (0.8 + 0.2 * np.sin(2 * np.pi * 13 * t))


def espiral(d):  # el agujero negro sorbe
    t = t_(d)
    f = 1300 * np.exp(-t / d * 2.7) * (1 + 0.12 * np.sin(2 * np.pi * (4 + 22 * t / d) * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.3 + 0.7 * t / d)
    n = norm(filtro(ruido(d), "bandpass", [300, 2600])) * (t / d) ** 1.5
    return norm(x + 0.9 * n) * np.minimum(1, (d - t) / 0.03)


def cisterna(d):  # el inodoro: chorro que gira y gorgoteo final
    t = t_(d)
    u = t / d
    agua = norm(filtro(ruido(d), "bandpass", [250, 3200])) * np.sin(np.pi * np.minimum(1, u * 0.62 + 0.1)) * (0.75 + 0.25 * np.sin(2 * np.pi * (5 + 9 * u) * t))
    x = 0.9 * agua
    for i0 in np.arange(d * 0.35, d - 0.1, 0.085):  # glu, glu, glu
        tt = t_(0.09)
        g = np.sin(2 * np.pi * np.cumsum(170 + 90 * rng.random() + 2600 * tt) / SR) * np.sin(np.pi * tt / 0.09)
        i = int(i0 * SR)
        x[i:i + len(g)] += 0.8 * g[: len(x) - i]
    return norm(x) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05)


def centrifuga(d):  # la lavadora coge velocidad
    t = t_(d)
    v = 5 + 26 * (t / d) ** 1.6
    x = norm(filtro(ruido(d), "bandpass", [180, 2400])) * (0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(v) / SR)) + 0.45 * np.sin(2 * np.pi * np.cumsum(70 + 9 * v) / SR)
    return norm(x) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.05)


def erupcion(d):  # retumbo del volcán
    t = t_(d)
    x = norm(filtro(ruido(d), "lowpass", 240)) + 0.5 * np.sin(2 * np.pi * np.cumsum(38 + 40 * (t / d) ** 2) / SR)
    b = crujidos(d, 20, 60, 700)
    x[: len(b)] += 0.35 * b[: len(x)]
    return norm(x) * (0.35 + 0.65 * t / d) * np.minimum(1, (d - t) / 0.05)


TRAGA = {"inodoro": cisterna, "lavadora": centrifuga, "volcan": erupcion}
silencio = []  # tramos donde la música se aparta
esc = [523, 587, 659, 784, 880, 1047]
racha = 0
for i, p in enumerate(P):
    q, o, a = p["quien"], p["objeto"], int(ini[i])
    toque, des = a + p["entra"], a + p["entra"] + p["aprieta"]
    d = p["aprieta"] / 30
    nuevo = i == 0 or P[i - 1]["quien"] != q
    pon(efectos, brazo() if MUELAS else rayo(True), a + (6 if nuevo and i else 0), 0.3 if MUELAS else 0.13, -0.4 if MUELAS else 0.5)
    if nuevo:
        racha = 0
        if i:
            pon(efectos, mandibula() if MUELAS else silbido(0.4), a - (8 if MUELAS else 0), 0.95 if MUELAS else 0.42, 0 if MUELAS else -0.3)
        pon(efectos, voz(q, 0.42, [1, 1.25, 1.1]), a + 4, 0.3, -0.3)
    if q in GIGANTES:
        pon(efectos, TRAGA.get(q, espiral)(d), toque, 0.5)
        pon(efectos, golpe(110, 30, 0.7), des, 0.95)
        pon(efectos, voz(q, 0.7, [1, 1.4, 0.9]), des + 6, 0.4)
        pon(efectos, campanita([523, 784, 1047]), des + 3, 0.16, 0.3)
        continue
    pon(efectos, mordisco(), toque - 1, 0.42)
    pon(efectos, crujidos(d, 6, 40, sum(MATERIAL[o]) / 2), toque, 0.24 if p["ok"] else 0.36)
    if p["ok"]:
        pon(efectos, tension(d, 230), toque, 0.09)
        pon(efectos, bocado(o), des, 0.85)
        for k in range(3):  # masticar
            pon(efectos, crujidos(0.1, 70, 40, sum(MATERIAL[o]) / 2), des + 5 + k * 7.4, 0.3, -0.2)
        pon(efectos, voz(q, 0.3, [1, 0.85, 1.15], 0.7), des + 10, 0.15, -0.3)
        c = esc[min(racha, 5)]
        racha += 1
        pon(efectos, campanita([c, c * 1.5], 0.06), des + 2, 0.17, 0.3)
    else:
        silencio.append((toque + 6, des + 26))
        pon(efectos, tension(d, 210), toque, 0.24)
        pon(efectos, voz(q, d, [1, 1.1, 1.3, 1.6]), toque, 0.26, -0.2)
        lat = toque + 6
        while lat < des - 2:  # latido cada vez más rápido
            pon(efectos, golpe(80, 40, 0.2), lat, 0.5)
            lat += 13 - 7 * (lat - toque) / p["aprieta"]
        pon(efectos, golpe(170, 34, 0.7), des, 1.0)
        pon(efectos, norm(crujidos(0.3, 120, 20, 3200)), des, 0.7)
        pon(efectos, voz(q, 0.85, [1.7, 2.3, 1.9, 1.2], 1.6), des + 2, 0.55, -0.2)
        pon(efectos, fallo(), des + 9, 0.25)
        for k in range(3):  # dientes que caen en el contador
            pon(efectos, campanita([1568 + 220 * k]), des + 24 + k * 5, 0.15, 0.3)
        if not MUELAS:  # gafas de sol
            pon(efectos, campanita([392, 523, 659]), des + 20, 0.13, 0.4)
        pon(efectos, silbido(0.35, False), des + p["fin"] - 10, 0.3, -0.5)

# ---------- final ----------
F = fin_juego
pon(efectos, TRAGA[P[-1]["quien"]](1.5) if P[-1]["quien"] in TRAGA else espiral(34 / 30), F, 0.7)
pon(efectos, golpe(120, 26, 1.0), F + 34, 1.0)
pon(efectos, campanita([523, 659, 784, 1047, 1319], 0.09), F + 40, 0.26)
t = t_(0.62)  # ¡burp!
fb = 92 * (1 + 0.35 * np.sin(np.pi * t / 0.62)) * (1 + 0.12 * np.cumsum(ruido(0.62)) / 120)
x = (2 * ((np.cumsum(fb) / SR) % 1) - 1) * (0.55 + 0.45 * np.sin(2 * np.pi * 27 * t))
x = sum(filtro(x, "bandpass", [c * 0.7, c * 1.35]) / (k + 1) for k, c in enumerate((420, 900, 1700)))
pon(efectos, norm(np.tanh(norm(x) * 2)) * np.minimum(1, t / 0.02) * np.minimum(1, (0.62 - t) / 0.15), F + 76, 0.8)
for k in range(5):
    pon(efectos, campanita([1400 + 180 * k]), F + 80 + k * 3, 0.1, 0.4)
pon(efectos, campanita([784, 1047, 1319], 0.08), F + 92, 0.22)
for k, n in enumerate((33, 33, 45, 43, 40, 38, 36, 33)):  # coletilla de bajo
    pon(musica, bajo(n + 5), F + 96 + k * 5.6, 0.34)
    if k % 2 == 0:
        pon(musica, bombo, F + 96 + k * 5.6, 0.4)

gana = np.ones(len(musica))
for a, b in silencio:
    x = np.arange(len(gana)) / SR * 30
    gana = np.minimum(gana, 1 - 0.78 * np.clip((x - a) / 8, 0, 1) * np.clip((b - x) / 10, 0, 1))
mezcla = (musica * gana[:, None] * 0.75 + efectos)[:L]
n = int(0.4 * SR)
mezcla[-n:] *= np.linspace(1, 0, n)[:, None]
mezcla = np.tanh(mezcla * 1.15) * 0.93
with wave.open(f"{RAIZ}/public/bocados/audio{N}{'-muelas' if MUELAS else ''}.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mezcla, -1, 1) * 32767).astype("<i2").tobytes())
print(f"{total / 30:.1f} s, pico {np.abs(mezcla).max():.2f}, rms {np.sqrt((mezcla**2).mean()):.3f}")
