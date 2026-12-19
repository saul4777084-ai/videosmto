// «4 inventos que te van a volar la cabeza» — mismo estilo que InventosJapon4, con sonidos reales de escena.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon6.mp4";
export const VOZ = "voz/inventos_japon6.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[10].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

const N4 = F[1].inicio, N3 = F[4].inicio, N2 = F[6].inicio, N1 = F[8].inicio;

export const TRAMOS: Tramo[] = [
  tramo(0, N4, 0.0, 4.58, 0), // gancho: la gelatina que sale por la caja
  tramo(N4, N3, 4.65, 19.6, 1), // botella de jabón
  tramo(N3, N2, 19.65, 35.55, 2), // lápiz que se planta
  tramo(N2, N1, 35.62, 49.7, 3), // portaminas de 8 colores
  tramo(N1, INICIO_CIERRE, 49.76, 66.0, 4), // pegatinas antimosquitos
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  9.87, 11.67, 12.33, 13.2, 14.87, 16.57, 17.3, 18.03, 18.83, // jabón
  20.03, 20.87, 21.9, 22.5, 23.17, 24.57, 25.8, 29.87, 31.57, 32.7, 33.8, 34.67, // lápiz
  36.4, 37.8, 38.97, 39.77, 40.47, 41.07, 41.93, 42.5, 44.3, 45.47, 46.47, 47.93, // portaminas
  51.57, 54.0, 55.27, 56.17, 57.53, 58.2, 59.53, 60.33, 61.3, // pegatinas
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [N4, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N4 - 0.05, x: 50, y: 13, texto: "INVENTOS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 66, giro: -3 },
  { t: w(0, "cabeza,"), hasta: w(0, "verano.") - 0.1, x: 78, y: 30, emoji: "🤯", tam: 180, giro: 10 },
  { t: w(0, "verano."), hasta: N4 - 0.05, x: 78, y: 30, emoji: "☀️", tam: 170, giro: 8 },
  // #4 botella de jabón
  numero("#4", w(1, "Número"), N3),
  titulo("BOTELLA DE JABÓN", w(1, "botella"), F[2].inicio + 0.6, 58),
  { t: w(1, "jabón."), hasta: F[2].inicio + 0.6, x: 78, y: 30, emoji: "🧼", tam: 160, giro: 10 },
  { t: w(2, "champú,"), hasta: w(2, "sale,") + 0.4, x: 24, y: 30, emoji: "🧴", tam: 150, giro: -8 },
  { t: w(2, "sale,"), hasta: w(2, "acaba,"), x: 76, y: 30, emoji: "💦", tam: 150, giro: 8 },
  { t: w(2, "pastilla"), hasta: F[3].inicio, x: 76, y: 30, emoji: "🧽", tam: 150, giro: 8 },
  { t: w(3, "Cero"), hasta: N3 - 0.05, x: 70, y: 30, texto: "0 PLÁSTICO ♻️", color: "#22a35a", tam: 64, giro: 6 },
  // #3 lápiz que se planta
  numero("#3", w(4, "Número"), N2),
  titulo("EL LÁPIZ QUE SE PLANTA", w(4, "lápiz"), F[5].inicio + 0.6, 50),
  { t: w(4, "planta."), hasta: F[5].inicio + 0.6, x: 78, y: 30, emoji: "✏️", tam: 150, giro: 10 },
  { t: w(5, "maceta,"), hasta: w(5, "riegas") + 0.3, x: 24, y: 30, emoji: "🪴", tam: 150, giro: -8 },
  { t: w(5, "riegas"), hasta: w(5, "semillas"), x: 76, y: 30, emoji: "💧", tam: 150 },
  { t: w(5, "plantas"), hasta: N2 - 0.05, x: 76, y: 30, emoji: "🌱", tam: 160, giro: 8 },
  { t: w(5, "verdad."), hasta: N2 - 0.05, x: 24, y: 30, emoji: "🍓", tam: 150, giro: -8 },
  // #2 portaminas
  numero("#2", w(6, "Número"), N1),
  titulo("PORTAMINAS DE 8 COLORES", w(6, "portaminas"), F[7].inicio + 0.6, 48),
  { t: w(6, "colores."), hasta: F[7].inicio + 0.6, x: 78, y: 30, emoji: "🌈", tam: 160, giro: 10 },
  { t: w(7, "minas"), hasta: w(7, "color"), x: 24, y: 30, texto: "8 EN 1", color: "#2a7de1", tam: 70, giro: -6 },
  { t: w(7, "color"), hasta: w(7, "dibujando"), x: 76, y: 30, emoji: "🎨", tam: 150, giro: 8 },
  { t: w(7, "dibujando"), hasta: N1 - 0.05, x: 76, y: 30, emoji: "✍️", tam: 150, giro: 8 },
  // #1 pegatinas antimosquitos
  numero("#1", w(8, "número"), INICIO_CIERRE),
  titulo("PEGATINAS ANTIMOSQUITOS", w(8, "pegatinas"), F[9].inicio + 0.6, 48),
  { t: w(8, "antimosquitos."), hasta: F[9].inicio + 0.6, x: 78, y: 30, emoji: "🦟", tam: 160, giro: 10 },
  { t: w(9, "niños"), hasta: w(9, "olor"), x: 24, y: 30, emoji: "👶", tam: 150, giro: -8 },
  { t: w(9, "olor"), hasta: w(9, "mosquitos,"), x: 76, y: 30, emoji: "🌿", tam: 150, giro: 8 },
  { t: w(9, "mosquitos,"), hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "🦟", tam: 150 },
  { t: w(9, "mosquitos,") + 0.12, hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "🚫", tam: 175 },
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[N4, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  [0.15, "pop", 0.45],
  [w(0, "cabeza,"), "boing", 0.35],
  ...[w(1, "Número"), w(4, "Número"), w(6, "Número")].map((t): Sonido => [t, "ding", 0.45]),
  [w(8, "número"), "ding", 0.5],
  ...[w(1, "botella"), w(4, "lápiz"), w(6, "portaminas"), w(8, "pegatinas")].map((t): Sonido => [t, "pop", 0.35]),
  // gancho: la gelatina sale de la caja
  [0.3, "chorro", 0.4],
  // jabón (sonidos de la escena)
  [enVideo(5.0), "ducha", 0.3],
  [enVideo(10.4), "clic", 0.45],
  [enVideo(12.0), "chorro", 0.45],
  [enVideo(13.25), "ducha", 0.25],
  [w(3, "Cero"), "exito", 0.3],
  // lápiz
  [enVideo(22.0), "lapiz", 0.45],
  [enVideo(26.0), "gota", 0.45],
  [enVideo(30.0), "tierra", 0.45],
  [w(5, "plantas"), "magia", 0.3],
  // portaminas
  [enVideo(37.0), "clic", 0.5],
  [enVideo(40.4), "lapiz", 0.4],
  [enVideo(42.0), "clic", 0.45],
  [enVideo(42.6), "lapiz", 0.4],
  // pegatinas
  [w(8, "antimosquitos."), "mosquito", 0.35],
  [enVideo(50.2), "envoltorio", 0.4],
  [enVideo(56.3), "tijeras", 0.5],
  [w(9, "mosquitos,") + 0.12, "negacion", 0.25],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(10, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#4", nombre: "BOTELLA DE JABÓN", src: 12.0 },
  { n: "#3", nombre: "LÁPIZ QUE SE PLANTA", src: 33.2 },
  { n: "#2", nombre: "PORTAMINAS 8 COLORES", src: 39.3 },
  { n: "#1", nombre: "PEGATINAS ANTIMOSQUITOS", src: 55.5 },
];
export const PREGUNTA = "¿CUÁL COMPRARÍAS? 🤔";

export const CLAVE = new Set(
  ["cuatro", "inventos", "cabeza", "verano", "botella", "jabón", "gel", "champú", "pestaña", "pastilla", "cero", "plástico",
    "tres", "lápiz", "planta", "maceta", "riegas", "semillas", "plantas", "dos", "portaminas", "ocho", "colores", "minas",
    "color", "uno", "pegatinas", "antimosquitos", "niños", "olor", "mosquitos", "piel", "comentarios"],
);
