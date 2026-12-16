// «5 cosas de Japón que hacen que el resto del mundo parezca anticuado» — mismo estilo que InventosJapon3.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon4.mp4";
export const VOZ = "voz/inventos_japon4.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

// segundo exacto en que se dice una palabra de una frase
export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[11].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

// inicio de cada número en la voz: #5, #4, #3, #2, #1
const N5 = F[1].inicio, N4 = F[3].inicio, N3 = F[5].inicio, N2 = F[7].inicio, N1 = F[9].inicio;

export const TRAMOS: Tramo[] = [
  tramo(0, N5, 0.0, 5.15, 0), // gancho: el zapato que se cierra solo
  tramo(N5, N4, 5.25, 21.72, 1), // libreta
  tramo(N4, N3, 21.8, 27.45, 2), // casas estrechas
  tramo(N3, N2, 27.5, 33.35, 3), // garajes
  tramo(N2, N1, 33.4, 39.2, 4), // perchas y parrilla
  tramo(N1, INICIO_CIERRE, 39.25, 56.3, 5), // enjuague
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  7.05, 11.18, 13.22, 13.78, 14.42, 14.95, 15.58, 16.23, 16.9, 17.47, 18.23, 18.9, 19.93, // libreta
  22.38, 23.42, 24.57, 26.15, // casas
  28.45, 29.35, 30.62, 31.83, 32.33, // garajes
  36.02, 37.72, // perchas y cocina
  45.22, 46.47, 52.47, // enjuague
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [N5, N4, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });

