"""
Música y efectos de sonido de "¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?".

Todo se sintetiza con numpy/scipy (sin muestras externas) y se sincroniza con las escenas, las tomas,
las frases y los eventos del vídeo (src/videos/sol/tiempos.json y plan.json). La música baja donde
suena la voz.

Escribe:
    public/sol/banda.wav              música + efectos (estéreo, 48 kHz)
    public/sol/mezcla.wav             voz + música + efectos (si existe public/sol/voz.wav)
    out/sol-15-minutos-efectos.mp4      vídeo con la banda (sin voz)
    out/sol-15-minutos-final.mp4        vídeo final con voz, música y efectos (-14 LUFS)

Uso:  python3 tools/sintetizar_sol.py      (después de tools/voz_sol.py y tools/render_sol.sh)
"""
import json
import os
import subprocess
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SR = 48000
rng = np.random.default_rng(11)

T = json.load(open(os.path.join(RAIZ, 'src/videos/sol/tiempos.json'), encoding='utf-8'))
PLAN = json.load(open(os.path.join(RAIZ, 'src/videos/sol/plan.json'), encoding='utf-8'))
DUR = T['duracion']
N = int(DUR * SR)
t = np.arange(N) / SR
ESC = {e['id']: e for e in T['escenas']}
LATIDO = 0.92  # mismo periodo que el corazón animado


def momento(inicio_frase, palabra):
    """Segundo en que se dice una palabra (instantes reales de la locución)."""
    f = next(x for x in T['frases'] if x['texto'].startswith(inicio_frase))
    i = f['texto'].lower().find(palabra.lower())
    assert i >= 0, (inicio_frase, palabra)
    return f['palabras'][len(f['texto'][:i].split(' ')) - 1]


def lista_tomas():
    """Igual que TOMAS_ALCOHOL en VideoAlcohol.tsx: cada toma empieza al inicio de su escena o antes de una palabra."""
    def ini(e, x):
        return momento(x['frase'], x['palabra']) - x.get('adelanto', 0.3) if 'frase' in x else e['inicio']
    r = []
    for e in T['escenas']:
        lista = PLAN['escenas'][e['id']]
        for i, x in enumerate(lista):
            r.append((e['id'], x['toma'], ini(e, x), ini(e, lista[i + 1]) if i + 1 < len(lista) else e['fin']))
    return r


TOMAS = lista_tomas()
TOMA = {tm[1]: tm for tm in TOMAS}


def rnd_js(s):
    """El mismo pseudoaleatorio que usa la animación (rnd de escena.tsx)."""
    x = np.sin(s * 127.1 + 311.7) * 43758.5453
    return x - np.floor(x)


def suave(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def entre(x, a, b):
    return suave((x - a) / (b - a))

# ------------------------------------------------------------------------------------ utilidades
def filtro(x, tipo, f, orden=2):
    return sosfilt(butter(orden, np.array(f) / (SR / 2), tipo, output='sos'), x)


def lp(x, f, o=2):
    return filtro(x, 'low', f, o)


def hp(x, f, o=2):
    return filtro(x, 'high', f, o)


def bp(x, f1, f2, o=2):
    return filtro(x, 'band', [f1, min(f2, SR / 2 - 100)], o)


def tramo(a, b, fi=1.5, fo=1.5):
    return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)


def nota(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def dur(s):
    return np.arange(int(s * SR)) / SR


def ruido(s):
    return rng.standard_normal(int(s * SR))


I = np.zeros(N)  # izquierda
D = np.zeros(N)  # derecha


def poner(x, inicio, gan=1.0, pan=0.5, dest=None):
    """Coloca un sonido mono en estéreo (pan 0 = izquierda, 1 = derecha)."""
    a = int(inicio * SR)
    if a >= N or inicio < 0 and a + len(x) <= 0:
        return
    if a < 0:
        x = x[-a:]
        a = 0
    b = min(N, a + len(x))
    li, ld = dest if dest else (I, D)
    li[a:b] += x[: b - a] * gan * np.sqrt(1 - pan)
    ld[a:b] += x[: b - a] * gan * np.sqrt(pan)


# ------------------------------------------------------------------------------------ efectos
def latido():
    d = dur(0.6)

    def golpe(a, f, g):
        return np.where(d >= a, np.sin(2 * np.pi * f * (d - a)) * np.exp(-(d - a) * 16) * g, 0)

    x = golpe(0, 52, 1.0) + golpe(0, 104, 0.22) + golpe(0.24, 46, 0.65)
    return x + lp(ruido(0.6), 200) * np.exp(-d * 25) * 0.25


def whoosh(s=1.0, subida=True, brillo=1.0):
    d = dur(s)
    n = rng.standard_normal(len(d))
    out = np.zeros_like(n)
    bloques = 28
    for i in range(bloques):
        sl = slice(i * len(d) // bloques, (i + 1) * len(d) // bloques)
        q = (i + 0.5) / bloques
        fc = 250 + 3800 * brillo * (q if subida else 1 - q) ** 1.6
        out[sl] = bp(n, fc * 0.55, fc * 1.7)[sl]
    return out * np.sin(np.pi * d / s) ** 2 * 0.55


def impacto():
    d = dur(2.6)
    sub = np.sin(2 * np.pi * (30 + 70 * np.exp(-d * 7)) * d) * np.exp(-d * 1.7)
    golpe = lp(rng.standard_normal(len(d)), 900) * np.exp(-d * 14) * 0.6
    return (sub + golpe) * 0.9


def subida(s=2.0):
    """Riser: ruido y tono que suben hasta un golpe."""
    d = dur(s)
    q = d / s
    tono = np.sin(2 * np.pi * np.cumsum(120 + 900 * q ** 2) / SR) * q ** 2 * 0.25
    n = bp(rng.standard_normal(len(d)), 800, 6000) * q ** 3 * 0.35
    return tono + n


def ding(f=1318, g=0.18):
    d = dur(1.5)
    return (np.sin(2 * np.pi * f * d) + 0.5 * np.sin(2 * np.pi * f * 1.5 * d) + 0.25 * np.sin(2 * np.pi * f * 2 * d)) * np.exp(-d * 4) * g


def tic(f=2400, g=0.12):
    d = dur(0.05)
    return np.sin(2 * np.pi * f * d) * np.exp(-d * 120) * g


def ping(f=880, g=0.2):
    d = dur(1.2)
    return (np.sin(2 * np.pi * f * d) + 0.4 * np.sin(2 * np.pi * f * 2.01 * d)) * np.exp(-d * 5) * (1 - np.exp(-d * 300)) * g


def escaner(s=3.0):
    """Barrido de rayos X: tono que sube con trémolo y ruido fino."""
    d = dur(s)
    q = d / s
    f = 180 + 1400 * q
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * d))
    n = bp(rng.standard_normal(len(d)), 3000, 9000) * 0.3
    return (tono * 0.12 + n * 0.12) * np.sin(np.pi * q) ** 1.5


