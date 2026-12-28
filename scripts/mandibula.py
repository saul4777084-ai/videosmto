"""Articula la mandíbula de una cabeza de perfil (mirando a la derecha) con la boca abierta.
Gira la mandíbula inferior sobre la bisagra y estira el cuello con suavidad, y guarda un fotograma por apertura.
Uso: python3 scripts/mandibula.py [animal…]  →  public/mordida/<animal>/<k>.webp  (k=0 boca al máximo … N cerrada)
Ángulos en grados desde la bisagra, en sentido horario (0 = derecha, 90 = abajo)."""
import os, sys
import cv2
import numpy as np

R = os.path.join(os.path.dirname(__file__), "..", "public", "mordida")
PASO, ABRE = 1.5, 12  # grados por fotograma y fotogramas extra de apertura (más que en el dibujo)
X0 = 90  # se recorta el cuello que queda fuera de pantalla
CONF = {  # bisagra (px en 1040×832), divisor boca, fin mandíbula rígida, fin del cuello, cierre máximo
    "lobo": dict(b=(545, 450), div=27, a2=70, a3=135, cierre=27, pliegue=(2, 58), r=(70, 125)),
    "leon": dict(b=(530, 380), div=31, a2=72, a3=125, cierre=27, pliegue=(-5, 62), r=(95, 175)),
    "cocodrilo": dict(b=(410, 372), div=22, a2=76, a3=132, cierre=27, pliegue=(1, 44), r=(120, 190)),
    "trex": dict(b=(430, 430), div=23, a2=80, a3=134, cierre=27, pliegue=(1, 46), r=(120, 190)),
    "megalodon": dict(b=(520, 420), div=26, a2=88, a3=140, cierre=27, pliegue=(1, 52), r=(120, 190)),
    "hipo": dict(b=(400, 370), div=2, a2=50, a3=125, cierre=27, pliegue=(-32, 38), r=(235, 300)),
}


# colmillos del lado de la cámara: se dibujan POR DELANTE del objeto (capa d<k>.webp)
DIENTES = {
    "lobo": [[(803, 456), (836, 462), (839, 482), (833, 500), (821, 520), (806, 538), (802, 531), (807, 505), (806, 480)],
             [(714, 650), (735, 644), (750, 624), (760, 609), (764, 616), (758, 640), (743, 663), (733, 676), (720, 673), (711, 660)]],
    "leon": [[(722, 378), (740, 370), (758, 376), (758, 398), (749, 428), (734, 457), (727, 452), (728, 420), (724, 398)],
             [(627, 600), (631, 581), (647, 561), (656, 552), (662, 556), (661, 575), (656, 598), (645, 610), (633, 608)]],
    "hipo": [[(721, 206), (780, 186), (785, 215), (781, 250), (766, 275), (753, 288), (748, 282), (749, 255), (739, 229)],
             [(666, 210), (698, 210), (691, 235), (676, 254), (667, 250)],
             [(633, 594), (659, 565), (677, 530), (687, 490), (697, 473), (707, 484), (720, 520), (720, 555), (709, 590), (698, 624), (670, 627)]],
}


def suave(x):
    x = np.clip(x, 0, 1)
    return x * x * x * (x * (6 * x - 15) + 10)


def warp(im, c, th):
    h, w = im.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    dx, dy = x - c["b"][0], y - c["b"][1]
    r, ang = np.hypot(dx, dy), np.degrees(np.arctan2(dy, dx))
    fi = np.linspace(-180, 180, 7201)
    peso = 1 - suave((fi - c["a2"]) / (c["a3"] - c["a2"]))
    # rígido: la mandíbula gira entera; comprimido: la comisura se pliega sin costura (cerca de la bisagra)
    rigido = np.interp(ang, fi - th * peso, fi)
    e0, e1 = c["pliegue"]
    plegado = np.interp(ang, fi - th * peso * suave((fi - e0) / (e1 - e0)), fi)
    k = suave((r - c["r"][0]) / (c["r"][1] - c["r"][0])) if th > 0 else np.zeros_like(r)

    def lee(a):
        a = np.radians(a)
        return np.clip(cv2.remap(im, (c["b"][0] + r * np.cos(a)).astype(np.float32), (c["b"][1] + r * np.sin(a)).astype(np.float32), cv2.INTER_CUBIC), 0, 1)

    if th <= 0:
        return lee(plegado)
    inv_b, inv_a = plegado * (1 - k) + rigido * k, plegado * (1 - k) + ang * k
    # dónde manda cada capa: medido en el dibujo original
    pb = np.clip((inv_b - c["div"]) * np.radians(1) * r / 2 + 0.5, 0, 1)
    pa = 1 - np.clip((inv_a - c["div"] - 1.5) * np.radians(1) * r / 2 + 0.5, 0, 1)
    pa = np.maximum(pa, ang >= c["a3"])
    abajo, arriba = lee(inv_b) * pb[..., None], lee(inv_a) * pa[..., None]
    return abajo + arriba * (1 - abajo[..., 3:4])


def main():
    for a in sys.argv[1:] or CONF:
        c = CONF[a]
        im = cv2.imread(f"{R}/originales/{a}.webp", cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
        if a == "leon":  # la melena llega cortada al borde de arriba: se remata con mechones
            m = np.full(im.shape[:2], 255, np.uint8)
            borde = [(420, 0), (372, 12), (345, 6), (322, 26), (290, 20), (262, 48), (232, 42), (205, 76), (172, 72), (150, 108), (112, 106), (92, 146), (55, 150), (30, 190), (0, 200), (0, 0)]
            cv2.fillPoly(m, [np.array(borde, np.int32)], 0, cv2.LINE_AA)
            im *= cv2.GaussianBlur(m, (3, 3), 0)[..., None].astype(np.float32) / 255
            im[..., :3] = np.where(im[..., 3:4] > 0.01, im[..., :3] / np.maximum(im[..., 3:4], 0.01), 0)
        im[..., :3] *= im[..., 3:4]
        os.makedirs(f"{R}/{a}", exist_ok=True)
        n = ABRE + int(c["cierre"] / PASO)
        ya = f"{R}/originales/{a}-dientes.webp"
        if os.path.exists(ya):  # cabezas de cabezas_mordida.mjs: los dientes ya vienen separados
            mascara = cv2.imread(ya, cv2.IMREAD_UNCHANGED)[..., 3]
        else:
            mascara = np.zeros(im.shape[:2], np.uint8)
            for pol in DIENTES[a]:
                cv2.fillPoly(mascara, [np.array(pol, np.int32)], 255, cv2.LINE_AA)
        dientes = im * (cv2.GaussianBlur(mascara, (3, 3), 0)[..., None].astype(np.float32) / 255)
        for k in range(n + 1):
            for pref, src, q in (("", im, 86), ("d", dientes, 88)):
                s = warp(src, c, (k - ABRE) * PASO)[:, X0:]
                al = s[..., 3:4]
                rgb = np.where(al > 1e-3, s[..., :3] / np.maximum(al, 1e-3), 0)
                cv2.imwrite(f"{R}/{a}/{pref}{k}.webp", (np.clip(np.concatenate([rgb, al], -1), 0, 1) * 255 + 0.5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
        print(a, n + 1, "fotogramas")


main()
