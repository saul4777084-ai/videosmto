"""Borra subtítulos incrustados (texto blanco con contorno negro en la franja central, estilo CapCut)
rellenando las letras con inpainting de OpenCV. Necesita: pip install opencv-python-headless.
Uso: python3 scripts/quitar_subtitulos.py ENTRADA.mp4 SALIDA.mp4
Revisión: python3 scripts/quitar_subtitulos.py ENTRADA.mp4 x CARPETA_DEBUG FRAME... (antes|después)
Si el texto está a otra altura, cambia Y0/Y1 (píxeles en un vídeo de 720x1280)."""
import sys, cv2, numpy as np, subprocess
src, dst = sys.argv[1], sys.argv[2]
Y0, Y1 = 560, 730
def mascara(f):
    b = f[Y0:Y1]
    g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(b, cv2.COLOR_BGR2HSV)
    W = ((g > 215) & (hsv[..., 1] < 50)).astype(np.uint8)
    K = (g < 60).astype(np.uint8)
    k5 = np.ones((5, 5), np.uint8)
    nW = cv2.dilate(W, k5)
    # componentes blancos: letras = mucho borde negro alrededor
    n, lab, st, _ = cv2.connectedComponentsWithStats(W, 8)
    ring = cv2.dilate(K, np.ones((3, 3), np.uint8))
    m = np.zeros_like(W)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 15 or h > 75 or w > 120 or h < 8: continue
        comp = (lab[y:y+h, x:x+w] == i).astype(np.uint8)
        borde = cv2.dilate(comp, np.ones((3, 3), np.uint8)) - comp
        if borde.sum() == 0: continue
        r = (ring[y:y+h, x:x+w][borde > 0]).mean()
        if r > 0.4: m[y:y+h, x:x+w] |= comp
    if m.sum() == 0: return None
    # añadir el contorno negro pegado a las letras
    zona = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    oscuro = (g < 100).astype(np.uint8)
    # contorno negro: oscuro conectado a las letras dentro de la zona
    letras = m.copy()
    ys, xs = np.nonzero(letras)
    x0, x1 = max(xs.min() - 12, 0), min(xs.max() + 12, m.shape[1])
    y0, y1 = max(ys.min() - 8, 0), min(ys.max() + 8, m.shape[0])
    caja = np.zeros_like(m); caja[y0:y1, x0:x1] = 1
    cerca = cv2.dilate(letras, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    negro = (g < 60).astype(np.uint8)
    m = letras | (zona & oscuro) | (caja & cerca & (negro | W))
    # letras sueltas que no pasaron el filtro (p. ej. una «l» fina): blancos pequeños dentro de la línea
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if h < 75 and w < 120 and x0 <= x + w / 2 <= x1 and y0 <= y + h / 2 <= y1:
            extra = (lab == i).astype(np.uint8)
            m |= extra | (cv2.dilate(extra, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))) & oscuro)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    full = np.zeros(f.shape[:2], np.uint8); full[Y0:Y1] = m * 255
    return full
cap = cv2.VideoCapture(src)
fps = cap.get(5); W_, H_ = int(cap.get(3)), int(cap.get(4))
dbg = sys.argv[3] if len(sys.argv) > 3 else None
quiero = set(int(x) for x in sys.argv[4:])
if not dbg:
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W_}x{H_}", "-r", str(fps), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    if dbg and i not in quiero: i += 1; continue
    m = mascara(f)
    out = f if m is None else cv2.inpaint(f, m, 5, cv2.INPAINT_TELEA)
    if dbg:
        cv2.imwrite(f"{dbg}/{i:05d}.png", np.hstack([f[500:800], out[500:800]]))
    else:
        p.stdin.write(out.tobytes())
    i += 1
    if dbg and i > max(quiero): break
if not dbg: p.stdin.close(); p.wait()
