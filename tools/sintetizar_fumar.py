"""
Música y efectos de sonido de "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?".

Todo se sintetiza con numpy/scipy (sin muestras externas) y se sincroniza con las escenas, las tomas,
las frases y los eventos del vídeo (src/videos/fumar/tiempos.json y plan.json). La música baja donde
suena la voz.

Escribe:
    public/fumar/banda.wav              música + efectos (estéreo, 48 kHz)
    public/fumar/mezcla.wav             voz + música + efectos (si existe public/fumar/voz.wav)
    out/dejar-de-fumar-efectos.mp4      vídeo con la banda (sin voz)
    out/dejar-de-fumar-final.mp4        vídeo final con voz, música y efectos (-14 LUFS)

Uso:  python3 tools/sintetizar_fumar.py      (después de tools/voz_fumar.py y tools/render_fumar.sh)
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

T = json.load(open(os.path.join(RAIZ, 'src/videos/fumar/tiempos.json'), encoding='utf-8'))
PLAN = json.load(open(os.path.join(RAIZ, 'src/videos/fumar/plan.json'), encoding='utf-8'))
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
    """Igual que TOMAS_FUMAR en VideoFumar.tsx: cada toma empieza al inicio de su escena o antes de una palabra."""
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


# ------------------------------------------------------------------------------------ música
mus_i = np.zeros(N)
mus_d = np.zeros(N)


def sierra(f, tt, arm=8, det=0.0):
    x = np.zeros_like(tt)
    for k in range(1, arm + 1):
        x += np.sin(2 * np.pi * f * k * (1 + det) * tt + k * 1.3) / k
    return x


# dron grave (Re) que respira; se aclara hacia el final
dron = np.sin(2 * np.pi * 73.4 * t) * 0.5 + np.sin(2 * np.pi * 146.8 * t + 0.4) * 0.3 + np.sin(2 * np.pi * 220.0 * t + 1.1) * 0.08
dron *= (0.75 + 0.25 * np.sin(2 * np.pi * t / 7.0)) * np.clip(t / 2.5, 0, 1)
fin_dron = 1 - tramo(ESC['mes1']['inicio'], DUR + 5, 6, 0.1) * 0.6
mus_i += dron * 0.24 * fin_dron
mus_d += dron * 0.24 * fin_dron

# de lo gris a lo luminoso: menor y tenso al principio, mayor y abierto al final
ACORDES = {
    'intro': [38, 50, 53, 57, 64],      # Rem(add9): el humo
    'm20': [46, 58, 62, 65, 69],        # Sib maj7: el corazón se calma
    'h12': [43, 55, 58, 62, 65],        # Sol m9
    'd3': [40, 52, 55, 58, 62],         # Mi semidisminuido: lo más duro
    'mes1': [36, 48, 52, 55, 59, 62],   # Do maj9: respiras mejor
    'ano1': [45, 57, 60, 64, 67],       # La m7
    'final': [41, 53, 57, 60, 64, 67],  # Fa maj9: luz
}
pad_i = np.zeros(N)
pad_d = np.zeros(N)
for e in T['escenas']:
    a, b = e['inicio'], e['fin']
    env = tramo(a - 1.0, b + 1.0, 2.0, 2.0) if e['id'] != 'final' else tramo(a - 1.0, DUR - 0.2, 2.0, 4.0)
    sel = env > 0
    for k, n in enumerate(ACORDES[e['id']]):
        g = 0.2 / (1 + k * 0.25)
        pad_i[sel] += sierra(nota(n), t[sel], 8, -0.0035) * g * env[sel]
        pad_d[sel] += sierra(nota(n), t[sel], 8, 0.0035) * g * env[sel]
mus_i += lp(pad_i, 850) * 0.42
mus_d += lp(pad_d, 850) * 0.42

# arpegio tipo marimba: se calma a los 20 minutos, se agita el día 3 y se abre al mes y al año
for esc, bpm, brillo_arp in (('m20', 92, 0.8), ('h12', 100, 0.9), ('d3', 120, 0.75), ('mes1', 104, 1.1), ('ano1', 108, 1.2)):
    a, b = ESC[esc]['inicio'] + 0.4, ESC[esc]['fin'] - 0.2
    paso = 60 / bpm / 4
    ac = ACORDES[esc]
    patron = [ac[1] + 12, ac[2] + 12, ac[3] + 12, ac[4] + 12, ac[3] + 12, ac[2] + 12]
    k = 0
    tt = a
    while tt < b:
        d = dur(paso * 0.95)
        f = nota(patron[k % len(patron)])
        x = (np.sin(2 * np.pi * f * d) + 0.3 * np.sin(2 * np.pi * f * 4 * d) * np.exp(-d * 40)) * np.exp(-d * 13) * (1 - np.exp(-d * 600))
        x = lp(x, 2600 * brillo_arp)
        g = 0.032 * (1.4 if k % 4 == 0 else 1)
        poner(x, tt, g, 0.25 + 0.5 * ((k * 3) % 5) / 4, (mus_i, mus_d))
        tt += paso
        k += 1
    tt = a
    while tt < b:
        d = dur(60 / bpm * 0.8)
        x = lp(sierra(nota(ac[0]), d, 6), 300) * np.exp(-d * 5) * (1 - np.exp(-d * 200))
        poner(x, tt, 0.09, 0.5, (mus_i, mus_d))
        tt += 60 / bpm

# campanitas en las tomas microscópicas y de los pulmones sanos
micro = {'globulo', 'cilios', 'pulmonSano', 'oxigeno'}
escala = [62, 65, 67, 69, 72, 74, 77]
for (_, toma, a, b) in TOMAS:
    if toma not in micro:
        continue
    for i in range(int((b - a) * 2.0)):
        f = nota(escala[rng.integers(len(escala))])
        d = dur(1.6)
        x = np.sin(2 * np.pi * f * d) * np.exp(-d * 3) * (1 - np.exp(-d * 200)) * 0.04
        poner(x, a + i / 2.0 + rng.uniform(0, 0.1), 1, rng.uniform(0.15, 0.85), (mus_i, mus_d))

# acorde final luminoso con "ES HOY"
t_cierre = momento('El mejor', 'El')
for k, n in enumerate([53, 57, 60, 64, 67, 72]):
    d = dur(6.0)
    x = np.sin(2 * np.pi * nota(n) * d) * np.exp(-d * 0.6) * (1 - np.exp(-d * 40)) * 0.055
    poner(x, t_cierre + k * 0.07, 1, 0.25 + k * 0.1, (mus_i, mus_d))


# ------------------------------------------------------------------------------------ efectos sincronizados
def rel(toma, frase, palabra):
    return momento(frase, palabra) - TOMA[toma][2]


def latidos_ritmo(a, b, ritmo, g=0.5):
    """Latidos en los picos de latido(tt, 0) de la animación, con tt = ∫ ritmo(t) dt (t relativo a la toma)."""
    tt, fase, k = 0.0, 0.0, 0
    paso = 1 / 600
    while tt < b - a:
        if fase >= k * LATIDO + 0.06:
            poner(latido(), a + tt - 0.02, g, 0.5)
            k += 1
        fase += ritmo(tt) * paso
        tt += paso


def respiraciones(a, b, g=1.0):
    """Inspiración en la primera mitad de cada ciclo de 4,2 s (respira() de la animación) y espiración en la segunda."""
    k = 0
    while a + k * 4.2 < b:
        poner(respiro(2.0, True, g), a + k * 4.2 + 0.05, 1, 0.45)
        poner(respiro(2.0, False, g * 0.8), a + k * 4.2 + 2.15, 1, 0.55)
        k += 1


# título: subida + golpe
poner(subida(1.2), -0.6, 0.5)
poner(impacto(), 0.3, 0.55)
for k in range(4):
    poner(whoosh(0.5, True, 0.8), 0.25 + k * 0.25, 0.22, 0.3 + k * 0.15)

# introducción: la brasa crepita, humo, barrido de rayos X y latidos; con "último cigarrillo" se apaga
a, b = TOMA['intro'][2], TOMA['intro'][3]
t_ult = momento('Vamos', 'último')
poner(crepitar(t_ult + 0.6), 0.1, 0.5, 0.7)
poner(respiro(2.2, False, 1.2), 1.4, 1, 0.6)
poner(escaner(3.2), 2.8, 0.9, 0.5)
# el corazón del holograma late con latido(t, 0.4): picos en t = 0,46 + k·0,92
for k in range(6, 12):
    if 0.46 + k * LATIDO < b:
        poner(latido(), 0.44 + k * LATIDO, 0.3, 0.5)
poner(siseo(1.6), t_ult + 0.2, 1, 0.7)

# 20 minutos · corazón: latidos rápidos que se calman (mismo ritmo que la animación)
a, b = TOMA['corazon'][2], TOMA['corazon'][3] + 0.45
mb = rel('corazon', '20 minutos', 'bajar')
latidos_ritmo(a, b, lambda x: 1.36 - 0.25 * float(entre(x, mb - 0.2, mb + 3.2)), 0.55)
poner(barrido(2.4, 520, 330, 0.05), a + mb, 1, 0.5)

# 20 minutos · arteria: se estrecha (tensión) y se relaja (aire)
a, b = TOMA['arteria'][2], TOMA['arteria'][3]
poner(flujo(b - a + 0.5, 1.4), a, 1, 0.5)
te = momento('La nicotina', 'estrecha')
poner(lp(sierra(98, dur(1.2), 6), 700) * np.exp(-dur(1.2) * 2) * 0.22, te - 0.2, 1, 0.5)
poner(barrido(1.0, 300, 180, 0.05), te - 0.2, 1, 0.5)
ts = momento('La nicotina', 'Sin')
poner(subida(1.4) * 0.5, ts - 0.4, 0.5)
poner(respiro(2.0, False, 1.0), ts + 0.6, 1, 0.5)
for k, n in enumerate([70, 74, 77]):
    poner(ding(nota(n), 0.06), momento('La nicotina', 'relajarse') + k * 0.07, 1, 0.3 + k * 0.2)

# 12 horas · sangre: flujo, latidos y limpieza con "niveles normales"
a, b = TOMA['sangreCO'][2], TOMA['sangreCO'][3]
poner(flujo(b - a + 0.6), a, 1, 0.5)
for k in range(int((b - a) / LATIDO) + 1):
    poner(latido(), a + 0.2 + k * LATIDO, 0.28, 0.5)
tn = momento('12 horas', 'normales')
poner(subida(1.2) * 0.5, tn - 1.0, 0.5)
for k in range(8):
    poner(brillo_sonoro(1320 + k * 110, 0.05), tn - 0.2 + k * 0.12, 1, rng.uniform(0.2, 0.8))

# 12 horas · glóbulo: el CO se pega (clics) y el oxígeno rebota (bloops)
a, b = TOMA['globulo'][2], TOMA['globulo'][3]
tp, tq = rel('globulo', 'Este gas', 'pega'), rel('globulo', 'Este gas', 'quita')
for i in range(22):
    poner(acople(), a + tp + 0.4 + rnd_js(i) * 1.4 - 0.05, 0.7, 0.3 + 0.4 * rnd_js(i + 2))
rebotes = []
for i in range(26):
    per = 2.2 + rnd_js(i) * 0.8
    for k in range(-2, 6):
        x = tq - 1.2 + (k + 0.5 - rnd_js(i + 1)) * per
        if tq - 0.2 < x < b - a - 0.2:
            rebotes.append(x)
for x in sorted(rebotes)[:16]:
    poner(bloop(rng.uniform(500, 800), 0.07), a + x, 1, rng.uniform(0.2, 0.8))

# 12 horas · oxígeno: una ola luminosa recorre el cuerpo
a, b = TOMA['oxigeno'][2], TOMA['oxigeno'][3]
poner(subida(b - a) * 0.45, a + 0.3, 0.5)
poner(respiro(2.2, True, 1.0), a + 0.2, 1, 0.5)
for k in range(10):
    poner(brillo_sonoro(1180 + k * 120, 0.045), a + 0.5 + k * (b - a - 0.8) / 10, 1, rng.uniform(0.2, 0.8))

# 3 días · la nicotina sale: chispitas que se van apagando
a, b = TOMA['nicotinaSale'][2], TOMA['nicotinaSale'][3]
for i in range(40):
    x = a + 0.4 + (i / 40) ** 1.4 * (b - a - 0.6)
    poner(pop(rng.uniform(900, 1600), 0.08 * (1 - i / 48)), x, 1, rng.uniform(0.15, 0.85))
poner(whoosh(1.4, False, 0.7), a + 0.3, 0.25, 0.5)
poner(ping(587, 0.12), momento('3 días', 'duro') - 0.1, 1, 0.5)

# 3 días · ansia: un golpe por cada ataque de ganas (mismos instantes que la animación)
a, b = TOMA['ansia'][2], TOMA['ansia'][3]
m = {k: rel('ansia', f, p) for k, (f, p) in {'ansiedad': ('Tu cerebro', 'ansiedad'), 'irrita': ('Tu cerebro', 'irritabilidad'), 'ganas': ('Tu cerebro', 'ganas'), 'pero': ('Pero cada', 'Pero')}.items()}
d_ansia = b - a + 14 / 30
ataques = [(m['ansiedad'], 0.8), (m['irrita'], 0.9), (m['ganas'], 1.0)]
s, k = m['pero'] + 0.3, 0
while s < d_ansia - 0.6:
    ataques.append((s, 0.75 * 0.7 ** k))
    s += 1.25
    k += 1
for x, g in ataques:
    poner(latido_cabeza(), a + x - 0.03, 0.55 * g, 0.5)
for k in range(3):
    poner(glitch(0.13), a + m['irrita'] + k * 0.18, 1, 0.3 + k * 0.2)
poner(barrido(1.6, 300, 600, 0.05), momento('Pero cada', 'débiles'), 1, 0.5)

# 1 mes · pulmones: respiración y hollín que sale
a, b = TOMA['pulmones'][2], TOMA['pulmones'][3]
respiraciones(a, b + 0.3, 0.9)

# 1 mes · cilios: barrido rítmico al ritmo del batido (sin(7t): 1,11 Hz)
a, b = TOMA['cilios'][2], TOMA['cilios'][3]
k = 0
while k * (2 * np.pi / 7) < b - a:
    x = a + k * (2 * np.pi / 7)
    g = 0.3 + 0.7 * float(entre((x - a), 0.3, (b - a) * 0.7))
    d = dur(0.5)
    poner(bp(rng.standard_normal(len(d)), 1500, 5000) * np.sin(np.pi * d / 0.5) ** 2 * 0.05 * g, x, 1, 0.3 + 0.4 * (k % 2))
    k += 1

# 1 mes · respira: respiraciones hondas y aire limpio
a, b = TOMA['respira'][2], TOMA['respira'][3]
respiraciones(a, b + 0.3, 1.4)
for x, f in [(momento('Toses', 'Toses'), 740), (momento('Toses', 'respiras'), 830), (momento('Toses', 'escaleras'), 930), (momento('Hasta la', 'olfato'), 1040)]:
    poner(ping(f, 0.12), x - 0.15, 1, 0.35)

# 1 año · corazón sano: latido tranquilo (t × 1,05 en la animación)
a, b = TOMA['corazonSano'][2], TOMA['corazonSano'][3] + 0.45
latidos_ritmo(a, b, lambda x: 1.05, 0.45)
for x in (momento('1 año', 'mitad'), momento('Y a los', 'mitad')):
    for k in range(10):
        poner(tic(2400 - k * 120, 0.05), x - 0.5 + k * 0.12, 1, 0.55)
    poner(ding(1318, 0.12), x + 0.75, 1, 0.45)

# final: el cigarrillo cae y se apaga; consejos y cierre
a = TOMA['final'][2]
poner(golpe_mesa() * 0.35, a + 1.4, 1, 0.65)
poner(siseo(2.0), a + 1.3, 1, 0.65)
for k, x in enumerate([momento('Nunca es', 'primer'), momento('Y no tienes', 'ayuda')]):
    poner(ding(1318 + k * 250, 0.1), x, 1, 0.4 + k * 0.2)
poner(impacto() * 0.45, t_cierre, 0.5)
poner(subida(1.2) * 0.35, t_cierre - 1.2, 0.5)
poner(respiro(2.6, True, 1.2), t_cierre + 1.2, 1, 0.5)

# transiciones entre tomas (whoosh) y golpe con cada hito
for i, (esc, toma, a, b) in enumerate(TOMAS):
    if i == 0:
        continue
    nueva = TOMAS[i - 1][0] != esc
    poner(whoosh(1.3 if nueva else 0.9, i % 2 == 0), a - (0.8 if nueva else 0.5), 0.55 if nueva else 0.4, 0.4 + 0.2 * (i % 2))
    if nueva and esc != 'final':
        poner(impacto(), a + 0.15, 0.6)
        poner(ding(1318, 0.14), a + 0.4, 1, 0.45)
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

os.makedirs(os.path.join(RAIZ, 'public/fumar'), exist_ok=True)
ruta_wav = os.path.join(RAIZ, 'public/fumar/banda.wav')
with wave.open(ruta_wav, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mezcla * 32767).astype('<i2').tobytes())
print('banda.wav', round(DUR, 2), 's ·', len(TOMAS), 'tomas')

video = os.path.join(RAIZ, 'out/dejar-de-fumar.mp4')
salida = os.path.join(RAIZ, 'out/dejar-de-fumar-efectos.mp4')
if os.path.exists(video):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', ruta_wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                    '-shortest', '-movflags', '+faststart', salida], check=True)
    print('vídeo con efectos:', os.path.relpath(salida, RAIZ))

# ------------------------------------------------------------------------------------ con tu voz
# Si existe public/fumar/voz.wav (tools/voz_fumar.py), mezcla voz + música + efectos y normaliza
# a -14 LUFS (nivel habitual de TikTok/Reels/Shorts).
ruta_voz = os.path.join(RAIZ, 'public/fumar/voz.wav')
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
    ruta_mix = os.path.join(RAIZ, 'public/fumar/mezcla.wav')
    with wave.open(ruta_mix, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    print('mezcla con voz: public/fumar/mezcla.wav')
    if os.path.exists(video):
        final = os.path.join(RAIZ, 'out/dejar-de-fumar-final.mp4')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', ruta_mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final], check=True)
        print('vídeo final con voz:', os.path.relpath(final, RAIZ))

