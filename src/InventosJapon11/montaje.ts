// «6 cosas que solo vas a ver en Japón» — clip subido a 1080p, voz de Gerardo y motion graphics.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon11.mp4"; // 1080x1920 (escalado lanczos + nitidez); en negro los tramos no usados
export const VOZ = "voz/inventos_japon11.mp3";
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
  tramo(0, 2.9, 0.2, 4.3, 0), // gancho: bebida morada
  tramo(2.9, N6, 48.6, 52.0, 0), // y un vistazo de las palomitas de estrella
  tramo(N6, N5, 38.1, 45.6, 1), // impresora de uñas
  tramo(N5, N4, 66.6, 75.0, 2), // chocolate GABA
  tramo(N4, N3, 84.0, 93.7, 3), // arena para el hielo
  tramo(N3, N2, 16.4, 27.1, 4), // ramen con piedra
  tramo(N2, N1, 27.2, 38.0, 5), // bento que se calienta solo
  tramo(N1, INICIO_CIERRE, 45.7, 57.9, 6), // Super Nintendo World
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  42.17, // uñas
  67.67, 69.53, 71.97, 73.6, // GABA
  85.87, 89.67, 90.6, // arena
  19.63, 20.77, 23.6, // ramen
  29.0, 32.63, 34.3, 36.3, // bento
  47.47, 48.57, 51.2, 54.7, 56.07, // Mario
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
  { t: 0.15, hasta: N6 - 0.05, x: 50, y: 13, texto: "SOLO EN JAPÓN 🇯🇵", color: "#e8202a", tam: 66, giro: -3 },
  emoji("😱", w(0, "Japón,"), w(0, "gamer.")),
  emoji("🎮", w(0, "gamer."), N6, true),
  // #6 impresora de uñas
  numero("#6", w(1, "Número"), N5),
  titulo("IMPRESORA DE UÑAS", w(1, "impresora"), F[2].inicio + 0.6, 54),
  emoji("💅", w(1, "impresora"), F[2].inicio + 0.6, true),
  emoji("🎨", w(2, "obra"), N5, true),
  // #5 chocolate para dormir
  numero("#5", w(3, "Número"), N4),
  titulo("CHOCOLATE PARA DORMIR", w(3, "chocolate"), F[4].inicio + 0.6, 50),
  emoji("🍫", w(3, "chocolate"), F[4].inicio + 0.6),
  emoji("😴", w(4, "descansar"), N4),
  // #4 arena para el hielo
  numero("#4", w(5, "Número"), N3),
  titulo("ARENA GRATIS", w(5, "arena"), F[6].inicio + 0.6, 60),
  emoji("🧊", w(5, "hielo."), F[6].inicio + 0.6),
  emoji("🥾", w(6, "resbalas."), N3),
  // #3 ramen con piedra caliente
  numero("#3", w(7, "Número"), N2),
  titulo("RAMEN CON PIEDRA", w(7, "ramen"), F[8].inicio + 0.6, 56),
  emoji("🍜", w(7, "ramen"), F[8].inicio + 0.6),
  emoji("🔥", w(8, "ardiendo,"), N2),
  // #2 bento que se calienta solo
  numero("#2", w(9, "Número"), N1),
  titulo("BENTO AUTOCALENTABLE", w(9, "bento"), F[10].inicio + 0.6, 50),
  emoji("🍱", w(9, "bento"), F[10].inicio + 0.6),
  emoji("🚄", w(10, "tren"), w(10, "minutos")),
  emoji("♨️", w(10, "caliente,"), N1),
  // #1 Super Nintendo World
  numero("#1", w(11, "número"), INICIO_CIERRE),
  titulo("SUPER NINTENDO WORLD", w(11, "comida"), F[12].inicio + 0.6, 50),
  emoji("🍄", w(11, "Super"), F[12].inicio + 0.6),
  emoji("⭐", w(12, "estrella"), INICIO_CIERRE),
];