def burbujeo(s, densidad=60, grave=False):
    """Gas carbónico: muchas burbujitas diminutas que estallan (crepitar)."""
    out = np.zeros(int(s * SR))
    k = int(s * densidad)
    for _ in range(k):
        a = rng.integers(0, max(1, len(out) - 2400))
        dd = dur(rng.uniform(0.02, 0.045))
        f0 = rng.uniform(1500, 5000) if not grave else rng.uniform(400, 1400)
        cola = np.cos(np.linspace(0, np.pi / 2, len(dd))) ** 2  # sin cortes bruscos
        x = np.sin(2 * np.pi * (f0 + f0 * 1.2 * dd / dd[-1]) * dd) * np.exp(-dd * rng.uniform(120, 300)) * cola * rng.uniform(0.02, 0.1)
        out[a:a + len(x)] += x
    siseo = hp(rng.standard_normal(len(out)), 5000) * 0.012
    return out + siseo


def trago():
    """Un trago: golpe de garganta con caída de tono y chasquido húmedo."""
    d = dur(0.45)
    golpe = np.sin(2 * np.pi * np.cumsum(190 * np.exp(-d * 9) + 65) / SR) * np.exp(-d * 11)
    chasq = bp(rng.standard_normal(len(d)), 400, 1400) * np.exp(-((d - 0.06) / 0.02) ** 2) * 0.6
    return (golpe + chasq) * 0.7


def liquido(s, baja=True):
    """Líquido que corre por un tubo: ruido filtrado con gorgoteo."""
    d = dur(s)
    n = rng.standard_normal(len(d))
    gorg = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (7 + 5 * np.sin(2 * np.pi * 0.7 * d)) * d))
    out = np.zeros_like(n)
    bloques = 20
    for i in range(bloques):
        sl = slice(i * len(d) // bloques, (i + 1) * len(d) // bloques)
        q = (i + 0.5) / bloques
        fc = 1400 - 1000 * q if baja else 400 + 1000 * q
        out[sl] = bp(n, fc * 0.5, fc * 1.4)[sl]
    return out * gorg * np.sin(np.pi * d / s) ** 0.8 * 0.4


def chapoteo():
    d = dur(1.2)
    golpe = lp(rng.standard_normal(len(d)), 1500) * np.exp(-d * 9)
    burb = burbujeo(1.2, 90, grave=True) * 2.2
    return golpe * 0.5 + burb[: len(d)]


def bloop(f=None, g=0.25):
    """Gota orgánica (grasa) que aparece: burbuja grave y blanda."""
    d = dur(0.35)
    f = f or rng.uniform(180, 420)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * d)) / SR) * np.exp(-d * 14) * (1 - np.exp(-d * 400)) * g


def chispa(g=0.08):
    d = dur(0.12)
    return (bp(rng.standard_normal(len(d)), 2500, 9000) * np.exp(-d * 60) + np.sin(2 * np.pi * np.cumsum(3000 - 2000 * d / d[-1]) / SR) * np.exp(-d * 40) * 0.3) * g


def acople():
    """La insulina encaja en su receptor: doble clic y tono suave."""
    d = dur(0.5)
    clic = np.where(d < 0.004, 1, 0) * 0.5 + np.where((d > 0.05) & (d < 0.054), 1, 0) * 0.35
    clic = bp(clic.astype(float), 1500, 6000) * 4
    tono = np.sin(2 * np.pi * 660 * d) * np.exp(-d * 8) * 0.12
    return clic * 0.25 + tono


def golpe_mesa():
    """Botella de plástico apoyada en la mesa."""
    d = dur(0.6)
    thud = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-d * 10) + 70) / SR) * np.exp(-d * 18)
    knock = bp(rng.standard_normal(len(d)), 700, 2500) * np.exp(-d * 45) * 0.8
    return (thud + knock) * 0.5


