"""Música pícara de casino para «Felicidades, volviste con él»: contrabajo pizzicato, chasquidos, escobillas y vibráfono."""
import subprocess, sys
import numpy as np
SR, DUR, BPM = 44100, 74.0, 112
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(3); T = 60 / BPM
def pon(x, t, v=1.0, pan=0.0):
    a = int(t * SR)
    if a >= N or a < 0: return
    x = x[:N - a]; L[a:a+len(x)] += x * v * (1 - max(0, pan)); R[a:a+len(x)] += x * v * (1 + min(0, pan))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pizz(m, d=.5, br=.5):  # cuerda pulsada (Karplus-Strong)
    p = int(SR / hz(m)); n = int(SR * d); b = rng.uniform(-1, 1, p); b = np.convolve(np.r_[b, b], np.ones(5) / 5, "same")[:p]; o = np.empty(n)
    for i in range(0, n, p):
        s = min(p, n - i); o[i:i+s] = b[:s]; b = .996 * (br * b + (1 - br) * np.roll(b, 1))
    return o * np.minimum(1, np.arange(n) / 60) * np.exp(-np.arange(n) / SR * 3.2) * np.minimum(1, (n - np.arange(n)) / 900)
def vibra(m, d=1.3):
    t = np.arange(int(SR * d)) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*4*f*t) * np.exp(-t*9)) * np.exp(-t*2.8) * (1 + .18*np.sin(2*np.pi*5.5*t)) * np.minimum(1, t/.004)
def chasquido():
    t = np.arange(int(SR * .12)) / SR; x = rng.normal(0, 1, len(t)); x = x - np.convolve(x, np.ones(14) / 14, "same")
    return x * np.exp(-t * 75) + .6 * np.sin(2*np.pi*1900*t) * np.exp(-t*90)
def escoba(d=.16):
    t = np.arange(int(SR * d)) / SR; x = rng.normal(0, 1, len(t)); x = np.diff(x, prepend=0); return x * np.sin(np.pi * t / d) ** 2
# Am – F – Dm – E7, bajo caminante cromático; swing
C = [(45, [45,48,52,51], [60,64,67]), (41, [41,45,48,44], [57,60,64]), (38, [38,41,45,44], [57,60,65]), (40, [40,44,47,46], [56,62,64])]
silencios = [(44.9, 46.5), (66.2, 68.3)]  # huecos de comedia: «Está durmiendo» y «ni te contestó»
calla = lambda t: any(a <= t < b for a, b in silencios)
comp = 0
while comp * 4 * T < DUR - 1:
    t0 = comp * 4 * T; _, bajo, ac = C[comp % 4]; plena = comp >= 2
    for i, m in enumerate(bajo):
        t = t0 + i * T
        if not calla(t): pon(pizz(m, .62), t, .85)
        if i == 3 and comp % 2 and not calla(t): pon(pizz(m + 12, .25), t + T * .66, .3)
    for i in (1, 3):
        t = t0 + i * T
        if not calla(t): pon(chasquido(), t, .13, .25)
    if plena:
        for i in range(4):
            for sw, v in ((0, .055), (.66, .035)):
                t = t0 + (i + sw) * T
                if not calla(t): pon(escoba(), t, v, -.3)
        for g, i in ((0, 1.66), (1, 3.66)) if comp % 2 else ((0, 0.66),):
            t = t0 + i * T
            if not calla(t): [pon(vibra(m + 12), t + k * .012, .055, .35 - .3 * k) for k, m in enumerate(ac)]
    if comp % 4 == 3:
        for k, m in enumerate([76, 75, 74, 71]):
            t = t0 + (2 + k * .5) * T
            if not calla(t): pon(pizz(m, .3), t, .2, -.4)
    comp += 1
for k, m in enumerate([57, 60, 64, 69, 72]): pon(vibra(m + 12, 2), 72.9 + k * .03, .09)
x = np.stack([L, R], 1); d = int(.028 * SR); x[d:, 0] += .16 * x[:-d, 1]; x[d:, 1] += .16 * x[:-d, 0]
x = np.tanh(x / np.abs(x).max() * 1.6) * .8; x[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-18:TP=-2", "-ar", "44100", "-b:a", "160k", sys.argv[1]], input=x.astype(np.float32).tobytes(), check=True)
