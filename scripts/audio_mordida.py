"""Audio de «Prueba de mordida», sintetizado y sincronizado con src/Mordida/episodio<N>.json.
Uso: python3 scripts/audio_mordida.py [N]  →  public/mordida/audio<N>.wav"""
import json, os, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RAIZ = os.path.join(os.path.dirname(__file__), "..")
N = sys.argv[1] if len(sys.argv) > 1 else "1"
D = json.load(open(f"{RAIZ}/src/Mordida/episodio{N}.json"))
rng = np.random.default_rng(7)
seg = lambda f: f / 30


def filtro(x, tipo, f, orden=2):
    return sosfilt(butter(orden, f, tipo, fs=SR, output="sos"), x)


def ruido(d):
    return rng.standard_normal(int(d * SR))


def t_(d):
    return np.arange(int(d * SR)) / SR


def norm(x, a=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * a


def curva(u, final):  # misma fórmula que en tiempo.ts
    u = np.clip(u, 0, 1)
    return 0.7 * (1 - (1 - np.clip(u * 3, 0, 1)) ** 3) + 0.3 * u if final else 1 - (1 - u) ** 2.2


def tension(d, base, final, cola):
    """tono que sube con la fuerza; si no puede, vibra durante la cola"""
    t = t_(d + cola)
    u = curva(t / d, final)
    f = base * 2 ** (u * 1.25) * (1 + 0.012 * np.sin(2 * np.pi * 11 * t) * np.clip((t - d * 0.8) * 5, 0, 1))
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fase) + 0.45 * np.sin(2 * fase) + 0.28 * np.sin(3 * fase) + 0.12 * np.sin(4 * fase)
    x *= 0.35 + 0.65 * u
    env = np.minimum(1, t / 0.03) * np.minimum(1, (d + cola - t) / 0.05)
    return x * env * 0.5


def crujidos(d, dens0, dens1, fc, ancho=0.5):
    """granos de ruido cada vez más densos (madera, cáscara, hueso)"""
    x = np.zeros(int(d * SR) + SR // 4)
    t = 0.02
    while t < d:
        u = t / d
        g = ruido(0.004 + rng.random() * 0.02)
        g *= np.exp(-np.linspace(0, 7, len(g)))
        g = filtro(g, "bandpass", [fc * (1 - ancho) * (0.8 + rng.random() * 0.4), min(18000, fc * (1 + ancho) * (0.9 + rng.random() * 0.5))])
        i = int(t * SR)
        x[i:i + len(g)] += norm(g, (0.25 + 0.75 * u) * (0.4 + rng.random() * 0.6))
        t += rng.exponential(1 / (dens0 + (dens1 - dens0) * u))
    return x


def golpe(f0=120, f1=42, d=0.32):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)


def mordisco():
    t = t_(0.12)
    return norm(filtro(ruido(0.12), "bandpass", [700, 3800]) * np.exp(-t * 60), 0.8) + 0.7 * np.pad(golpe(190, 80, 0.1), (0, len(t) - int(0.1 * SR)))