def cristal():
    """Vaso de vidrio: tintineo inarmónico."""
    d = dur(1.6)
    x = sum(np.sin(2 * np.pi * f * d + k) * np.exp(-d * dec) * g for k, (f, dec, g) in enumerate([(2210, 5, 0.5), (3150, 7, 0.35), (4720, 9, 0.25), (6230, 12, 0.15)]))
    return x * (1 - np.exp(-d * 2000)) * 0.25


def agua_mov(s=2.0):
    d = dur(s)
    n = lp(rng.standard_normal(len(d)), 1200)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * (1.5 + d) * d) ** 2
    return n * am * np.sin(np.pi * d / s) * 0.18 + burbujeo(s, 25, grave=True)[: len(d)]


def zumbido_red(s):
    """Flujo de sangre dentro de un vaso: rumor grave que late con el corazón."""
    d = dur(s)
    n = lp(rng.standard_normal(len(d)), 260, 3)
    pulso = 0.55 + 0.45 * np.exp(-(((d % LATIDO) - 0.08) / 0.12) ** 2)
    return n * pulso * 1.6



# ------------------------------------------------------------------------------------ efectos de apoyo (los mismos del vídeo del móvil)
def aviso_movil(g=0.22, base=1568):
    """Tono de notificación: dos notas limpias que suben (genérico)."""
    out = np.zeros(int(0.9 * SR))
    for k, f in enumerate([base, base * 1.335]):
        d = dur(0.6)
        x = (np.sin(2 * np.pi * f * d) + 0.3 * np.sin(2 * np.pi * f * 2 * d)) * np.exp(-d * 7) * (1 - np.exp(-d * 600))
        a = int(k * 0.11 * SR)
        out[a:a + len(x)] += x
    return out * g


def vibracion(s=0.4, g=0.35):
    """Zumbido del motor de vibración sobre la mesa."""
    d = dur(s)
    x = np.sign(np.sin(2 * np.pi * 165 * d)) * 0.5 + np.sin(2 * np.pi * 330 * d) * 0.3
    x = lp(x, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * d))
    return x * np.sin(np.pi * d / s) ** 0.3 * g


def deslizar(g=0.12):
    """Dedo que desliza por la pantalla."""
    d = dur(0.28)
    return bp(rng.standard_normal(len(d)), 1800, 7000) * np.sin(np.pi * d / 0.28) ** 2 * g


def pop(f=None, g=0.2):
    """Burbuja que salta (recompensa)."""
    d = dur(0.3)
    f = f or rng.uniform(600, 1100)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * d / 0.3)) / SR) * np.exp(-d * 18) * (1 - np.exp(-d * 800))
    return x * g


def brillo_sonoro(f0=1760, g=0.07):
    """Destello agudo con cola (dopamina)."""
    d = dur(1.2)
    x = sum(np.sin(2 * np.pi * f0 * m * d + m) / m for m in (1, 1.5, 2, 3)) * np.exp(-d * 4.5)
    return x * (1 - np.exp(-d * 200)) * g


def zap(g=0.08):
    """Impulso eléctrico de neurona."""
    d = dur(0.16)
    x = np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-d * 25) + 300) / SR) * np.exp(-d * 30)
    return (x + bp(rng.standard_normal(len(d)), 3000, 9000) * np.exp(-d * 60) * 0.4) * g


def zumbido_foco(s):
    """Tono sostenido del haz de concentración."""
    d = dur(s)
    x = np.sin(2 * np.pi * 220 * d) * 0.5 + np.sin(2 * np.pi * 330.5 * d) * 0.3 + np.sin(2 * np.pi * 440 * d + 1) * 0.15
    return x * np.clip(d / 0.5, 0, 1) * np.clip((s - d) / 0.5, 0, 1)


def glitch(g=0.25):
    """Interrupción: chasquido digital entrecortado."""
    d = dur(0.35)
    x = bp(rng.standard_normal(len(d)), 600, 6000) * (np.sin(2 * np.pi * 38 * d) > 0) * np.exp(-d * 9)
    return (x + np.sin(2 * np.pi * 90 * d) * np.exp(-d * 14) * 0.5) * g


def parpadeo_sonido(g=0.18):
    """Párpado húmedo que se cierra y se abre."""
    d = dur(0.3)
    return (lp(rng.standard_normal(len(d)), 1600) * np.exp(-((d - 0.06) / 0.03) ** 2) + lp(rng.standard_normal(len(d)), 1300) * np.exp(-((d - 0.2) / 0.03) ** 2) * 0.7) * g


def reloj(g=0.09):
    d = dur(0.06)
    return bp(rng.standard_normal(len(d)), 2500, 6500) * np.exp(-d * 120) * g


def boca_abajo():
    """Móvil que se pone boca abajo sobre la mesa: roce y golpe suave."""
    d = dur(0.7)
    roce = bp(rng.standard_normal(len(d)), 1500, 5000) * np.exp(-((d - 0.15) / 0.08) ** 2) * 0.2
    golpe = np.zeros(len(d))
    gm = golpe_mesa()[: len(d) - int(0.32 * SR)]
    golpe[int(0.32 * SR):int(0.32 * SR) + len(gm)] = gm
    return roce + golpe * 0.8


def apagado():
    """La pantalla se apaga: clic y caída de tono."""
    d = dur(0.5)
    clic = bp((d < 0.004).astype(float), 1500, 6000) * 3
    return clic * 0.2 + np.sin(2 * np.pi * np.cumsum(900 * np.exp(-d * 9) + 120) / SR) * np.exp(-d * 8) * 0.07