// motion graphics sobre el producto (segundos del vídeo; coordenadas en píxeles 1080x1920)
export type Pieza = {
  t: number; dur: number; tipo: "circulo" | "flecha" | "etiqueta" | "estallido" | "flash";
  x?: number; y?: number; r?: number; x2?: number; y2?: number; curva?: number;
  texto?: string; lado?: "izq" | "der"; alto?: number;
};
export const MOTION: Pieza[] = [
  // #6 uñas
  { t: enVideo(39.0), dur: 2.6, tipo: "etiqueta", x: 520, y: 520, texto: "TU DISEÑO", lado: "der", alto: 240 },
  // #5 GABA
  { t: enVideo(69.6), dur: 2.4, tipo: "etiqueta", x: 380, y: 880, texto: "GABA", lado: "der", alto: -220 },
  // #4 arena
  { t: enVideo(84.6), dur: 2.2, tipo: "circulo", x: 560, y: 900, r: 250 },
  { t: enVideo(90.7), dur: 2.0, tipo: "flecha", x: 260, y: 520, x2: 520, y2: 980, curva: -0.3 },
  // #3 ramen
  { t: enVideo(18.4), dur: 2.0, tipo: "circulo", x: 400, y: 1060, r: 130 },
  { t: enVideo(23.65), dur: 0.3, tipo: "flash" },
  // #2 bento
  { t: enVideo(29.4), dur: 2.4, tipo: "etiqueta", x: 380, y: 1460, texto: "TIRA AQUÍ", lado: "der", alto: 200 },
  { t: enVideo(33.2), dur: 2.2, tipo: "circulo", x: 480, y: 1060, r: 280 },
  // #1 Mario
  { t: enVideo(48.8), dur: 0.6, tipo: "estallido", x: 540, y: 480, r: 240 },
  { t: enVideo(55.9), dur: 2.0, tipo: "circulo", x: 540, y: 900, r: 220 },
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
  ...[w(1, "impresora"), w(3, "chocolate"), w(5, "arena"), w(7, "ramen"), w(9, "bento"), w(11, "comida")].map((t): Sonido => [t, "pop", 0.3]),
  ...MOTION.map((p): Sonido => [p.t, ...SONIDO_PIEZA[p.tipo]]),
  // sonidos de escena
  [enVideo(41.0), "escaner", 0.3],
  [enVideo(68.4), "envoltorio", 0.3],
  [enVideo(87.0), "tierra", 0.35],
  [enVideo(91.0), "pasos", 0.35],
  [enVideo(17.4), "burbujas", 0.35],
  [enVideo(24.0), "fuego", 0.3],
  [enVideo(30.5), "puff", 0.35],
  [w(12, "interrogación."), "moneda", 0.4],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(13, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#6", nombre: "IMPRESORA DE UÑAS", src: 40.0 },
  { n: "#5", nombre: "CHOCOLATE GABA", src: 70.0 },
  { n: "#4", nombre: "ARENA PARA EL HIELO", src: 86.0 },
  { n: "#3", nombre: "RAMEN CON PIEDRA", src: 24.5 },
  { n: "#2", nombre: "BENTO CALIENTE", src: 34.5 },
  { n: "#1", nombre: "SUPER NINTENDO WORLD", src: 49.5 },
];
export const ETIQUETAS_RANKING = ["UÑAS", "GABA", "ARENA", "RAMEN", "BENTO", "MARIO"];
export const PREGUNTA = "¿CUÁL PROBARÍAS? 🤔";

export const CLAVE = new Set(
  ["seis", "japón", "gamer", "impresora", "uñas", "dedo", "diseño", "uña", "arte", "cinco", "chocolate", "dormir", "gaba",
    "descansar", "cama", "cuatro", "arena", "gratis", "hielo", "hokkaido", "resbalas", "tres", "ramen", "piedra", "caliente",
    "ardiendo", "hervir", "dos", "bento", "solo", "tren", "bala", "cordón", "microondas", "uno", "super", "nintendo", "world",
    "champiñón", "estrella", "tarta", "interrogación", "comentarios"],
);