def rotura(o):
    d = 0.75
    t = t_(d)
    base = {"lata": (2500, 9000), "nuez": (1100, 6500), "sandia": (250, 2600), "calabaza": (300, 3200), "coco": (700, 5200), "ladrillo": (400, 5000), "huevo": (1500, 7500), "bolos": (600, 7000), "coche": (500, 8000), "hormigon": (220, 4200)}.get(o, (600, 6000))
    x = norm(filtro(ruido(d), "bandpass", base) * np.exp(-t * 13), 0.9)
    k = crujidos(0.32, 90, 25, sum(base) / 2)
    x[: min(len(x), len(k))] += 0.8 * k[: len(x)]
    if o in ("sandia", "calabaza", "coco", "huevo"):  # chof de pulpa o agua
        chof = filtro(ruido(d), "lowpass", 900) * np.exp(-t * 9) * (1 + 0.8 * np.sin(2 * np.pi * (38 - 30 * t) * t))
        x += norm(chof, 0.8)
    if o == "coche":  # chapa que se dobla y cristales
        x += sum(0.20 * np.sin(2 * np.pi * f * t * (1 - 0.06 * t)) * np.exp(-t * 6) for f in (310, 505, 870, 1430))
        for _ in range(26):
            i, tt = int(rng.random() * 0.4 * SR), t_(0.09)
            c = np.sin(2 * np.pi * (3200 + rng.random() * 5200) * tt) * np.exp(-tt * 55) * 0.16
            x[i:i + len(c)] += c[: len(x) - i]
    if o in ("hormigon", "coche"):
        g2 = golpe(95, 30, 0.6)
        x[: len(g2)] += 0.9 * g2
    if o == "lata":  # gas + metal
        x += norm(filtro(ruido(d), "highpass", 5000) * np.exp(-t * 5), 0.45)
        x += sum(0.16 * np.sin(2 * np.pi * f * t) * np.exp(-t * 16) for f in (1870, 2930, 4210))
    g = golpe(150, 45, 0.4)
    x[: len(g)] += 0.95 * g
    # trozos que caen al suelo
    for _ in range(7):
        i = int((0.42 + rng.random() * 0.28) * SR)
        c = norm(filtro(ruido(0.03), "bandpass", [base[0], min(base[1], 5000)]) * np.exp(-t_(0.03) * 160), 0.22 * rng.random() + 0.06)
        x[i:i + len(c)] += c[: len(x) - i]
    return x


def grunido(a, d):
    t = t_(d)
    f0, r, formantes = {"lobo": (92, 34, (520, 1250, 2500)), "leon": (62, 24, (340, 820, 1900)), "hipo": (48, 17, (240, 560, 1250)), "cocodrilo": (40, 13, (190, 430, 1050)), "trex": (54, 21, (260, 640, 1700)), "megalodon": (31, 7, (110, 230, 520))}[a]
    f = f0 * (1 + 0.12 * np.sin(np.pi * t / d)) * (1 + 0.02 * np.cumsum(ruido(d)) / 200)
    fase = np.cumsum(f) / SR
    s = 2 * (fase % 1) - 1 + 0.5 * ruido(d)
    s *= 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * r * t + 2 * np.sin(2 * np.pi * 3.1 * t)))
    x = sum(filtro(s, "bandpass", [q * 0.75, q * 1.3]) / (k + 1) for k, q in enumerate(formantes))
    env = np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.18)
    return norm(np.tanh(norm(x) * 2.2), 1) * env