def porcelana(g=0.2, tono=1.0):
    """Taza de cerámica apoyada en el plato: golpe seco y tintineo corto."""
    d = dur(0.9)
    x = sum(np.sin(2 * np.pi * f * tono * d + k) * np.exp(-d * dec) * gg for k, (f, dec, gg) in enumerate([(1650, 9, 0.5), (2480, 12, 0.35), (3900, 16, 0.2)]))
    knock = bp(rng.standard_normal(len(d)), 900, 3500) * np.exp(-d * 60) * 0.7
    return (x * (1 - np.exp(-d * 3000)) + knock) * g


def vapor(s):
    """Siseo suave del café caliente."""
    d = dur(s)
    return bp(rng.standard_normal(len(d)), 3000, 9000) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * d)) * np.sin(np.pi * d / s) * 0.03


def latido_cabeza():
    """Pulso sordo del dolor de cabeza."""
    d = dur(0.7)
    return lp(np.sin(2 * np.pi * np.cumsum(70 * np.exp(-d * 6) + 38) / SR), 400) * np.exp(-d * 6) * (1 - np.exp(-d * 120))



# ------------------------------------------------------------------------------------ efectos del agua
def plip(f=None, g=0.12):
    """Gota de agua: tono que sube muy rápido (resonancia de la burbuja) con ataque limpio."""
    d = dur(0.18)
    f = f or rng.uniform(900, 1600)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 3.5 * np.clip(d / 0.05, 0, 1))) / SR) * np.exp(-d * 30) * (1 - np.exp(-d * 1500))
    return x * g


def vertido(s=1.8):
    """Agua que cae en un vaso: chorro de ruido que se va afinando y muchas gotitas."""
    d = dur(s)
    n = rng.standard_normal(len(d))
    out = np.zeros_like(n)
    bloques = 24
    for i in range(bloques):
        sl = slice(i * len(d) // bloques, (i + 1) * len(d) // bloques)
        q = (i + 0.5) / bloques
        fc = 500 + 1600 * q
        out[sl] = bp(n, fc * 0.6, fc * 1.6)[sl]
    gotas = np.zeros_like(n)
    for _ in range(int(s * 30)):
        p = rng.integers(0, max(1, len(n) - 9000))
        x = plip(rng.uniform(700, 2200), rng.uniform(0.02, 0.06))
        gotas[p:p + len(x)] += x
    return out * np.sin(np.pi * d / s) ** 0.6 * 0.25 + gotas


def gorgoteo(s, regular=0.0):
    """Tripas: gorgoteo grave, irregular o con ondas regulares."""
    d = dur(s)
    n = lp(rng.standard_normal(len(d)), 500)
    irr = 0.5 + 0.5 * np.sin(2 * np.pi * (0.9 + 0.6 * np.sin(2 * np.pi * 0.37 * d)) * d) ** 2
    reg = 0.3 + 0.7 * np.maximum(0, np.sin(2 * np.pi * 0.38 * d)) ** 4  # misma onda que la animación (2,4 rad/s)
    am = irr * (1 - regular) + reg * regular
    return n * am * 0.18 + burbujeo(s, 14, grave=True)[: len(d)] * 1.4


# ------------------------------------------------------------------------------------ efectos propios
def crepitar(s, densidad=18):
    """Chisporroteo de la brasa del cigarrillo."""
    x = np.zeros(int(s * SR))
    for _ in range(int(s * densidad)):
        p = rng.integers(0, max(1, len(x) - 400))
        n = rng.integers(40, 300)
        x[p:p + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 4)) * rng.uniform(0.3, 1)
    return hp(x, 2500) * 0.5


def respiro(s, inhala=True, g=1.0):
    """Aire que entra o sale (ruido filtrado con envolvente suave)."""
    d = dur(s)
    x = bp(rng.standard_normal(len(d)), 700, 3200) if inhala else bp(rng.standard_normal(len(d)), 300, 1900)
    env = np.sin(np.pi * d / s) ** (1.3 if inhala else 1.8)
    return x * env * 0.12 * g


def siseo(s=1.6):
    """La brasa se apaga."""
    d = dur(s)
    return hp(rng.standard_normal(len(d)), 3000) * np.exp(-d * 3) * (1 - np.exp(-d * 80)) * 0.18


def flujo(s, vel=1.0):
    """Sangre que fluye (rumor grave con pulsos)."""
    d = dur(s)
    x = lp(rng.standard_normal(len(d)), 260 * vel)
    return x * 0.07 * np.sin(np.pi * d / s) ** 0.5


def barrido(s, f0, f1, g=0.06):
    d = dur(s)
    f = f0 + (f1 - f0) * d / s
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * d / s) * g



def paso(g=1.0, hueco=False):
    """Pisada suave: golpe grave del talón y roce de la suela."""
    d = dur(0.35)
    f = 70 if not hueco else 110
    golpe_ = np.sin(2 * np.pi * f * d) * np.exp(-d * 30) * (1 - np.exp(-d * 900))
    roce = bp(rng.standard_normal(len(d)), 900, 4200) * np.exp(-d * 22) * 0.35
    madera = (np.sin(2 * np.pi * 420 * d) * np.exp(-d * 45) * 0.25) if hueco else 0
    return (golpe_ * 0.8 + roce + madera) * g


def toc_hueso(g=0.08):
    """Resonancia seca y brillante (el paso que estimula el hueso)."""
    d = dur(0.4)
    return (np.sin(2 * np.pi * 1245 * d) + 0.5 * np.sin(2 * np.pi * 1868 * d)) * np.exp(-d * 18) * (1 - np.exp(-d * 2000)) * g


