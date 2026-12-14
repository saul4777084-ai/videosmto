"""Música de fondo alegre y ligera (estilo recopilatorio de TikTok) con escala pentatónica japonesa.
Uso: python3 scripts/musica_pop.py public/sfx/musica_pop.wav [segundos]
"""
import sys
import wave

import numpy as np

FS = 44100
BPM = 118
BEAT = 60 / BPM


def env(n, ataque=0.004, caida=0.25):
    t = np.arange(n) / FS
    a = np.minimum(1, t / ataque)
    return a * np.exp(-t / caida)


def nota(f, d, caida=0.25, brillo=3):
    n = int(d * FS)
    t = np.arange(n) / FS
    x = sum(np.sin(2 * np.pi * f * k * t) / k**1.6 for k in range(1, brillo + 1))
    return x * env(n, caida=caida)


def bombo(d=0.35):
    n = int(d * FS)
    t = np.arange(n) / FS
    f = 50 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / FS) * np.exp(-t * 9)


def caja(d=0.2):
    n = int(d * FS)
    rng = np.random.default_rng(1)
    r = rng.standard_normal(n)
    r = np.convolve(r, [1, -0.8], "same")
    return r * np.exp(-np.arange(n) / FS * 22) * 0.5


def charles(d=0.06):
    n = int(d * FS)
    rng = np.random.default_rng(2)
    r = np.diff(rng.standard_normal(n + 1))
    return r * np.exp(-np.arange(n) / FS * 70) * 0.25


def poner(base, x, t, v=1.0):
    i = int(t * FS)
    j = min(len(base), i + len(x))
    if i < len(base):
        base[i:j] += x[: j - i] * v


def main():
    salida = sys.argv[1]
    dur = float(sys.argv[2]) if len(sys.argv) > 2 else 64
    total = np.zeros(int((dur + 1) * FS))
    # do mayor pentatónico (yo): do re mi sol la
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    acordes = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]  # C Am F G
    bajos = [36, 33, 41, 43]
    melodia = [72, 74, 76, 79, 76, 74, 72, 69, 72, 76, 79, 81, 79, 76, 74, 72]
    compas = 4 * BEAT
    n_compases = int(dur / compas) + 1
    for c in range(n_compases):
        t0 = c * compas
        k = c % 4
        for b in range(4):
            poner(total, bombo(), t0 + b * BEAT, 0.9 if b in (0, 2) else 0.6)
            if b in (1, 3):
                poner(total, caja(), t0 + b * BEAT, 0.55)
            for h in range(2):
                poner(total, charles(), t0 + b * BEAT + h * BEAT / 2, 0.8 if h else 0.5)
            poner(total, nota(hz(bajos[k]), BEAT * 0.9, caida=0.3, brillo=2), t0 + b * BEAT, 0.45)
        # acordes en contratiempo (pluck)
        for b in range(4):
            for m in acordes[k]:
                poner(total, nota(hz(m), BEAT * 0.5, caida=0.09, brillo=4), t0 + b * BEAT + BEAT / 2, 0.12)
        # melodía tipo marimba cada dos compases, a partir del compás 2
        if c >= 2:
            for i in range(8):
                m = melodia[(c % 2) * 8 + i]
                poner(total, nota(hz(m + 12), BEAT * 0.5, caida=0.12, brillo=2), t0 + i * BEAT / 2, 0.16)
    total = total[: int(dur * FS)]
    fade = int(1.5 * FS)
    total[-fade:] *= np.linspace(1, 0, fade)
    total /= np.max(np.abs(total)) + 1e-9
    total *= 0.85
    pcm = (total * 32767).astype(np.int16)
    with wave.open(salida, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(FS)
        w.writeframes(pcm.tobytes())
    print("Guardado", salida, f"{dur:.1f}s")


if __name__ == "__main__":
    main()
