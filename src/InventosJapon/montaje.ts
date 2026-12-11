// «3 inventos que parecen sacados de Japón» — recopilatorio con clips reales, voz de Gerardo,
// subtítulo de una palabra, stickers y un efecto por corte. Todo en segundos del video final.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon.mp4";
export const VOZ = "voz/inventos_japon.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;
const fin = (i: number) => F[i].inicio + F[i].segundos;

// segundo exacto en que se dice una palabra de una frase
export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const FINAL = fin(9) + 0.4;
export const INICIO_CIERRE = F[9].inicio;

// Tramos del clip: [inicio en el video, fin en el video, segundo del clip original]
// la velocidad se ajusta sola para que cada invento dure lo que dura su parte de la voz.
type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: 0 | 1 | 2 | 3 };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: Tramo["seccion"]): Tramo => ({ de, a, src, srcFin, seccion });

const SECCIONES = {
  jabon: { src: 4.25, srcFin: 21.95 },
  cepillo: { src: 21.98, srcFin: 38.05 },
  abridor: { src: 38.08, srcFin: 51.0 },
};

export const TRAMOS: Tramo[] = [
  // gancho: tres planos rápidos, uno de cada invento
  tramo(0, 1.6, 39.3, 40.9, 0),
  tramo(1.6, 3.2, 13.6, 15.1, 0),
  tramo(3.2, F[1].inicio, 33.1, 34.45, 0),
  tramo(F[1].inicio, F[4].inicio, SECCIONES.jabon.src, SECCIONES.jabon.srcFin, 1),
  tramo(F[4].inicio, F[7].inicio, SECCIONES.cepillo.src, SECCIONES.cepillo.srcFin, 2),
  tramo(F[7].inicio, INICIO_CIERRE, SECCIONES.abridor.src, SECCIONES.abridor.srcFin, 3),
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
  5.67, 6.9, 7.93, 9.33, 10.97, 13.0, 13.6, 15.1, 16.13, 19.17, 20.8, 23.3, 25.37, 26.17, 27.1, 29.93, 30.6, 31.53, 32.13,
  33.07, 34.47, 35.33, 36.57, 37.3, 37.93, 40.93, 42.83, 44.4, 46.7, 48.93,
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [1.6, 3.2, F[1].inicio, F[4].inicio, F[7].inicio, INICIO_CIERRE];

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

const durante = (d: number) => d;
export const STICKERS: Sticker[] = [
  // gancho
  { t: 0.15, hasta: F[1].inicio - 0.05, x: 50, y: 13, texto: "INVENTOS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 70, giro: -3 },
  { t: w(0, "encantar."), hasta: F[1].inicio - 0.05, x: 78, y: 30, emoji: "😱", tam: 190, giro: 10 },
  // #3 jabón
  { t: w(1, "Número"), hasta: F[4].inicio - 0.05, x: 18, y: 12, texto: "#3", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(1, "jabón"), hasta: F[2].inicio, x: 58, y: 13, texto: "JABÓN DE ACERO", color: "#ffffff", tam: 62, giro: 3 },
  { t: w(2, "espuma"), hasta: w(2, "espuma") + durante(1.4), x: 76, y: 31, emoji: "🫧", tam: 160 },
  { t: w(2, "espuma") + 0.15, hasta: w(2, "espuma") + durante(1.4), x: 76, y: 31, emoji: "❌", tam: 150 },
  { t: w(2, "nunca"), hasta: F[3].inicio, x: 26, y: 32, emoji: "♾️", tam: 170, giro: -6 },
  { t: w(3, "agua"), hasta: w(3, "agua") + 1.1, x: 78, y: 30, emoji: "💧", tam: 150 },
  { t: w(3, "ajo,"), hasta: F[4].inicio - 0.05, x: 22, y: 31, emoji: "🧄", tam: 150, giro: -10 },
  { t: w(3, "cebolla"), hasta: F[4].inicio - 0.05, x: 50, y: 27, emoji: "🧅", tam: 150 },
  { t: w(3, "pescado."), hasta: F[4].inicio - 0.05, x: 78, y: 31, emoji: "🐟", tam: 150, giro: 10 },
  // #2 cepillo
  { t: w(4, "Número"), hasta: F[7].inicio - 0.05, x: 18, y: 12, texto: "#2", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(4, "cepillo"), hasta: F[5].inicio + 0.4, x: 58, y: 13, texto: "CEPILLO MINI", color: "#ffffff", tam: 62, giro: 3 },
  { t: w(5, "desechable"), hasta: w(5, "desechable") + 1.2, x: 78, y: 30, emoji: "🗑️", tam: 140, giro: 8 },
  { t: w(5, "bolita"), hasta: w(5, "deshace") + 0.9, x: 24, y: 31, emoji: "🫧", tam: 150 },
  { t: w(5, "deshace"), hasta: w(5, "deshace") + 0.9, x: 36, y: 26, emoji: "✨", tam: 120 },
  { t: w(5, "agua."), hasta: F[6].inicio + 0.2, x: 76, y: 30, emoji: "💧", tam: 150 },
  { t: w(5, "agua.") + 0.12, hasta: F[6].inicio + 0.2, x: 76, y: 30, emoji: "🚫", tam: 170 },
  { t: w(6, "coche,"), hasta: F[7].inicio - 0.05, x: 22, y: 31, emoji: "🚗", tam: 150, giro: -8 },
  { t: w(6, "trabajo"), hasta: F[7].inicio - 0.05, x: 50, y: 27, emoji: "💼", tam: 140 },
  { t: w(6, "comer."), hasta: F[7].inicio - 0.05, x: 78, y: 31, emoji: "🍔", tam: 150, giro: 8 },
  // #1 abridor
  { t: w(7, "número"), hasta: INICIO_CIERRE - 0.05, x: 18, y: 12, texto: "#1", color: "#ffd400", tam: 110, giro: -8 },
  { t: w(7, "abridor"), hasta: F[8].inicio, x: 60, y: 13, texto: "ABRIDOR DE LATAS", color: "#ffffff", tam: 58, giro: 3 },
  { t: w(7, "entera"), hasta: F[8].inicio, x: 80, y: 30, emoji: "🥫", tam: 150, giro: 10 },
  { t: w(8, "encima,"), hasta: w(8, "aprietas,") + 0.8, x: 74, y: 34, flecha: true, tam: 200, giro: 0 },
  { t: w(8, "aprietas,"), hasta: w(8, "aprietas,") + 1.0, x: 26, y: 30, emoji: "💪", tam: 150, giro: -8 },
  { t: w(8, "vaso,"), hasta: INICIO_CIERRE - 0.05, x: 78, y: 28, emoji: "🥤", tam: 150, giro: 8 },
  { t: w(8, "corten."), hasta: INICIO_CIERRE - 0.05, x: 24, y: 30, emoji: "✅", tam: 150 },
];

// ---------- efectos de sonido ----------
export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  // cada cambio grande de plano: whoosh; cada corte interno: swoosh suave
  [0, "subida", 0.35],
  ...CAMBIOS.map((t): Sonido => [t - 0.12, "whoosh", 0.45]),
  ...CORTES.map((t): Sonido => [t - 0.08, "swoosh", 0.22]),
  // gancho
  [0.15, "pop", 0.5],
  [w(0, "encantar."), "boing", 0.45],
  // números
  [w(1, "Número"), "ding", 0.5],
  [w(4, "Número"), "ding", 0.5],
  [w(7, "número"), "ding", 0.55],
  [w(1, "jabón"), "pop", 0.4],
  [w(4, "cepillo"), "pop", 0.4],
  [w(7, "abridor"), "pop", 0.4],
  // jabón
  [w(1, "acero"), "brillo", 0.4],
  [w(2, "espuma"), "burbujas", 0.35],
  [w(2, "espuma") + 0.15, "error", 0.25],
  [w(2, "nunca"), "magia", 0.3],
  [enVideo(13.6), "salpicadura", 0.35],
  [enVideo(16.13), "gota", 0.4],
  [enVideo(19.17), "gota", 0.35],
  [w(3, "ajo,"), "pop", 0.45],
  [w(3, "cebolla"), "pop", 0.45],
  [w(3, "pescado."), "pop", 0.45],
  // cepillo
  [w(5, "desechable"), "pop", 0.4],
  [w(5, "bolita"), "burbuja", 0.45],
  [w(5, "deshace"), "magia", 0.35],
  [w(5, "agua.") + 0.12, "negacion", 0.3],
  [w(6, "coche,"), "pop", 0.45],
  [w(6, "trabajo"), "pop", 0.45],
  [w(6, "comer."), "pop", 0.45],
  // abridor
  [w(7, "entera"), "pop", 0.4],
  [w(8, "encima,"), "swoosh", 0.4],
  [w(8, "aprietas,"), "clic", 0.5],
  [enVideo(44.4), "clic", 0.4],
  [enVideo(46.7), "clic", 0.4],
  [enVideo(50.5), "metal", 0.4],
  [w(8, "vaso,"), "pop", 0.45],
  [w(8, "corten."), "exito", 0.4],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(9, "comentarios."), "pop", 0.4],
];

// cierre: tres tarjetas con un trozo de cada invento
export const TARJETAS = [
  { n: "#3", nombre: "JABÓN DE ACERO", src: 19.2 },
  { n: "#2", nombre: "CEPILLO MINI", src: 27.1 },
  { n: "#1", nombre: "ABRIDOR DE LATAS", src: 47.0 },
];

// palabras clave en amarillo en el subtítulo
export const CLAVE = new Set(
  ["tres", "japón", "encantar", "jabón", "acero", "inoxidable", "metal", "espuma", "nunca", "ajo", "cebolla", "pescado",
    "dos", "cepillo", "mini", "desechable", "bolita", "agua", "uno", "abridor", "tapa", "entera", "vaso", "bordes", "comentarios"],
);
