"""Da vida a una imagen fija: cámara con profundidad real (2.5D), respiración, cabeceo, parpadeo/gestos y luces que laten.

Uso: ~/.cache/klein/venv/bin/python scripts/animar_imagen.py tomas.json CARPETA_IMAGENES CARPETA_SALIDA [toma ...]
Modelos (openvino): ~/.cache/mov/depth.onnx (onnx-community/depth-anything-v2-small, Apache 2.0) y
~/.cache/mov/sr.onnx (CoderViking/realesr-general-x4v3-onnx, BSD). Necesita opencv-python-headless y ffmpeg.

Cada toma: {"img","seg","zoom":[z0,z1],"centro":[x,y],"pan":[[x0,y0],[x1,y1]],"prof":0.03,
 "mueve":[{"c":[x,y],"r":[rx,ry],"d":[dx,dy],"esc":s,"giro":grados,"per":seg,"fase":0}],
 "luces":[{"c":[x,y],"r":r,"amp":a,"per":seg,"tipo":"seno|neon"}],
 "gestos":[{"img":"variante","de":seg,"a":seg,"c":[x,y],"r":[rx,ry]}]}   (coordenadas de 0 a 1)
"""
import json, os, subprocess, sys
import cv2, numpy as np, openvino as ov

W, H, FPS = 1080, 1920, 30
C = ov.Core(); MOV = os.path.expanduser("~/.cache/mov")
cv2.setNumThreads(int(os.environ.get("HILOS", "4")))