def silbido(d, sube=True):
    t = t_(d)
    n = ruido(d)
    f = np.linspace(500, 3800, 24) if sube else np.linspace(3200, 400, 24)
    x = np.concatenate([filtro(n, "bandpass", [q * 0.7, q * 1.4])[i * len(n) // 24:(i + 1) * len(n) // 24] for i, q in enumerate(f)])
    return norm(x) * np.sin(np.pi * t / d) ** 1.5


def fallo():
    x = np.zeros(int(0.42 * SR))
    for i, f in enumerate((233, 175)):
        t = t_(0.18)
        b = np.tanh(3 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.005)
        j = int(i * 0.17 * SR)
        x[j:j + len(b)] += b
    return filtro(x, "lowpass", 2400) * 0.8


def campanita(notas, paso=0.07):
    x = np.zeros(int((paso * len(notas) + 0.7) * SR))
    t = t_(0.7)
    for i, f in enumerate(notas):
        j = int(i * paso * SR)
        x[j:j + len(t)] += (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7)
    return norm(x)


total = sum(p["entra"] + p["aprieta"] + p["fin"] + p["sale"] for p in D["pruebas"])
mezcla = np.zeros((int(seg(total) * SR) + SR, 2))


def pon(x, f, vol, pan=0.0):
    i = max(0, int(seg(f) * SR))
    n = min(len(x), len(mezcla) - i)
    mezcla[i:i + n, 0] += x[:n] * vol * (1 - max(0, pan))
    mezcla[i:i + n, 1] += x[:n] * vol * (1 + min(0, pan))


# pulso grave muy suave de fondo: da ritmo sin tapar los crujidos
pulso = norm(filtro(golpe(95, 48, 0.22), "lowpass", 300))
for b in range(int(total / 15)):
    pon(pulso, b * 15, 0.16 if b % 2 == 0 else 0.09)
    pon(norm(filtro(ruido(0.03), "highpass", 7000) * np.exp(-t_(0.03) * 150)), b * 15 + 7.5, 0.025, 0.3)

ini, previo = 0, None
notas = 0
for i, p in enumerate(D["pruebas"]):
    a, o, final = p["animal"], p["objeto"], i == len(D["pruebas"]) - 1
    fmax, lim = D["animales"][a]["max"], D["objetos"][o]["limite"]
    toque, des = ini + p["entra"], ini + p["entra"] + p["aprieta"]
    if previo is None or previo["animal"] != a:
        pon(grunido(a, 0.75 if i else 0.6), ini + (2 if i else 0), 0.5, -0.3)
        if i:
            pon(silbido(0.4), ini, 0.35, -0.4)
    if previo and previo["objeto"] != o:
        pon(silbido(0.28), ini, 0.2, 0.2)
    pon(mordisco(), toque - 1, 0.55)
    base = {"lobo": 262, "leon": 220, "hipo": 175, "cocodrilo": 165, "trex": 147, "megalodon": 131}[a]
    ok = fmax >= lim
    d = seg(p["aprieta"])
    pon(tension(d, base, final, 0 if ok else seg(16 if final else p["fin"] - 8)), toque, 0.2)
    if o == "meteorito":
        pon(crujidos(d, 4, 14, 5200, 0.35), toque, 0.3)
        for k in range(9):  # diente contra hierro
            t = t_(0.5)
            pon(sum(np.sin(2 * np.pi * f * (1 + 0.004 * k) * t) * np.exp(-t * (9 + j * 4)) for j, f in enumerate((1420, 2310, 3890))) / 3, toque + 8 + k * 12, 0.13, 0.2)
        pon(grunido(a, d * 0.95), toque + 4, 0.36, -0.2)
    else:
        fc = {"lata": 4200, "nuez": 2600, "sandia": 1100, "calabaza": 1300, "coco": 1900, "ladrillo": 1600, "huevo": 3400, "bolos": 2400, "coche": 1900, "hormigon": 1200}[o]
        pon(crujidos(d + (0 if ok else 0.5), 8, 45, fc), toque, 0.38)
    if ok:
        pon(rotura(o), des, 0.95, 0.1)
        esc = [523, 587, 659, 698, 784, 880]
        q = esc[notas % 6]
        notas += 1
        pon(campanita([q, q * 1.5], 0.06), des + 3, 0.17, 0.3)
    elif final:
        pon(golpe(140, 38, 0.6), des, 0.9)
        pon(fallo(), des + 1, 0.4)
        pon(campanita([523, 659, 784, 1047, 1319], 0.08), des + 17, 0.24)
        pon(silbido(0.35), des + 14, 0.25)
        pon(campanita([1047, 1319], 0.07), des + 39, 0.14)
    else:
        pon(fallo(), des, 0.42)
        pon(silbido(0.45, False), des + p["fin"] - 8, 0.3, -0.4)
    ini, previo = ini + p["entra"] + p["aprieta"] + p["fin"] + p["sale"], p

mezcla = mezcla[: int(seg(total) * SR)]
fin = int(0.5 * SR)
mezcla[-fin:] *= np.linspace(1, 0, fin)[:, None]
mezcla = np.tanh(mezcla * 1.25) * 0.92
with wave.open(f"{RAIZ}/public/mordida/audio{N}.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mezcla, -1, 1) * 32767).astype("<i2").tobytes())
print(f"{seg(total):.1f} s, pico {np.abs(mezcla).max():.2f}, rms {np.sqrt((mezcla**2).mean()):.3f}")
