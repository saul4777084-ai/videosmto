// «6 inventos japoneses que te solucionan la vida» — clip subido a 1080p, voz de Gerardo y motion graphics.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon12.mp4"; // 1080x1920 (escalado lanczos + nitidez); en negro los tramos no usados
export const VOZ = "voz/inventos_japon12.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[13].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

const N6 = F[1].inicio, N5 = F[3].inicio, N4 = F[5].inicio, N3 = F[7].inicio, N2 = F[9].inicio, N1 = F[11].inicio;
export const INICIOS = [N6, N5, N4, N3, N2, N1];

export const TRAMOS: Tramo[] = [
  tramo(0, 2.9, 0.0, 4.2, 0), // gancho: sushi gigante
  tramo(2.9, N6, 57.8, 61.5, 0), // y un vistazo de la máquina de vacío
  tramo(N6, N5, 12.9, 22.7, 1), // monedero
  tramo(N5, N4, 23.0, 30.6, 2), // palomitas en bandeja
  tramo(N4, N3, 43.3, 52.4, 3), // toalla comprimida
  tramo(N3, N2, 79.6, 87.8, 4), // boli quitamanchas
  tramo(N2, N1, 62.7, 70.9, 5), // candado con huella
  tramo(N1, INICIO_CIERRE, 52.5, 62.6, 6), // máquina de vacío
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  15.4, 16.4, 18.03, 19.67, 21.1, // monedero
  29.97, // palomitas
  45.0, 47.8, 50.17, // toalla
  82.77, 84.8, 86.4, // boli
  69.87, // candado
  53.8, 56.23, 57.77, // vacío
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [2.9, ...INICIOS, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });
const emoji = (e: string, desde: number, hasta: number, izq = false): Sticker => ({ t: desde, hasta: hasta - 0.05, x: izq ? 24 : 76, y: 30, emoji: e, tam: 150, giro: izq ? -8 : 8 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N6 - 0.05, x: 50, y: 13, texto: "INVENTOS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 62, giro: -3 },
  emoji("🤯", w(0, "solucionan"), w(0, "magia")),
  emoji("🧳", w(0, "maleta."), N6, true),
  // #6 monedero
  numero("#6", w(1, "Número"), N5),
  titulo("MONEDERO ORDENADO", w(1, "monedero"), F[2].inicio + 0.6, 54),
  emoji("🪙", w(1, "monedero"), F[2].inicio + 0.6),
  emoji("⚡", w(2, "pagas"), N5),
  // #5 palomitas
  numero("#5", w(3, "Número"), N4),
  titulo("PALOMITAS EN BANDEJA", w(3, "palomitas"), F[4].inicio + 0.6, 50),
  emoji("🍿", w(3, "palomitas"), F[4].inicio + 0.6),
  emoji("🔥", w(4, "fuego"), w(4, "inflando")),
  // #4 toalla
  numero("#4", w(5, "Número"), N3),
  titulo("TOALLA COMPRIMIDA", w(5, "toalla"), F[6].inicio + 0.6, 54),
  emoji("💊", w(6, "pastilla,"), w(6, "agua")),
  emoji("💧", w(6, "agua"), w(6, "convierte")),
  // #3 boli quitamanchas
  numero("#3", w(7, "Número"), N2),
  titulo("BOLI QUITAMANCHAS", w(7, "boli"), F[8].inicio + 0.6, 54),
  emoji("👕", w(7, "boli"), F[8].inicio + 0.6),
  emoji("✨", w(8, "desaparece"), N2),
  // #2 candado con huella
  numero("#2", w(9, "Número"), N1),
  titulo("CANDADO CON HUELLA", w(9, "candado"), F[10].inicio + 0.6, 54),
  emoji("🔒", w(9, "candado"), F[10].inicio + 0.6),
  emoji("👆", w(10, "dedo"), N1),
  // #1 máquina de vacío
  numero("#1", w(11, "número"), INICIO_CIERRE),
  titulo("MÁQUINA DE VACÍO", w(11, "máquina"), F[12].inicio + 0.6, 56),
  emoji("🏨", w(11, "hotel."), F[12].inicio + 0.6),
  emoji("🧸", w(12, "peluches"), w(12, "maleta.")),
  emoji("🧳", w(12, "maleta."), INICIO_CIERRE),
];

// motion graphics sobre el producto (segundos del vídeo; coordenadas en píxeles 1080x1920)
export type Pieza = {
  t: number; dur: number; tipo: "circulo" | "flecha" | "etiqueta" | "estallido" | "flash";
  x?: number; y?: number; r?: number; x2?: number; y2?: number; curva?: number;
  texto?: string; lado?: "izq" | "der"; alto?: number;
};
export const MOTION: Pieza[] = [
  // #6 monedero
  { t: enVideo(17.2), dur: 2.4, tipo: "etiqueta", x: 504, y: 936, texto: "SU HUECO", lado: "der", alto: -250 },
  // #5 palomitas
  { t: enVideo(26.8), dur: 2.2, tipo: "circulo", x: 470, y: 930, r: 380 },
  { t: enVideo(29.97), dur: 0.3, tipo: "flash" },
  { t: enVideo(30.1), dur: 0.6, tipo: "estallido", x: 720, y: 650, r: 220 },
  // #4 toalla
  { t: enVideo(44.9), dur: 2.4, tipo: "etiqueta", x: 504, y: 920, texto: "PASTILLA", lado: "der", alto: -260 },
  { t: enVideo(50.2), dur: 0.6, tipo: "estallido", x: 540, y: 800, r: 260 },
  // #3 boli
  { t: enVideo(82.3), dur: 2.0, tipo: "flecha", x: 240, y: 460, x2: 560, y2: 740, curva: 0.3 },
  // #2 candado
  { t: enVideo(63.4), dur: 2.0, tipo: "circulo", x: 648, y: 691, r: 120 },
  // #1 vacío
  { t: enVideo(55.4), dur: 2.2, tipo: "circulo", x: 432, y: 560, r: 280 },
  { t: enVideo(59.0), dur: 2.4, tipo: "etiqueta", x: 360, y: 650, texto: "SIN AIRE", lado: "der", alto: 260 },
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

const SONIDO_PIEZA: Record<Pieza["tipo"], [Efecto, number]> = {
  circulo: ["lapiz", 0.4], flecha: ["lapiz", 0.4], etiqueta: ["pop", 0.4], estallido: ["brillo", 0.4], flash: ["camara", 0.4],
};

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...CAMBIOS.map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  ...INICIOS.map((t): Sonido => [t - 0.1, "golpe", 0.35]),
  [0.15, "pop", 0.45],
  ...[w(1, "Número"), w(3, "Número"), w(5, "Número"), w(7, "Número"), w(9, "Número")].map((t): Sonido => [t, "ding", 0.4]),
  [w(11, "número"), "ding", 0.45],
  ...[w(1, "monedero"), w(3, "palomitas"), w(5, "toalla"), w(7, "boli"), w(9, "candado"), w(11, "máquina")].map((t): Sonido => [t, "pop", 0.3]),
  ...MOTION.map((p): Sonido => [p.t, ...SONIDO_PIEZA[p.tipo]]),
  // sonidos de escena
  [enVideo(15.5), "moneda", 0.4],
  [enVideo(18.2), "moneda", 0.35],
  [enVideo(24.0), "fuego", 0.3],
  [enVideo(28.0), "puff", 0.3],
  [enVideo(47.3), "grifo", 0.35],
  [enVideo(84.0), "papel", 0.35],
  [enVideo(64.5), "clic", 0.45],
  [w(10, "abre."), "exito", 0.3],
  [enVideo(56.5), "viento", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(13, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#6", nombre: "MONEDERO", src: 20.0 },
  { n: "#5", nombre: "PALOMITAS EN BANDEJA", src: 28.0 },
  { n: "#4", nombre: "TOALLA COMPRIMIDA", src: 46.0 },
  { n: "#3", nombre: "BOLI QUITAMANCHAS", src: 82.5 },
  { n: "#2", nombre: "CANDADO CON HUELLA", src: 64.0 },
  { n: "#1", nombre: "MÁQUINA DE VACÍO", src: 58.5 },
];
export const ETIQUETAS_RANKING = ["MONEDAS", "PALOMITAS", "TOALLA", "BOLI", "CANDADO", "VACÍO"];
export const PREGUNTA = "¿CUÁL TE LLEVARÍAS? 🤔";

export const CLAVE = new Set(
  ["seis", "inventos", "japoneses", "vida", "magia", "maleta", "monedero", "monedas", "moneda", "hueco", "momento", "cinco",
    "palomitas", "bandeja", "fuego", "tapa", "inflando", "cuatro", "toalla", "comprimida", "pastilla", "agua", "segundos",
    "tres", "boli", "quitamanchas", "mancha", "desaparece", "dos", "candado", "huella", "llaves", "dedo", "abre", "uno",
    "máquina", "vacío", "hotel", "ropa", "peluches", "aire", "comentarios"],
);
