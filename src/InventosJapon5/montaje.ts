// «3 inventos que parecen del futuro» — mismo estilo que InventosJapon2.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon5.mp4";
export const VOZ = "voz/inventos_japon5.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[9].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

const N3 = F[1].inicio, N2 = F[4].inicio, N1 = F[7].inicio;

export const TRAMOS: Tramo[] = [
  // gancho: un plano de cada invento
  tramo(0, 1.6, 58.0, 59.6, 0),
  tramo(1.6, 3.2, 13.0, 14.6, 0),
  tramo(3.2, N3, 26.1, 27.6, 0),
  tramo(N3, N2, 45.25, 63.7, 1), // platos
  tramo(N2, N1, 0.0, 25.35, 2), // cama
  // cola robótica (sin el plano oscuro de 37,9 a 38,9)
  tramo(N1, N1 + (INICIO_CIERRE - N1) * (12.45 / 18.45), 25.45, 37.9, 3),
  tramo(N1 + (INICIO_CIERRE - N1) * (12.45 / 18.45), INICIO_CIERRE, 38.9, 44.9, 3),
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  47.47, 49.3, 50.18, 51.02, 53.15, 54.23, 57.82, 60.5, 61.7, // platos
  1.58, 2.7, 3.62, 5.18, 6.22, 6.85, 8.82, 10.58, 12.72, 14.22, 15.15, 16.1, 18.48, 19.88, 21.27, 23.3, 24.97, // cama
  26.33, 27.63, 29.85, 30.98, 33.13, 35.03, 41.08, 42.53, // cola
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [1.6, 3.2, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N3 - 0.05, x: 50, y: 13, texto: "INVENTOS DEL FUTURO 🚀", color: "#e8202a", tam: 64, giro: -3 },
  { t: w(0, "envidia."), hasta: N3 - 0.05, x: 78, y: 30, emoji: "🤩", tam: 180, giro: 10 },
  // #3 platos
  numero("#3", w(1, "Número"), N2),
  titulo("PLATOS EN BLOC", w(1, "platos"), F[2].inicio + 0.6, 62),
  { t: w(1, "bloc."), hasta: F[2].inicio + 0.6, x: 78, y: 30, emoji: "🍽️", tam: 150, giro: 8 },
  { t: w(2, "comes,"), hasta: w(2, "arrancas"), x: 24, y: 30, emoji: "😋", tam: 150, giro: -8 },
  { t: w(2, "arrancas"), hasta: w(2, "nuevo."), x: 76, y: 30, emoji: "📄", tam: 150, giro: 8 },
  { t: w(2, "nuevo."), hasta: F[3].inicio + 0.2, x: 76, y: 30, emoji: "✨", tam: 150 },
  { t: w(3, "fregar"), hasta: N2 - 0.05, x: 50, y: 27, emoji: "🧽", tam: 150 },
  { t: w(3, "fregar") + 0.12, hasta: N2 - 0.05, x: 50, y: 27, emoji: "🚫", tam: 175 },
  // #2 cama
  numero("#2", w(4, "Número"), N1),
  titulo("CAMA ANTITERREMOTOS", w(4, "cama"), F[5].inicio + 0.6, 52),
  { t: w(4, "antiterremotos."), hasta: F[5].inicio + 0.6, x: 78, y: 30, emoji: "🛏️", tam: 150, giro: 10 },
  { t: w(5, "diseño"), hasta: w(5, "tiembla"), x: 76, y: 30, texto: "CONCEPTO", color: "#2a7de1", tam: 60, giro: 6 },
  { t: w(5, "tiembla"), hasta: w(5, "caja"), x: 24, y: 30, texto: "¡TERREMOTO!", color: "#e8202a", tam: 60, giro: -6 },
  { t: w(5, "acero"), hasta: F[6].inicio + 0.2, x: 76, y: 30, emoji: "🛡️", tam: 150, giro: 8 },
  { t: w(6, "agua,"), hasta: N1 - 0.05, x: 22, y: 31, emoji: "💧", tam: 130 },
  { t: w(6, "comida,"), hasta: N1 - 0.05, x: 40, y: 27, emoji: "🍞", tam: 130 },
  { t: w(6, "botiquín"), hasta: N1 - 0.05, x: 60, y: 27, emoji: "🩹", tam: 130 },
  { t: w(6, "radio."), hasta: N1 - 0.05, x: 80, y: 31, emoji: "📻", tam: 130 },
  // #1 cola
  numero("#1", w(7, "número"), INICIO_CIERRE),
  titulo("COLA ROBÓTICA", w(7, "cola"), F[8].inicio + 0.6, 64),
  { t: w(7, "robótica."), hasta: F[8].inicio + 0.6, x: 78, y: 30, emoji: "🦎", tam: 160, giro: 10 },
  { t: w(8, "Japón"), hasta: w(8, "equilibrio,"), x: 24, y: 30, emoji: "🇯🇵", tam: 140, giro: -8 },
  { t: w(8, "equilibrio,"), hasta: w(8, "contrario"), x: 76, y: 30, emoji: "⚖️", tam: 150, giro: 8 },
  { t: w(8, "contrario"), hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "↔️", tam: 150 },
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.32]),
  [0.15, "pop", 0.5],
  [w(0, "envidia."), "boing", 0.4],
  [w(1, "Número"), "ding", 0.5],
  [w(4, "Número"), "ding", 0.5],
  [w(7, "número"), "ding", 0.55],
  [w(1, "platos"), "pop", 0.4],
  [w(4, "cama"), "pop", 0.4],
  [w(7, "cola"), "pop", 0.4],
  // platos
  [w(2, "comes,"), "pop", 0.4],
  [w(2, "arrancas"), "papel", 0.45],
  [w(2, "nuevo."), "brillo", 0.4],
  [w(3, "fregar") + 0.12, "negacion", 0.25],
  // cama
  [w(5, "tiembla"), "trueno", 0.3],
  [w(5, "acero"), "metal", 0.4],
  ...[w(6, "agua,"), w(6, "comida,"), w(6, "botiquín"), w(6, "radio.")].map((t): Sonido => [t, "pop", 0.45]),
  // cola
  [w(8, "Japón"), "pop", 0.4],
  [w(8, "equilibrio,"), "magia", 0.3],
  [w(8, "contrario"), "boing", 0.35],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(9, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#3", nombre: "PLATOS EN BLOC", src: 52.0 },
  { n: "#2", nombre: "CAMA ANTITERREMOTOS", src: 2.2 },
  { n: "#1", nombre: "COLA ROBÓTICA", src: 33.5 },
];
export const PREGUNTA = "¿CUÁL QUIERES? 🤔";

export const CLAVE = new Set(
  ["tres", "inventos", "futuro", "envidia", "platos", "papel", "bloc", "taco", "arrancas", "nuevo", "fregar",
    "dos", "cama", "antiterremotos", "diseño", "tiembla", "acero", "suelo", "agua", "comida", "botiquín", "radio",
    "uno", "cola", "robótica", "japón", "equilibrio", "contrario", "comentarios"],
);
