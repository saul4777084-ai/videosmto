// «3 cosas de Japón que te van a dejar sin palabras» — mismo estilo que InventosJapon: clips reales,
// voz de Gerardo (ElevenLabs), subtítulo de una palabra, stickers y un efecto por corte. Segundos del video final.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon2.mp4";
export const VOZ = "voz/inventos_japon2.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

// segundo exacto en que se dice una palabra de una frase
export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[10].inicio;
export const FINAL = alineado.duracion + 0.5;

// Tramos del clip: [inicio en el video, fin en el video, segundo del clip original]
// la velocidad se ajusta sola para que cada cosa dure lo que dura su parte de la voz.
type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: 0 | 1 | 2 | 3 };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: Tramo["seccion"]): Tramo => ({ de, a, src, srcFin, seccion });

const SECCIONES = {
  tiritas: { src: 4.3, srcFin: 20.95 },
  leche: { src: 38.2, srcFin: 56.4 },
  piscina: { src: 21.1, srcFin: 38.1 },
};

export const TRAMOS: Tramo[] = [
  // gancho: cuatro planos rápidos (la piscina al final, con «parece magia»)
  tramo(0, 1.5, 29.0, 30.5, 0),
  tramo(1.5, 3.0, 16.2, 17.7, 0),
  tramo(3.0, 4.3, 47.3, 48.9, 0),
  tramo(4.3, F[1].inicio, 33.3, 34.9, 0),
  tramo(F[1].inicio, F[4].inicio, SECCIONES.tiritas.src, SECCIONES.tiritas.srcFin, 1),
  tramo(F[4].inicio, F[7].inicio, SECCIONES.leche.src, SECCIONES.leche.srcFin, 2),
  tramo(F[7].inicio, INICIO_CIERRE, SECCIONES.piscina.src, SECCIONES.piscina.srcFin, 3),
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

// pasa un segundo del clip original al segundo del video final (dentro de un tramo)
function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

// cortes internos del clip original (detección de escena con ffmpeg)
const CORTES_SRC = [
  7.25, 8.15, 9.95, 12.6, 13.83, 15.3, 17.17, 19.78, // tiritas
  23.22, 24.65, 27.13, 28.57, 29.8, 32.07, 33.23, 34.95, 36.22, // piscina
  39.72, 40.42, 41.42, 42.2, 43.13, 44.18, 45.3, 46.28, 49.52, 51.52, 53.25, // leche
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [1.5, 3.0, 4.3, F[1].inicio, F[4].inicio, F[7].inicio, INICIO_CIERRE];

// ---------- stickers ----------
export type Sticker = {
  t: number; // aparece
  hasta: number; // desaparece
  x: number; // % ancho
  y: number; // % alto
  emoji?: string;
  texto?: string;
  tam?: number;
  giro?: number;
  color?: string; // fondo del cartel de texto
  flecha?: boolean;
};

export const STICKERS: Sticker[] = [
  // gancho
  { t: 0.15, hasta: F[1].inicio - 0.05, x: 50, y: 13, texto: "COSAS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 70, giro: -3 },
  { t: w(0, "palabras,"), hasta: w(0, "magia.") - 0.1, x: 78, y: 30, emoji: "😶", tam: 180, giro: 8 },
  { t: w(0, "magia."), hasta: F[1].inicio - 0.05, x: 76, y: 30, emoji: "🪄", tam: 180, giro: 10 },
  // #3 tiritas
  { t: w(1, "Número"), hasta: F[4].inicio - 0.05, x: 18, y: 12, texto: "#3", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(1, "tiritas"), hasta: F[2].inicio + 0.3, x: 60, y: 13, texto: "TIRITAS SIN PUNTOS", color: "#ffffff", tam: 56, giro: 3 },
  { t: w(1, "heridas"), hasta: F[2].inicio, x: 78, y: 30, emoji: "🩹", tam: 160, giro: 10 },
  { t: w(2, "corte,"), hasta: w(2, "cintas") + 0.2, x: 76, y: 34, flecha: true, tam: 190 },
  { t: w(2, "cintas"), hasta: w(2, "cintas") + 1.0, x: 24, y: 30, emoji: "🤏", tam: 150, giro: -8 },
  { t: w(2, "sola."), hasta: F[3].inicio + 0.3, x: 78, y: 30, emoji: "✨", tam: 150 },
  { t: w(3, "aguja,"), hasta: F[4].inicio - 0.05, x: 22, y: 31, emoji: "💉", tam: 140, giro: -10 },
  { t: w(3, "aguja,") + 0.12, hasta: F[4].inicio - 0.05, x: 22, y: 31, emoji: "🚫", tam: 165 },
  { t: w(3, "hilo"), hasta: F[4].inicio - 0.05, x: 50, y: 27, emoji: "🧵", tam: 140 },
  { t: w(3, "hilo") + 0.12, hasta: F[4].inicio - 0.05, x: 50, y: 27, emoji: "🚫", tam: 165 },
  { t: w(3, "segundos."), hasta: F[4].inicio - 0.05, x: 78, y: 31, emoji: "⏱️", tam: 150, giro: 10 },
  // #2 cata de leche
  { t: w(4, "Número"), hasta: F[7].inicio - 0.05, x: 18, y: 12, texto: "#2", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(4, "cata"), hasta: F[5].inicio + 0.6, x: 60, y: 13, texto: "CATA DE LECHE", color: "#ffffff", tam: 62, giro: 3 },
  { t: w(4, "leche"), hasta: F[5].inicio, x: 78, y: 30, emoji: "🥛", tam: 160, giro: 8 },
  { t: w(4, "Tokio."), hasta: F[5].inicio + 0.6, x: 24, y: 30, emoji: "🗼", tam: 150, giro: -8 },
  { t: w(5, "doce"), hasta: w(5, "Hokkaido") + 0.3, x: 76, y: 30, texto: "12 LECHES", color: "#2a7de1", tam: 64, giro: 6 },
  { t: w(5, "Hokkaido"), hasta: w(5, "vino.") - 0.1, x: 26, y: 31, emoji: "🐄", tam: 160, giro: -8 },
  { t: w(5, "vino."), hasta: F[6].inicio + 0.5, x: 76, y: 30, emoji: "🍷", tam: 160, giro: 8 },
  { t: w(6, "diferente."), hasta: F[7].inicio - 0.05, x: 76, y: 30, emoji: "😋", tam: 170, giro: 8 },
  // #1 piscina
  { t: w(7, "número"), hasta: INICIO_CIERRE - 0.05, x: 18, y: 12, texto: "#1", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(7, "piscina"), hasta: F[8].inicio + 0.6, x: 60, y: 13, texto: "LA PISCINA FALSA", color: "#ffffff", tam: 58, giro: 3 },
  { t: w(7, "Kanazawa."), hasta: F[8].inicio + 0.6, x: 78, y: 30, emoji: "🏊", tam: 160, giro: 10 },
  { t: w(8, "agua,"), hasta: w(8, "camina,"), x: 24, y: 30, emoji: "💧", tam: 150 },
  { t: w(8, "camina,"), hasta: w(8, "salta"), x: 76, y: 30, emoji: "🚶", tam: 150 },
  { t: w(8, "salta"), hasta: w(8, "fotos"), x: 76, y: 30, emoji: "🤸", tam: 150 },
  { t: w(8, "fotos"), hasta: F[9].inicio, x: 76, y: 30, emoji: "📸", tam: 150, giro: 8 },
  { t: w(8, "mojarse."), hasta: F[9].inicio, x: 24, y: 30, emoji: "😎", tam: 150, giro: -8 },
  { t: w(9, "truco:"), hasta: INICIO_CIERRE - 0.05, x: 24, y: 30, emoji: "🤫", tam: 150, giro: -8 },
  { t: w(9, "centímetros"), hasta: INICIO_CIERRE - 0.05, x: 70, y: 30, texto: "10 CM 💧", color: "#2a7de1", tam: 64, giro: 6 },
  { t: w(9, "cristal."), hasta: INICIO_CIERRE - 0.05, x: 50, y: 22, emoji: "🪟", tam: 150 },
];

// ---------- efectos de sonido ----------
export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  // solo un whoosh suave al pasar de una cosa a otra (los cortes internos van sin sonido)
  [0, "subida", 0.35],
  ...[F[1].inicio, F[4].inicio, F[7].inicio, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.32]),
  // gancho
  [0.15, "pop", 0.5],
  [w(0, "palabras,"), "boing", 0.4],
  [w(0, "magia."), "magia", 0.4],
  // números
  [w(1, "Número"), "ding", 0.5],
  [w(4, "Número"), "ding", 0.5],
  [w(7, "número"), "ding", 0.55],
  [w(1, "tiritas"), "pop", 0.4],
  [w(4, "cata"), "pop", 0.4],
  [w(7, "piscina"), "pop", 0.4],
  // tiritas
  [w(1, "heridas"), "pop", 0.4],
  [w(2, "cintas"), "clic", 0.5],
  [enVideo(17.17), "clic", 0.4],
  [w(2, "sola."), "brillo", 0.4],
  [w(3, "aguja,") + 0.12, "negacion", 0.25],
  [w(3, "hilo") + 0.12, "negacion", 0.25],
  [w(3, "segundos."), "tic", 0.45],
  // leche
  [w(4, "leche"), "pop", 0.4],
  [w(4, "Tokio."), "pop", 0.4],
  [enVideo(46.4), "vertido", 0.35],
  [w(5, "doce"), "pop", 0.45],
  [w(5, "Hokkaido"), "pop", 0.4],
  [w(5, "vino."), "cristal", 0.35],
  [w(6, "diferente."), "exito", 0.35],
  // piscina
  [w(7, "Kanazawa."), "chapuzon", 0.35],
  [w(8, "agua,"), "gota", 0.4],
  [w(8, "camina,"), "pop", 0.4],
  [w(8, "salta"), "boing", 0.35],
  [w(8, "fotos"), "camara", 0.45],
  [w(9, "truco:"), "magia", 0.3],
  [w(9, "centímetros"), "pop", 0.45],
  [w(9, "cristal."), "cristal", 0.4],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(10, "comentarios."), "pop", 0.4],
];

// cierre: tres tarjetas con un trozo de cada cosa
export const TARJETAS = [
  { n: "#3", nombre: "TIRITAS SIN PUNTOS", src: 17.4 },
  { n: "#2", nombre: "CATA DE LECHE", src: 47.6 },
  { n: "#1", nombre: "PISCINA FALSA", src: 29.0 },
];
export const PREGUNTA = "¿CUÁL PROBARÍAS? 🤔";

// palabras clave en amarillo en el subtítulo
export const CLAVE = new Set(
  ["tres", "japón", "palabras", "magia", "tiritas", "heridas", "puntos", "sola", "aguja", "hilo", "segundos",
    "dos", "cata", "leche", "tokio", "milk", "land", "doce", "hokkaido", "vino", "diferente",
    "uno", "piscina", "kanazawa", "agua", "mojarse", "truco", "diez", "centímetros", "cristal", "comentarios"],
);