# ------------------------------------------------------------------------------------ efectos del azúcar
def cristalitos(g=0.05):
    """Granos de azúcar que tintinean al caer."""
    d = dur(0.35)
    f = rng.uniform(3000, 5200)
    return (np.sin(2 * np.pi * f * d) + 0.5 * np.sin(2 * np.pi * f * 2.3 * d)) * np.exp(-d * 30) * (1 - np.exp(-d * 4000)) * g


def terron(g=0.2):
    """Terrón que cae y golpea: clic seco con cuerpo."""
    d = dur(0.25)
    x = bp(rng.standard_normal(len(d)), 1500, 6000) * np.exp(-d * 45) + np.sin(2 * np.pi * rng.uniform(500, 800) * d) * np.exp(-d * 30) * 0.4
    return x * g


def antojo(s):
    """Pulso grave y ondulante del antojo."""
    d = dur(s)
    am = np.clip(np.sin(2 * np.pi * d * 0.875), 0, 1) ** 4
    x = np.sin(2 * np.pi * 110 * d + 3 * np.sin(2 * np.pi * 2.0 * d)) * 0.6 + np.sin(2 * np.pi * 220 * d) * 0.2
    return lp(x, 900) * am * 0.09 * np.clip(d / 0.5, 0, 1) * np.clip((s - d) / 0.5, 0, 1)


def punzada(g=0.12):
    """Punzada del dolor de cabeza: golpe grave con zumbido."""
    d = dur(0.5)
    x = np.sin(2 * np.pi * (70 + 40 * np.exp(-d * 20)) * d) * np.exp(-d * 8) + bp(rng.standard_normal(len(d)), 200, 900) * np.exp(-d * 18) * 0.3
    return x * g


def burbujas_acido(s, g=1.0):
    """Efervescencia del ácido."""
    d = dur(s)
    x = hp(rng.standard_normal(len(d)), 4000) * (rng.random(len(d)) < 0.004) * 6
    return lp(x, 9000) * 0.05 * g * np.clip(d / 0.3, 0, 1) * np.clip((s - d) / 0.3, 0, 1)


# ------------------------------------------------------------------------------------ efectos extra
def tension(s=0.9, g=0.06):
    """Músculo que se tensa: zumbido grave que crece y se suelta."""
    d = dur(s)
    x = sierra(70, d, 6) * 0.5 + np.sin(2 * np.pi * 140 * d) * 0.3
    return lp(x, 500) * np.sin(np.pi * d / s) ** 1.5 * g


def roce(s=0.5, g=0.05):
    """Ropa y aire al bajar o subir."""
    d = dur(s)
    return bp(rng.standard_normal(len(d)), 500, 2500) * np.sin(np.pi * d / s) ** 2 * g


def golpe_pie(g=0.3):
    """Pisada firme sobre el escalón."""
    return paso(g, hueco=True)


def chasquido(g=0.06):
    """Microrrotura: chasquido seco y agudo."""
    d = dur(0.08)
    return hp(rng.standard_normal(len(d)), 2500) * np.exp(-d * 80) * g


def sierra(f, tt, arm=8, det=0.0):
    x = np.zeros_like(tt)
    for k in range(1, arm + 1):
        x += np.sin(2 * np.pi * f * k * (1 + det) * tt + k * 1.3) / k
    return x


# ------------------------------------------------------------------------------------ efectos del sol
def calidez(s, g=0.05):
    """Zumbido cálido y luminoso (luz del sol): acorde suave con brillo que respira."""
    d = dur(s)
    x = sum(np.sin(2 * np.pi * f * d + k) / (k + 1) for k, f in enumerate([nota(74), nota(78), nota(81), nota(86)]))
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * d)
    return lp(x, 4000) * am * np.sin(np.pi * d / s) ** 1.2 * g


def destello(g=0.08):
    """Rayo de luz: barrido agudo con brillo."""
    d = dur(0.6)
    f = 2400 + 3200 * (d / 0.6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d * 6) * (1 - np.exp(-d * 400))
    return (x + hp(rng.standard_normal(len(d)), 6000) * np.exp(-d * 14) * 0.3) * g


def pajaros(s, densidad=0.8, g=0.03):
    """Trinos lejanos de mañana."""
    x = np.zeros(int(s * SR))
    for _ in range(int(s * densidad)):
        p = rng.integers(0, max(1, len(x) - SR))
        n = rng.integers(2, 5)
        f0 = rng.uniform(2800, 4200)
        for k in range(n):
            d = dur(0.09)
            tr = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * np.sin(2 * np.pi * 28 * d)) * (1 + 0.15 * d / 0.09)) / SR) * np.sin(np.pi * d / 0.09)
            q = p + int(k * 0.12 * SR)
            x[q:q + len(tr)] += tr * rng.uniform(0.5, 1)
    return hp(x, 1500) * g


def grillos(s, g=0.02):
    """Noche: grillos suaves."""
    d = dur(s)
    pulso = (np.sin(2 * np.pi * 3.2 * d) > 0.6) * (np.sin(2 * np.pi * 42 * d) > 0)
    return lp(pulso.astype(float), 9000) * np.sin(2 * np.pi * 4300 * d) * g * np.clip(d / 0.8, 0, 1) * np.clip((s - d) / 0.8, 0, 1)


