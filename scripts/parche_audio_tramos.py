# Arregla los microcortes de audio en las uniones de los tramos: el audio de cada tramo hace un fundido en sus bordes.
# Se renderiza un trozo corto alrededor de cada unión (sin unión dentro) y se pega en su sitio.
import subprocess, sys, os, glob
import numpy as np
ID, NOM, TOTAL = sys.argv[1], sys.argv[2], int(sys.argv[3])
SR, SPF = 48000, 1600  # muestras por fotograma
def lee(f):
    a = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(a, np.float32).reshape(-1, 2).copy()
tramos = sorted(f for f in glob.glob(f"out/tramos_{NOM}/*.mp4") if "tmp" not in f)
partes, uniones, ini = [], [], 0
for f in tramos:
    a = int(os.path.basename(f)[:5]); b = min(a + 400, TOTAL); n = (b - a) * SPF
    x = lee(f)[:n]
    if len(x) < n: x = np.vstack([x, np.zeros((n - len(x), 2), np.float32)])
    partes.append(x)
    if a > 0: uniones.append(a)
audio = np.vstack(partes)
for J in uniones:
    p = f"out/parche_{NOM}_{J}.wav"
    if not os.path.exists(p):
        subprocess.run(["npx", "remotion", "render", ID, p, "--codec=wav", f"--frames={J-12}-{J+11}", "--browser-executable=/opt/pw-browsers/chromium", "--concurrency=1"], check=True, capture_output=True)
    y = lee(p)
    i0, i1 = 4 * SPF, 20 * SPF  # se usa del fotograma J-8 al J+8
    trozo = y[i0:i1]
    d0 = (J - 8) * SPF
    # comprobación de alineación: correlación con el original lejos de la unión
    ref = audio[d0:d0 + 2 * SPF, 0]; mio = trozo[:2 * SPF, 0]
    err = float(np.sqrt(np.mean((ref - mio) ** 2)) / (np.sqrt(np.mean(ref ** 2)) + 1e-9))
    print(f"unión {J}: error relativo en el borde {err:.3f}")
    fade = np.linspace(0, 1, 240, dtype=np.float32)[:, None]
    seg = audio[d0:d0 + len(trozo)].copy()
    seg[:240] = seg[:240] * (1 - fade) + trozo[:240] * fade
    seg[240:-240] = trozo[240:-240]
    seg[-240:] = trozo[-240:] * (1 - fade) + seg[-240:] * fade
    audio[d0:d0 + len(trozo)] = seg
audio.astype(np.float32).tofile(f"out/{NOM}_audio.f32")
print("muestras", len(audio), "segundos", len(audio) / SR)
