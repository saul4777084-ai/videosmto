// «3 inventos geniales que te hacen la vida más fácil» — mismo estilo que InventosJapon5, con sonidos reales de escena.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon7.mp4";
export const VOZ = "voz/inventos_japon7.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[7].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

const N3 = F[1].inicio, N2 = F[3].inicio, N1 = F[5].inicio;

export const TRAMOS: Tramo[] = [
  tramo(0, 3.3, 0.0, 3.85, 0), // gancho: el bizcocho japonés
  tramo(3.3, N3, 9.2, 11.7, 0), // y un vistazo de las venas
  tramo(N3, N2, 3.95, 17.15, 1), // detector de venas
  tramo(N2, N1, 17.25, 30.1, 2), // bolígrafos de papel
  tramo(N1, INICIO_CIERRE, 30.2, 43.2, 3), // parches para aftas
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  6.4, 9.1, // venas
  18.1, 20.3, 21.13, 22.13, 23.87, 27.63, 28.5, // bolígrafos
  31.5, 32.43, 33.87, 34.8, 35.67, 37.37, 38.57, 42.17, // parches
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [3.3, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N3 - 0.05, x: 50, y: 13, texto: "INVENTOS GENIALES 💡", color: "#e8202a", tam: 66, giro: -3 },
  { t: w(0, "fácil,"), hasta: N3 - 0.05, x: 78, y: 30, emoji: "😍", tam: 180, giro: 10 },
  // #3 venas
  numero("#3", w(1, "Número"), N2),
  titulo("DETECTOR DE VENAS", w(1, "detector"), F[2].inicio + 0.6, 58),
  { t: w(1, "venas."), hasta: F[2].inicio + 0.6, x: 78, y: 30, emoji: "🩸", tam: 150, giro: 10 },
  { t: w(2, "proyecta"), hasta: w(2, "enfermera"), x: 24, y: 30, emoji: "🔦", tam: 150, giro: -8 },
  { t: w(2, "enfermera"), hasta: w(2, "primera."), x: 76, y: 30, emoji: "💉", tam: 150, giro: 8 },
  { t: w(2, "primera."), hasta: N2 - 0.05, x: 76, y: 30, emoji: "🎯", tam: 160, giro: 8 },
  // #2 bolígrafos de papel
  numero("#2", w(3, "Número"), N1),
  titulo("BOLÍGRAFOS DE PAPEL", w(3, "bolígrafos"), F[4].inicio + 0.6, 54),
  { t: w(3, "papel."), hasta: F[4].inicio + 0.6, x: 78, y: 30, emoji: "🖊️", tam: 150, giro: 10 },
  { t: w(4, "tarjeta,"), hasta: w(4, "cartera"), x: 24, y: 30, emoji: "💳", tam: 150, giro: -8 },
  { t: w(4, "cartera"), hasta: w(4, "escriben"), x: 76, y: 30, emoji: "👛", tam: 150, giro: 8 },
  { t: w(4, "escriben"), hasta: N1 - 0.05, x: 76, y: 30, emoji: "✍️", tam: 150, giro: 8 },
  // #1 parches para aftas
  numero("#1", w(5, "número"), INICIO_CIERRE),
  titulo("PARCHES PARA AFTAS", w(5, "parches"), F[6].inicio + 0.6, 56),
  { t: w(5, "aftas."), hasta: F[6].inicio + 0.6, x: 78, y: 30, emoji: "👄", tam: 150, giro: 10 },
  { t: w(6, "tirita,"), hasta: w(6, "comer"), x: 24, y: 30, emoji: "🩹", tam: 150, giro: -8 },
  { t: w(6, "comer"), hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "🍜", tam: 150, giro: 8 },
  { t: w(6, "tanto."), hasta: INICIO_CIERRE - 0.05, x: 24, y: 30, emoji: "😌", tam: 150, giro: -8 },
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[3.3, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  [0.15, "pop", 0.45],
  [w(0, "fácil,"), "boing", 0.35],
  [w(1, "Número"), "ding", 0.45],
  [w(3, "Número"), "ding", 0.45],
  [w(5, "número"), "ding", 0.5],
  ...[w(1, "detector"), w(3, "bolígrafos"), w(5, "parches")].map((t): Sonido => [t, "pop", 0.35]),
  // venas (sonidos de la escena)
  [3.35, "escaner", 0.35],
  [enVideo(4.2), "escaner", 0.4],
  [enVideo(9.2), "escaner", 0.35],
  [w(2, "primera."), "exito", 0.3],
  // bolígrafos
  [enVideo(18.3), "papel", 0.4],
  [enVideo(21.2), "papel", 0.35],
  [enVideo(25.2), "envoltorio", 0.3],
  [enVideo(29.0), "lapiz", 0.45],
  // parches
  [enVideo(33.2), "envoltorio", 0.45],
  [enVideo(34.0), "envoltorio", 0.35],
  [w(6, "tanto."), "brillo", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(7, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#3", nombre: "DETECTOR DE VENAS", src: 12.5 },
  { n: "#2", nombre: "BOLÍGRAFOS DE PAPEL", src: 22.3 },
  { n: "#1", nombre: "PARCHES PARA AFTAS", src: 35.2 },
];
export const PREGUNTA = "¿CUÁL PROBARÍAS? 🤔";

export const CLAVE = new Set(
  ["tres", "inventos", "geniales", "fácil", "ya", "detector", "venas", "brazo", "proyecta", "piel", "enfermera", "primera",
    "dos", "bolígrafos", "papel", "planos", "tarjeta", "cartera", "escriben", "uno", "parches", "aftas", "llaga", "tirita",
    "comer", "duela", "comentarios"],
);