def ampliar(ruta):
    sal = ruta[:-4] + "_4x.jpg"
    if not os.path.exists(sal):
        im = cv2.imread(ruta)
        m = C.compile_model(f"{MOV}/sr.onnx", "CPU")
        x = im[..., ::-1].astype(np.float32).transpose(2, 0, 1)[None] / 255
        g = np.clip(m(x)[0][0].transpose(1, 2, 0)[..., ::-1], 0, 1) * 255
        b = cv2.resize(im, (g.shape[1], g.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        g = .7 * g + .3 * b  # conserva algo de la textura original (pelusa, grano)
        cv2.imwrite(sal, cv2.resize(g, (1440, 2560), interpolation=cv2.INTER_AREA), [1, 96])
    return cv2.imread(sal)

def profundidad(ruta):
    sal = ruta[:-4] + "_z.png"
    if not os.path.exists(sal):
        im = cv2.cvtColor(cv2.imread(ruta), cv2.COLOR_BGR2RGB)
        x = (cv2.resize(im, (518, 924), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
        z = C.compile_model(f"{MOV}/depth.onnx", "CPU")(x.transpose(2, 0, 1)[None].astype(np.float32))[0][0]
        a, b = np.percentile(z, [1, 99]); z = np.clip((z - a) / (b - a), 0, 1)
        cv2.imwrite(sal, (z * 65535).astype(np.uint16))
    z = cv2.imread(sal, -1).astype(np.float32) / 65535
    z = cv2.resize(z, (W // 2, H // 2), interpolation=cv2.INTER_CUBIC)
    z = cv2.dilate(z, np.ones((9, 9)))  # el primer plano manda en los bordes: estira el fondo, no a la persona
    return cv2.GaussianBlur(z, (0, 0), 5)

suave = lambda t: t * t * (3 - 2 * t)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X = (X + .5) / W; Y = (Y + .5) / H
def bulto(c, r, dur=1.0):
    q = ((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2
    return np.exp(-q * 1.6 * dur).astype(np.float32)

def toma(k, t, dimg, dsal):
    ruta = f"{dimg}/{t['img']}.png"
    im = ampliar(ruta); z = profundidad(ruta)
    n = round(t["seg"] * FPS); z0, z1 = t.get("zoom", [1.05, 1.14]); cx, cy = t.get("centro", [.5, .45])
    p0, p1 = t.get("pan", [[0, 0], [0, 0]]); prof = t.get("prof", .03)
    mv = [(m, bulto(m["c"], m["r"])) for m in t.get("mueve", [])]
    lu = []
    for l in t.get("luces", []):
        q = np.exp(-(((np.linspace(0, 1, 1440) - l["c"][0]) * .5625) ** 2 + ((np.linspace(0, 1, 2560)[:, None] - l["c"][1])) ** 2) / (l["r"] ** 2) * 2)
        lu.append((l, q.astype(np.float32)))
    gs = []
    for g in t.get("gestos", []):
        v = ampliar(f"{dimg}/{g['img']}.png")
        ex, ey = np.linspace(0, 1, 1440), np.linspace(0, 1, 2560)[:, None]
        q = np.sqrt(((ex - g["c"][0]) / g["r"][0]) ** 2 + ((ey - g["c"][1]) / g["r"][1]) ** 2)
        gs.append((g, v, np.clip((1.15 - q) / .3, 0, 1).astype(np.float32)[..., None]))
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-g", "15", "-threads", "2", f"{dsal}/{k}.mp4"], stdin=subprocess.PIPE)
    for f in range(n):
        s = f / FPS; u = f / max(1, n - 1); e = suave(u) * .5 + u * .5
        zo = z0 + (z1 - z0) * e
        if "golpe" in t:  # acercamiento seco en un instante
            q = np.clip((s - t["golpe"]["en"]) / .22, 0, 1); zo *= 1 + (t["golpe"]["z"] - 1) * (1 - (1 - q) ** 3)
        ox = p0[0] + (p1[0] - p0[0]) * e; oy = p0[1] + (p1[1] - p0[1]) * e
        # posición de la cámara: órbita lenta, más "mano humana"
        a = t.get("orbita", 1); kx = prof * a * np.sin(-1.2 + 2.4 * u) + .0016 * np.sin(s * 1.9); ky = prof * .45 * np.sin(s * .9 + .6)
        bx = cx + ox + (X - .5) / zo + (.5 - cx) / zo * 1.0; by = cy + oy + (Y - .5) / zo + (.5 - cy) / zo * 1.0
        for m, g in mv:
            w = np.sin(2 * np.pi * s / m.get("per", 3.4) + m.get("fase", 0)); d = m.get("d", [0, 0]); es = m.get("esc", 0) * w; gi = np.radians(m.get("giro", 0)) * w
            px, py = m.get("pivote", m["c"]); dx, dy = bx - px, (by - py) / .5625
            bx = bx - g * (d[0] * w + dx * es - dy * gi); by = by - g * (d[1] * w + dy * .5625 * es + dx * .5625 * gi)
        qx, qy = bx.astype(np.float32), by.astype(np.float32)
        for _ in range(2):
            dz = cv2.remap(z, qx * (W // 2) - .5, qy * (H // 2) - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - .55
            pz = 1 + dz * t.get("dolly", .05) * (e - .5)
            qx = ((bx - .5) / pz + .5 + kx * dz).astype(np.float32); qy = ((by - .5) / pz + .5 + ky * dz).astype(np.float32)
        base = im
        for r in t.get("rodillos", []):  # rodillos de tragamonedas que giran (con desenfoque) y paran en su sitio
            xa, xb, ya, yb = [int(round(v)) for v in (r["x"][0] * 1440, r["x"][1] * 1440, r["y"][0] * 2560, r["y"][1] * 2560)]
            va = lambda s: next((min(1, (s - a) / .18, max(0, (b - s) / .3)) for a, b in r["gira"] if a <= s <= b), 0)
            if va(s) > 0:
                if base is im: base = im.copy()
                h = yb - ya; fase = 0  # lo que falta por girar hasta parar
                b = next(b for a, b in r["gira"] if a <= s <= b); q = b - s; fase = h * 3.2 * (q - .15 if q > .3 else q * q / .6)
                franja = im[ya:yb, xa:xb]; n_ = 12; paso = h * 3.2 * va(s) / FPS / n_ * 1.7
                if "_lisa" not in r:  # quita la sombra fija del cilindro para que no gire con el dibujo
                    pr = np.percentile(franja.astype(np.float32), 72, axis=1); pr = np.stack([np.convolve(np.pad(pr[:, c], 30, "edge"), np.ones(61) / 61, "valid") for c in range(3)], 1)
                    r["_lisa"] = np.clip(franja / np.maximum(pr, 12)[:, None] * np.array([222, 226, 240], np.float32), 0, 255)
                    r["_luz"] = (pr / pr.max(0))[:, None].astype(np.float32)
                ac = np.zeros(franja.shape, np.float32)
                for j in range(n_): ac += np.roll(r["_lisa"], int(-(fase + j * paso)) % h, axis=0)
                ac /= n_; luz = r["_luz"]
                m = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / 60, 0, 1)[:, None, None]; ho = np.clip(np.minimum(np.arange(xb - xa) + (99 if xa == 0 else 1), xb - xa - np.arange(xb - xa) + (99 if xb >= 1440 else 0)) / 14, 0, 1)[None, :, None]; mix = m * ho * min(1, va(s) * 1.6)
                base[ya:yb, xa:xb] = np.clip(franja * (1 - mix) + ac * luz * mix, 0, 255).astype(np.uint8)
        for g, v, mk in gs:
            q = np.clip(min((s - g["de"]) / .07, (g["a"] - s) / .09), 0, 1)
            if q > 0: base = (base * (1 - mk * q) + v * (mk * q)).astype(np.uint8)
        o = cv2.remap(base, qx * 1440 - .5, qy * 2560 - .5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
        if lu:
            o = o.astype(np.float32); br = np.clip(o.max(2) / 255 - .25, 0, 1)
            for l, q in lu:
                w = np.sin(2 * np.pi * s / l.get("per", 2))
                if l.get("tipo") == "neon": w = 0 if (np.sin(s * 7.3) + np.sin(s * 11.9 + 1) + np.sin(s * 23.1)) > -1.9 else -1.6
                o *= (1 + l["amp"] * w * cv2.remap(q, qx * 1440, qy * 2560, cv2.INTER_LINEAR) * (.35 + br))[..., None]
            o = np.clip(o, 0, 255).astype(np.uint8)
        ff.stdin.write(o.tobytes())
    ff.stdin.close(); ff.wait(); print("LISTA", k, n, flush=True)

if __name__ == "__main__":
    T = json.load(open(sys.argv[1])); os.makedirs(sys.argv[3], exist_ok=True)
    for k in (sys.argv[4:] or T): toma(k, T[k], sys.argv[2], sys.argv[3])
