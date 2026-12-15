// «5 cosas que parecen sacadas de Japón» — mismo estilo que InventosJapon2: clips reales, voz de Gerardo
// (ElevenLabs), subtítulo de una palabra, stickers y un efecto por corte. Segundos del video final.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon3.mp4";
export const VOZ = "voz/inventos_japon3.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

// segundo exacto en que se dice una palabra de una frase
export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[12].inicio;
export const FINAL = alineado.duracion + 0.5;

// Tramos del clip: [inicio en el video, fin en el video, segundo del clip original]
// la velocidad se ajusta sola para que cada cosa dure lo que dura su parte de la voz.
type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

// inicio de cada número en la voz: #5, #4, #3, #2, #1
const N5 = F[1].inicio, N4 = F[3].inicio, N3 = F[6].inicio, N2 = F[8].inicio, N1 = F[10].inicio;

export const TRAMOS: Tramo[] = [
  // gancho: el flan y el vaso de Shin-chan
  tramo(0, 1.6, 0.1, 1.85, 0),
  tramo(1.6, N5, 1.95, 5.95, 0),
  tramo(N5, N4, 12.6, 26.25, 1), // cenicero
  tramo(N4, N3, 26.35, 40.95, 2), // paraguas
  tramo(N3, N2, 41.05, 55.3, 3), // pollito
  tramo(N2, N1, 55.45, 68.4, 4), // pastel en lata
  tramo(N1, INICIO_CIERRE, 6.0, 12.55, 5), // gato 3D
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
  14.38, 15.42, 17.05, 19.53, 20.27, 21.0, 22.47, // cenicero
  28.85, 36.45, 38.6, // paraguas
  49.0, 50.73, // pollito
  56.03, 56.83, 57.5, 58.03, 59.1, 59.8, 60.65, 61.42, 62.95, 63.58, 64.15, 64.95, 66.18, 67.72, // pastel
  10.0, 12.03, // gato
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [1.6, N5, N4, N3, N2, N1, INICIO_CIERRE];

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

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });

export const STICKERS: Sticker[] = [
  // gancho
  { t: 0.15, hasta: N5 - 0.05, x: 50, y: 13, texto: "COSAS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 70, giro: -3 },
  { t: w(0, "uno"), hasta: N5 - 0.05, x: 78, y: 30, emoji: "😱", tam: 180, giro: 10 },
  // #5 cenicero
  numero("#5", w(1, "Número"), N4),
  titulo("CENICERO DE PAPEL", w(1, "cenicero"), F[2].inicio + 0.6, 56),
  { t: w(1, "papel."), hasta: F[2].inicio + 0.6, x: 78, y: 30, emoji: "📄", tam: 150, giro: 8 },
  { t: w(2, "arena"), hasta: w(2, "colillas,") + 0.2, x: 24, y: 30, emoji: "🔵", tam: 130 },
  { t: w(2, "colillas,"), hasta: w(2, "llena") , x: 76, y: 30, emoji: "🚬", tam: 150, giro: 8 },
  { t: w(2, "basura."), hasta: N4 - 0.05, x: 76, y: 30, emoji: "🗑️", tam: 160, giro: 8 },
  { t: w(2, "basura.") + 0.15, hasta: N4 - 0.05, x: 26, y: 30, emoji: "👍", tam: 150, giro: -8 },
  // #4 paraguas
  numero("#4", w(3, "Número"), N3),
  titulo("PARAGUAS ANTIAGUA", w(3, "paraguas"), F[4].inicio + 0.6, 56),
  { t: w(3, "moja."), hasta: F[4].inicio + 0.3, x: 78, y: 30, emoji: "☔", tam: 160, giro: 10 },
  { t: w(4, "agua"), hasta: w(4, "seco,"), x: 24, y: 30, emoji: "💧", tam: 150 },
  { t: w(4, "seco,"), hasta: F[5].inicio, x: 76, y: 30, emoji: "😮", tam: 160, giro: 8 },
  { t: w(5, "pie"), hasta: N3 - 0.05, x: 76, y: 30, emoji: "🧍", tam: 160, giro: 6 },
  // #3 pollito
  numero("#3", w(6, "Número"), N2),
  titulo("SEPARADOR DE HUEVOS", w(6, "pollito"), F[7].inicio + 0.5, 52),
  { t: w(6, "pollito"), hasta: F[7].inicio + 0.5, x: 78, y: 30, emoji: "🐥", tam: 160, giro: 10 },
  { t: w(7, "huevo"), hasta: w(7, "inclinas"), x: 24, y: 30, emoji: "🥚", tam: 150, giro: -8 },
  { t: w(7, "escupe"), hasta: w(7, "yema") - 0.1, x: 76, y: 30, emoji: "💦", tam: 150, giro: 8 },
  { t: w(7, "yema"), hasta: N2 - 0.05, x: 76, y: 30, emoji: "🍳", tam: 160, giro: 8 },
  // #2 pastel en lata
  numero("#2", w(8, "Número"), N1),
  titulo("PASTEL EN LATA", w(8, "pastel"), F[9].inicio + 0.6, 62),
  { t: w(8, "lata."), hasta: F[9].inicio + 0.6, x: 78, y: 30, emoji: "🥫", tam: 160, giro: 10 },
  { t: w(9, "refresco"), hasta: w(9, "capas") , x: 24, y: 30, emoji: "🥤", tam: 150, giro: -8 },
  { t: w(9, "bizcocho"), hasta: N1 - 0.05, x: 76, y: 30, emoji: "🍰", tam: 160, giro: 8 },
  { t: w(9, "cuchara."), hasta: N1 - 0.05, x: 24, y: 30, emoji: "🥄", tam: 150, giro: -8 },
  // #1 gato 3D
  numero("#1", w(10, "número"), INICIO_CIERRE),
  titulo("EL GATO GIGANTE 3D", w(10, "gato"), INICIO_CIERRE - 0.05, 54),
  { t: w(10, "Tokio."), hasta: F[11].inicio + 0.8, x: 78, y: 30, emoji: "🐱", tam: 160, giro: 10 },
  { t: w(11, "Shinjuku,"), hasta: w(11, "salir"), x: 24, y: 30, emoji: "🗼", tam: 150, giro: -8 },
  { t: w(11, "salir"), hasta: INICIO_CIERRE - 0.05, x: 76, y: 30, emoji: "😳", tam: 160, giro: 8 },
];

// ---------- efectos de sonido ----------
export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  // solo un whoosh suave al pasar de una cosa a otra (los cortes internos van sin sonido)
  [0, "subida", 0.35],
  ...[N5, N4, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.32]),
  // gancho
  [0.15, "pop", 0.5],
  [w(0, "uno"), "boing", 0.4],
  // números
  ...[w(1, "Número"), w(3, "Número"), w(6, "Número"), w(8, "Número")].map((t): Sonido => [t, "ding", 0.5]),
  [w(10, "número"), "ding", 0.55],
  ...[w(1, "cenicero"), w(3, "paraguas"), w(6, "pollito"), w(8, "pastel"), w(10, "gato")].map((t): Sonido => [t, "pop", 0.4]),
  // cenicero
  [w(1, "papel."), "papel", 0.4],
  [w(2, "arena"), "pop", 0.4],
  [w(2, "colillas,"), "puff", 0.35],
  [w(2, "basura."), "caida", 0.4],
  [w(2, "basura.") + 0.15, "exito", 0.3],
  // paraguas
  [w(3, "moja."), "lluvia", 0.25],
  [w(4, "agua"), "salpicadura", 0.35],
  [w(4, "seco,"), "brillo", 0.4],
  [w(5, "pie"), "toc", 0.45],
  // pollito
  [w(6, "pollito"), "pop", 0.4],
  [w(7, "huevo"), "golpe", 0.35],
  [w(7, "escupe"), "vertido", 0.35],
  [w(7, "yema"), "exito", 0.3],
  // pastel
  [w(8, "lata."), "pop", 0.4],
  [w(9, "refresco"), "clic", 0.5],
  [w(9, "bizcocho"), "magia", 0.3],
  [w(9, "cuchara."), "pop", 0.4],
  // gato
  [w(10, "Tokio."), "pop", 0.4],
  [w(11, "Shinjuku,"), "pop", 0.4],
  [w(11, "salir"), "boing", 0.4],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(12, "comentarios."), "pop", 0.4],
];

// cierre: cinco tarjetas con un trozo de cada cosa
export const TARJETAS = [
  { n: "#5", nombre: "CENICERO DE PAPEL", src: 22.6 },
  { n: "#4", nombre: "PARAGUAS ANTIAGUA", src: 33.5 },
  { n: "#3", nombre: "POLLITO SEPARADOR", src: 51.5 },
  { n: "#2", nombre: "PASTEL EN LATA", src: 57.6 },
  { n: "#1", nombre: "GATO GIGANTE 3D", src: 7.0 },
];
export const PREGUNTA = "¿CUÁL QUERRÍAS? 🤔";

// palabras clave en amarillo en el subtítulo
export const CLAVE = new Set(
  ["cinco", "japón", "uno", "creer", "cenicero", "papel", "arena", "azul", "colillas", "basura",
    "cuatro", "paraguas", "moja", "agua", "seco", "pie", "tres", "pollito", "huevos", "clara", "pico", "yema",
    "dos", "pastel", "lata", "refresco", "bizcocho", "crema", "cuchara", "gato", "gigante", "tokio", "3d", "shinjuku",
    "calle", "comentarios"],
);