def sintesis(g=0.06):
    """Molécula que se forma: arpegio brillante corto."""
    x = np.zeros(int(0.6 * SR))
    for k, n in enumerate([81, 85, 88]):
        d = dur(0.4)
        y = np.sin(2 * np.pi * nota(n) * d) * np.exp(-d * 12) * (1 - np.exp(-d * 2000))
        q = int(k * 0.06 * SR)
        x[q:q + len(y)] += y
    return x * g


# ------------------------------------------------------------------------------------ música
mus_i = np.zeros(N)
mus_d = np.zeros(N)
BPM = 100
NEGRA = 60 / BPM

# dron grave (Re) cálido
dron = np.sin(2 * np.pi * 73.4 * t) * 0.5 + np.sin(2 * np.pi * 110.0 * t + 0.4) * 0.22 + np.sin(2 * np.pi * 146.8 * t + 1.1) * 0.12
dron *= (0.75 + 0.25 * np.sin(2 * np.pi * t / 8.0)) * np.clip(t / 2.0, 0, 1)
mus_i += dron * 0.16
mus_d += dron * 0.16

ACORDES = {
    'intro': [50, 62, 66, 69, 76],      # Re maj9
    'min5': [43, 55, 59, 62, 66],       # Sol maj7
    'min15': [47, 59, 62, 66, 69],      # Si m7
    'noche1': [40, 52, 55, 59, 66],     # Mi m9
    'sem1': [43, 55, 59, 62, 69],       # Sol maj9
    'mes1': [45, 57, 61, 66, 71],       # La 6/9
    'final': [50, 62, 66, 69, 76],      # Re maj9
}
pad_i = np.zeros(N)
pad_d = np.zeros(N)
for e in T['escenas']:
    a, b = e['inicio'], e['fin']
    env = tramo(a - 1.0, b + 1.0, 2.0, 2.0) if e['id'] != 'final' else tramo(a - 1.0, DUR - 0.2, 2.0, 4.0)
    sel = env > 0
    for k, n in enumerate(ACORDES[e['id']]):
        g = 0.2 / (1 + k * 0.25)
        pad_i[sel] += sierra(nota(n), t[sel], 8, -0.004) * g * env[sel]
        pad_d[sel] += sierra(nota(n), t[sel], 8, 0.004) * g * env[sel]
mus_i += lp(pad_i, 950) * 0.36
mus_d += lp(pad_d, 950) * 0.36

T_CIERRE = momento('¿Cuándo fue', '¿Cuándo')
for esc in ('intro', 'min5', 'min15', 'noche1', 'sem1', 'mes1', 'final'):
    a = ESC[esc]['inicio'] + (2.2 if esc == 'intro' else 0.3)
    b = ESC[esc]['fin'] - 0.2 if esc != 'final' else T_CIERRE - 0.3
    tranquilo = esc in ('noche1',)
    ac = ACORDES[esc]
    patron = [ac[1] + 12, ac[3] + 12, ac[2] + 24, ac[4] + 12, ac[2] + 12, ac[3] + 12]
    k = 0
    tt = a
    while tt < b:
        d = dur(NEGRA / 2 * 0.9)
        f = nota(patron[k % len(patron)])
        x = (np.sin(2 * np.pi * f * d) + 0.3 * np.sin(2 * np.pi * f * 2 * d) * np.exp(-d * 18)) * np.exp(-d * 10) * (1 - np.exp(-d * 900))
        poner(lp(x, 3600), tt, 0.024 * (1.4 if k % 4 == 0 else 1) * (0.6 if tranquilo else 1), 0.3 + 0.4 * ((k * 3) % 5) / 4, (mus_i, mus_d))
        tt += NEGRA / 2 * (2 if tranquilo else 1)
        k += 1
    if not tranquilo:
        tt = a
        while tt < b:
            d = dur(0.35)
            bombo = np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-d * 30)) / SR) * np.exp(-d * 9)
            poner(bombo, tt, 0.13 if esc != 'intro' else 0.08, 0.5, (mus_i, mus_d))
            tt += NEGRA
        tt = a + NEGRA / 2
        while tt < b:
            d = dur(0.06)
            x = hp(rng.standard_normal(len(d)), 7000) * np.exp(-d * 70) * 0.035
            poner(x, tt, 1, 0.62, (mus_i, mus_d))
            tt += NEGRA / 2 if esc in ('sem1', 'mes1') else NEGRA
    tt = a
    while tt < b:
        d = dur(NEGRA * 0.9)
        x = lp(sierra(nota(ac[0]), d, 6), 320) * np.exp(-d * 4) * (1 - np.exp(-d * 200))
        poner(x, tt, 0.08, 0.5, (mus_i, mus_d))
        tt += NEGRA * (2 if tranquilo else 1)

for k, n in enumerate([50, 62, 66, 69, 74, 78]):
    d = dur(6.0)
    x = np.sin(2 * np.pi * nota(n + 12) * d) * np.exp(-d * 0.6) * (1 - np.exp(-d * 40)) * 0.05
    poner(x, T_CIERRE + k * 0.07, 1, 0.25 + k * 0.1, (mus_i, mus_d))


# ------------------------------------------------------------------------------------ efectos sincronizados
def latidos(a, b, per=LATIDO, g=0.4):
    x = a + 0.2
    while x < b:
        poner(latido(), x, g, 0.5)
        x += per


# título e intro: amanece
poner(subida(1.2) * 0.6, -0.6, 0.45)
poner(impacto(), 0.3, 0.55)
poner(pajaros(TOMA['intro'][3] - 0.5, 0.9, 0.025), 0.5, 1, 0.5)
poner(calidez(4.0, 0.04), 1.0, 1, 0.5)
poner(escaner(3.2), momento('Vamos', 'dentro') - 0.6, 0.8, 0.5)
poner(destello(0.07), momento('Vamos', 'rayo'), 1, 0.6)