export const STICKERS: Sticker[] = [
  // gancho
  { t: 0.15, hasta: N5 - 0.05, x: 50, y: 13, texto: "COSAS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 70, giro: -3 },
  { t: w(0, "anticuado."), hasta: N5 - 0.05, x: 78, y: 30, emoji: "🦖", tam: 170, giro: 10 },
  // #5 libreta
  numero("#5", w(1, "Número"), N4),
  titulo("LIBRETA A PRUEBA DE TODO", w(1, "libreta"), F[2].inicio + 0.6, 48),
  { t: w(1, "todo."), hasta: F[2].inicio + 0.6, x: 78, y: 30, emoji: "📒", tam: 150, giro: 8 },
  { t: w(2, "tinta"), hasta: w(2, "trapo"), x: 24, y: 30, emoji: "🖋️", tam: 140, giro: -8 },
  { t: w(2, "café,"), hasta: w(2, "trapo"), x: 76, y: 30, emoji: "☕", tam: 150, giro: 8 },
  { t: w(2, "limpia,"), hasta: w(2, "agua.") - 0.1, x: 76, y: 30, emoji: "✨", tam: 150 },
  { t: w(2, "agua."), hasta: N4 - 0.05, x: 76, y: 30, emoji: "🌊", tam: 160, giro: 8 },
  // #4 casas
  numero("#4", w(3, "Número"), N3),
  titulo("CASAS ESTRECHAS", w(3, "casas"), F[4].inicio + 0.6, 60),
  { t: w(3, "estrechas"), hasta: F[4].inicio + 0.6, x: 78, y: 30, emoji: "🏠", tam: 160, giro: 10 },
  { t: w(4, "puerta,"), hasta: w(4, "pisos.") - 0.1, x: 24, y: 30, emoji: "🚪", tam: 150, giro: -8 },
  { t: w(4, "pisos."), hasta: N3 - 0.05, x: 76, y: 30, emoji: "🏢", tam: 150, giro: 8 },
  // #3 garajes
  numero("#3", w(5, "Número"), N2),
  titulo("GARAJES AL MILÍMETRO", w(5, "garajes"), F[6].inicio + 0.6, 52),
  { t: w(5, "milímetro."), hasta: F[6].inicio + 0.6, x: 78, y: 30, emoji: "📏", tam: 150, giro: 10 },
  { t: w(6, "coche"), hasta: w(6, "morro,") + 0.3, x: 24, y: 30, emoji: "🚗", tam: 150, giro: -8 },
  { t: w(6, "morro,"), hasta: w(6, "aparcan"), x: 76, y: 30, emoji: "😅", tam: 150, giro: 8 },
  { t: w(6, "encima"), hasta: N2 - 0.05, x: 76, y: 30, emoji: "⬆️", tam: 150 },
  // #2 trucos de casa
  numero("#2", w(7, "Número"), N1),
  titulo("TRUCOS DE CASA", w(7, "trucos"), F[8].inicio + 0.6, 62),
  { t: w(8, "Perchas"), hasta: w(8, "fuegos,"), x: 78, y: 30, emoji: "👕", tam: 150, giro: 8 },
  { t: w(8, "fuegos,"), hasta: w(8, "pescado.") , x: 24, y: 30, emoji: "🔥", tam: 150, giro: -8 },
  { t: w(8, "pescado."), hasta: N1 - 0.05, x: 76, y: 30, emoji: "🐟", tam: 160, giro: 8 },
  // #1 enjuague
  numero("#1", w(9, "número"), INICIO_CIERRE),
  titulo("ENJUAGUE DE LIMÓN", w(9, "enjuague"), F[10].inicio + 0.6, 56),
  { t: w(9, "limón."), hasta: F[10].inicio + 0.6, x: 78, y: 30, emoji: "🍋", tam: 160, giro: 10 },
  { t: w(10, "caramelo,"), hasta: w(10, "gárgaras"), x: 24, y: 30, emoji: "🍬", tam: 150, giro: -8 },
  { t: w(10, "gárgaras"), hasta: w(10, "escupes"), x: 76, y: 30, emoji: "😮‍💨", tam: 150, giro: 8 },
  { t: w(10, "suciedad"), hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "🤢", tam: 160, giro: 8 },
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[N5, N4, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.32]),
  [0.15, "pop", 0.5],
  [w(0, "anticuado."), "boing", 0.4],
  ...[w(1, "Número"), w(3, "Número"), w(5, "Número"), w(7, "Número")].map((t): Sonido => [t, "ding", 0.5]),
  [w(9, "número"), "ding", 0.55],
  ...[w(1, "libreta"), w(3, "casas"), w(5, "garajes"), w(7, "trucos"), w(9, "enjuague")].map((t): Sonido => [t, "pop", 0.4]),
  // libreta
  [w(2, "tinta"), "gota", 0.4],
  [w(2, "café,"), "vertido", 0.3],
  [w(2, "limpia,"), "brillo", 0.4],
  [w(2, "agua."), "chapuzon", 0.35],
  // casas
  [w(4, "puerta,"), "toc_toc", 0.4],
  [w(4, "pisos."), "pop", 0.4],
  // garajes
  [w(6, "morro,"), "boing", 0.35],
  [w(6, "encima"), "subida", 0.3],
  // trucos
  [w(8, "Perchas"), "clic", 0.5],
  [w(8, "fuegos,"), "fuego", 0.3],
  [w(8, "pescado."), "pop", 0.4],
  // enjuague
  [w(9, "limón."), "pop", 0.4],
  [w(10, "gárgaras"), "burbujas", 0.35],
  [w(10, "suciedad"), "error", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(11, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#5", nombre: "LIBRETA A PRUEBA DE TODO", src: 11.5 },
  { n: "#4", nombre: "CASAS ESTRECHAS", src: 24.6 },
  { n: "#3", nombre: "GARAJES AL MILÍMETRO", src: 28.6 },
  { n: "#2", nombre: "PARRILLA ESCONDIDA", src: 36.5 },
  { n: "#1", nombre: "ENJUAGUE DE LIMÓN", src: 40.5 },
];
export const PREGUNTA = "¿CUÁL QUIERES? 🤔";

export const CLAVE = new Set(
  ["cinco", "japón", "anticuado", "libreta", "todo", "tinta", "café", "limpia", "agua", "cuatro", "casas", "estrechas",
    "puerta", "pisos", "tres", "garajes", "milímetro", "coche", "persiana", "morro", "encima", "dos", "trucos", "perchas",
    "parrilla", "pescado", "uno", "enjuague", "limón", "caramelo", "gárgaras", "suciedad", "boca", "comentarios"],
);
