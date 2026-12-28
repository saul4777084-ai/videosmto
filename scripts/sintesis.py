"""Piezas de síntesis de sonido compartidas por audio_mordida.py y audio_bocados.py."""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def filtro(x, tipo, f, orden=2):
    return sosfilt(butter(orden, f, tipo, fs=SR, output="sos"), x)


def ruido(d):
    return rng.standard_normal(int(d * SR))


def t_(d):
    return np.arange(int(d * SR)) / SR


def norm(x, a=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * a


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