# 5 minutos · ojo: la luz viaja al reloj
a, b = TOMA['ojo'][2], TOMA['ojo'][3]
poner(pajaros(b - a, 0.5, 0.02), a, 1, 0.5)
poner(destello(0.08), momento('5 minutos', 'luz'), 1, 0.45)
poner(barrido(1.2, 600, 1800, 0.04), momento('5 minutos', 'ojos'), 1, 0.5)
poner(reloj(0.09), momento('5 minutos', 'reloj'), 1, 0.5)
poner(reloj(0.07), momento('5 minutos', 'reloj') + 0.5, 1, 0.5)

# 5 minutos · melatonina que se apaga
a, b = TOMA['melatonina'][2], TOMA['melatonina'][3]
poner(ding(nota(78), 0.07), momento('Le dice', 'día'), 1, 0.45)
poner(barrido(1.6, 900, 220, 0.045), momento('Le dice', 'melatonina') - 0.2, 1, 0.5)
poner(subida(1.0) * 0.35, momento('Le dice', 'despejas') - 0.8, 0.5)
poner(ding(nota(86), 0.07), momento('Le dice', 'despejas'), 1, 0.55)

# 15 minutos · piel: rayos UVB y vitamina D
a, b = TOMA['piel'][2], TOMA['piel'][3]
poner(calidez(b - a, 0.035), a, 1, 0.5)
for k in range(5):
    poner(destello(0.04), momento('15 minutos', 'rayos') + k * 0.35, 1, 0.3 + k * 0.1)
x = momento('15 minutos', 'vitamina') - 0.2
while x < b - 0.2:
    poner(sintesis(0.035), x, 1, rng.uniform(0.3, 0.7))
    x += rng.uniform(0.35, 0.6)

# 15 minutos · hígado y riñones la activan
a, b = TOMA['organos'][2], TOMA['organos'][3]
poner(flujo(b - a, 0.9), a, 1, 0.5)
poner(bloop(260, 0.12), momento('Después', 'hígado'), 1, 0.4)
poner(bloop(300, 0.12), momento('Después', 'riñones'), 1, 0.6)
poner(subida(1.0) * 0.35, momento('Después', 'activa') - 0.8, 0.5)
poner(ding(nota(81), 0.08), momento('Después', 'activa'), 1, 0.5)

# 1 noche: grillos, calma, melatonina que llega
a, b = TOMA['noche'][2], TOMA['noche'][3]
poner(grillos(b - a, 0.018), a, 1, 0.5)
poner(reloj(0.07), momento('1 noche', 'reloj'), 1, 0.5)
poner(barrido(1.8, 220, 700, 0.035), momento('1 noche', 'melatonina') - 0.2, 1, 0.5)
poner(respiro(2.2, False, 0.6), momento('1 noche', 'dormirte') - 0.2, 1, 0.5)

# 1 semana · serotonina en la sangre
a, b = TOMA['serotonina'][2], TOMA['serotonina'][3]
latidos(a, b, LATIDO, 0.3)
poner(flujo(b - a, 1.1), a, 1, 0.5)
x = momento('1 semana', 'serotonina')
for k in range(6):
    poner(pop(rng.uniform(700, 1100), 0.05), x + k * 0.22, 1, rng.uniform(0.3, 0.7))
poner(ding(nota(83), 0.07), momento('1 semana', 'mayor'), 1, 0.5)

# 1 semana · sinapsis del ánimo
a, b = TOMA['animo'][2], TOMA['animo'][3]
x = a + 0.3
while x < b:
    poner(chispa(0.05), x, 1, rng.uniform(0.3, 0.7))
    x += rng.uniform(0.25, 0.5)
poner(zap(0.06), momento('Es un mensajero', 'químico'), 1, 0.5)
poner(sintesis(0.05), momento('Es un mensajero', 'ánimo'), 1, 0.5)

# 1 mes · intestino absorbe calcio
a, b = TOMA['intestino'][2], TOMA['intestino'][3]
poner(gorgoteo(b - a, 0.6) * 0.5, a, 1, 0.5)
x = momento('1 mes', 'calcio') - 0.3
while x < b:
    poner(cristalitos(0.04), x, 1, rng.uniform(0.3, 0.7))
    x += rng.uniform(0.1, 0.25)

# 1 mes · huesos que se refuerzan
a, b = TOMA['huesos'][2], TOMA['huesos'][3]
for k, p in enumerate(['calcio', 'fuertes', 'huesos']):
    poner(toc_hueso(0.08), momento('Y ese calcio', p), 1, 0.35 + k * 0.15)
poner(subida(1.0) * 0.35, momento('Y ese calcio', 'huesos') - 0.8, 0.5)

# 1 mes · factores: hora, estación, piel
a, b = TOMA['factores'][2], TOMA['factores'][3]
poner(calidez(b - a, 0.03), a, 1, 0.5)
for k, p in enumerate(['hora', 'estación', 'piel']):
    poner(ping(880 + k * 220, 0.1), momento('Cuánta vitamina', p), 1, 0.3 + k * 0.2)

# final · quemadura: aviso
a, b = TOMA['quemadura'][2], TOMA['quemadura'][3]
poner(siseo(1.6) * 0.6, momento('Pero no te quemes', 'quemes'), 1, 0.5)
for p in ('daña', 'cáncer'):
    x = momento('Pero no te quemes', p)
    poner(ping(330, 0.11), x, 1, 0.5)
    poner(ping(311, 0.07), x + 0.18, 1, 0.5)

# final · sombrilla y cierre
a, b = TOMA['final'][2], TOMA['final'][3]
poner(roce(0.8, 0.06), momento('Nunca mires', 'protégete') - 0.3, 1, 0.5)
poner(whoosh(1.0, True, 0.5), momento('Nunca mires', 'protégete') - 0.2, 0.3, 0.5)
poner(pajaros(b - a, 0.4, 0.015), a, 1, 0.5)
poner(impacto() * 0.45, T_CIERRE, 0.5)
poner(subida(1.2) * 0.35, T_CIERRE - 1.2, 0.5)

# transiciones entre tomas (whoosh) y golpe con cada hito
for i, (esc, toma, a, b) in enumerate(TOMAS):
    if i == 0:
        continue
    nueva = TOMAS[i - 1][0] != esc
    poner(whoosh(1.3 if nueva else 0.9, i % 2 == 0), a - (0.8 if nueva else 0.5), 0.5 if nueva else 0.38, 0.4 + 0.2 * (i % 2))
    if nueva and esc != 'final':
        poner(impacto(), a + 0.15, 0.6)
        poner(ding(1318, 0.13), a + 0.4, 1, 0.45)
        poner(ding(1760, 0.08), a + 0.45, 1, 0.55)
        for k in range(6):
            poner(tic(2200 + k * 90, 0.05), a + 0.4 + k * 0.11, 1, 0.3 + k * 0.05)

# ------------------------------------------------------------------------------------ mezcla
def reverb(x, seg=3.0, semilla=0):
    r = np.random.default_rng(semilla)
    d = dur(seg)
    ir = r.standard_normal(len(d)) * np.exp(-d * 6.9 / seg)
    ir = lp(ir, 5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    return fftconvolve(x, ir)[: len(x)]


mi = mus_i + reverb(mus_i, 3.5, 1) * 0.5
md = mus_d + reverb(mus_d, 3.5, 2) * 0.5
fi = I + reverb(I, 1.8, 3) * 0.25
fd = D + reverb(D, 1.8, 4) * 0.25

# hueco para la voz: la música baja (−6 dB) y los efectos algo menos donde va cada frase
voz = np.zeros(N)
for f in T['frases']:
    voz = np.maximum(voz, tramo(f['inicio'] - 0.15, f['fin'] + 0.25, 0.25, 0.4))
mi *= 1 - 0.5 * voz
md *= 1 - 0.5 * voz
fi *= 1 - 0.2 * voz
fd *= 1 - 0.2 * voz

L = hp(mi * 0.8 + fi, 25)
R = hp(md * 0.8 + fd, 25)
env = np.clip((DUR - t) / 2.2, 0, 1) * np.clip(t / 0.05, 0, 1)
mezcla = np.stack([L * env, R * env], axis=1)
# limitador suave y nivel con margen para la voz
mezcla = np.tanh(mezcla / np.percentile(np.abs(mezcla), 99.95) * 0.9) * 0.6

os.makedirs(os.path.join(RAIZ, 'public/sol'), exist_ok=True)
ruta_wav = os.path.join(RAIZ, 'public/sol/banda.wav')
with wave.open(ruta_wav, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mezcla * 32767).astype('<i2').tobytes())
print('banda.wav', round(DUR, 2), 's ·', len(TOMAS), 'tomas')

video = os.path.join(RAIZ, 'out/sol-15-minutos.mp4')
salida = os.path.join(RAIZ, 'out/sol-15-minutos-efectos.mp4')
if os.path.exists(video):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', ruta_wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                    '-shortest', '-movflags', '+faststart', salida], check=True)
    print('vídeo con efectos:', os.path.relpath(salida, RAIZ))

# ------------------------------------------------------------------------------------ con tu voz
# Si existe public/sol/voz.wav (tools/voz_sol.py), mezcla voz + música + efectos y normaliza
# a -14 LUFS (nivel habitual de TikTok/Reels/Shorts).
ruta_voz = os.path.join(RAIZ, 'public/sol/voz.wav')
if os.path.exists(ruta_voz):
    with wave.open(ruta_voz) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    # voz algo más presente: limpia graves y realza la inteligibilidad
    v = hp(v, 80)
    v = v + bp(v, 2500, 5000) * 0.25
    hablando = np.abs(v) > 1e-4
    v = v / (np.sqrt(np.mean(v[hablando] ** 2)) or 1) * 0.12
    mix = mezcla * 0.55 + np.stack([v, v], axis=1)
    mix = np.tanh(mix / 0.95) * 0.95
    ruta_mix = os.path.join(RAIZ, 'public/sol/mezcla.wav')
    with wave.open(ruta_mix, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    print('mezcla con voz: public/sol/mezcla.wav')
    if os.path.exists(video):
        final = os.path.join(RAIZ, 'out/sol-15-minutos-final.mp4')
        # loudnorm en dos pasadas: primero mide y después corrige con esas medidas (nivel exacto)
        med = subprocess.run(['ffmpeg', '-hide_banner', '-i', ruta_mix, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                             capture_output=True, text=True).stderr
        m = json.loads(med[med.rindex('{'):med.rindex('}') + 1])
        filtro_ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                     f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', ruta_mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                        '-af', filtro_ln, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final], check=True)
        print('vídeo final con voz:', os.path.relpath(final, RAIZ))


