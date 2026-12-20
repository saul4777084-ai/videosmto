// «5 cosas de Japón que nadie te había contado» — mismo estilo que InventosJapon7: clip sin los subtítulos originales, voz de Gerardo y sonidos de escena.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon8.mp4";
export const VOZ = "voz/inventos_japon8.mp3";
export const MUSICA = "sfx/musica_pop.wav";

const F = alineado.frases;

export function w(frase: number, palabra: string): number {
  const k = F[frase].texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${F[frase].texto}`);
  return F[frase].palabras[k];
}

export const INICIO_CIERRE = F[11].inicio;
export const FINAL = alineado.duracion + 0.5;

type Tramo = { de: number; a: number; src: number; srcFin: number; seccion: number };
const tramo = (de: number, a: number, src: number, srcFin: number, seccion: number): Tramo => ({ de, a, src, srcFin, seccion });

const N5 = F[1].inicio, N4 = F[3].inicio, N3 = F[5].inicio, N2 = F[7].inicio, N1 = F[9].inicio;

export const TRAMOS: Tramo[] = [
  tramo(0, 2.9, 0.0, 2.7, 0), // gancho: postre japonés
  tramo(2.9, N5, 41.2, 43.6, 0), // y un vistazo del satélite
  tramo(N5, N4, 2.8, 11.8, 1), // botones en el aire
  tramo(N4, N3, 11.85, 21.9, 2), // lavadora de personas
  tramo(N3, N2, 22.0, 30.85, 3), // café de robots
  tramo(N2, N1, 30.95, 40.95, 4), // estación impresa
  tramo(N1, INICIO_CIERRE, 41.05, 49.8, 5), // satélite de madera
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [3.6, 4.52, 5.48, 7.52, 10.32, 23.32, 24.64, 26.32, 27.72, 29.2, 30.0];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [2.9, N5, N4, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });
const emoji = (e: string, desde: number, hasta: number, izq = false): Sticker => ({ t: desde, hasta: hasta - 0.05, x: izq ? 24 : 76, y: 30, emoji: e, tam: 150, giro: izq ? -8 : 8 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N5 - 0.05, x: 50, y: 13, texto: "COSAS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 66, giro: -3 },
  emoji("🤫", w(0, "nadie"), w(0, "espacio.")),
  emoji("🚀", w(0, "espacio."), N5),
  // #5 botones en el aire
  numero("#5", w(1, "Número"), N4),
  titulo("BOTONES EN EL AIRE", w(1, "botones"), F[2].inicio + 0.6, 56),
  emoji("☝️", w(1, "flotan"), F[2].inicio + 0.6),
  emoji("✨", w(2, "suspendida"), w(2, "pago"), true),
  emoji("💳", w(2, "pago"), N4),
  // #4 lavadora de personas
  numero("#4", w(3, "Número"), N3),
  titulo("LAVADORA DE PERSONAS", w(3, "lavadora"), F[4].inicio + 0.6, 54),
  emoji("🛁", w(3, "personas."), F[4].inicio + 0.6),
  emoji("🫧", w(4, "burbujas"), w(4, "música.")),
  emoji("🎵", w(4, "música."), w(4, "quince"), true),
  emoji("⏱️", w(4, "quince"), N3),
  // #3 café de robots
  numero("#3", w(5, "Número"), N2),
  titulo("CAFÉ DE ROBOTS", w(5, "café"), F[6].inicio + 0.6, 60),
  emoji("🤖", w(5, "robots."), F[6].inicio + 0.6),
  emoji("🛏️", w(6, "cama"), w(6, "pedido"), true),
  emoji("☕", w(6, "pedido"), w(6, "charlan")),
  emoji("💬", w(6, "charlan"), N2),
  // #2 estación impresa en 3D
  numero("#2", w(7, "Número"), N1),
  titulo("ESTACIÓN IMPRESA EN 3D", w(7, "estación"), F[8].inicio + 0.6, 50),
  emoji("🚉", w(7, "3D."), F[8].inicio + 0.6),
  emoji("🌙", w(8, "último"), w(8, "seis"), true),
  emoji("⏰", w(8, "seis"), w(8, "mañana,")),
  emoji("🚆", w(8, "primer"), N1),
  // #1 satélite de madera
  numero("#1", w(9, "número"), INICIO_CIERRE),
  titulo("SATÉLITE DE MADERA", w(9, "satélite"), F[10].inicio + 0.6, 56),
  emoji("🛰️", w(9, "madera."), F[10].inicio + 0.6),
  emoji("🌳", w(10, "magnolia"), w(10, "espacio,"), true),
  emoji("🌍", w(10, "espacio,"), w(10, "quema")),
  emoji("🔥", w(10, "quema"), INICIO_CIERRE),
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[2.9, N5, N4, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  [0.15, "pop", 0.45],
  ...[w(1, "Número"), w(3, "Número"), w(5, "Número"), w(7, "Número")].map((t): Sonido => [t, "ding", 0.45]),
  [w(9, "número"), "ding", 0.5],
  ...[w(1, "botones"), w(3, "lavadora"), w(5, "café"), w(7, "estación"), w(9, "satélite")].map((t): Sonido => [t, "pop", 0.35]),
  // gancho: chocolate que cae
  [0.2, "vertido", 0.3],
  // #5 botones (sonidos de la escena)
  [enVideo(6.1), "tecla", 0.45],
  [enVideo(8.4), "tecla", 0.4],
  [enVideo(10.2), "clic", 0.4],
  [w(2, "pago"), "caja_registradora", 0.35],
  // #4 lavadora
  [enVideo(14.6), "robot", 0.4],
  [enVideo(16.2), "burbujas", 0.4],
  [enVideo(18.0), "ducha", 0.25],
  [w(4, "seco."), "brillo", 0.3],
  // #3 robots
  [enVideo(22.2), "robot", 0.35],
  [enVideo(27.8), "robot", 0.3],
  [enVideo(29.3), "cubitos", 0.4],
  // #2 estación
  [enVideo(32.0), "metal", 0.35],
  [enVideo(35.2), "metal", 0.4],
  [w(8, "primer"), "tren", 0.4],
  // #1 satélite
  [w(10, "espacio,"), "magia", 0.3],
  [w(10, "quema"), "fuego", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(11, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#5", nombre: "BOTONES EN EL AIRE", src: 9.0 },
  { n: "#4", nombre: "LAVADORA DE PERSONAS", src: 19.0 },
  { n: "#3", nombre: "CAFÉ DE ROBOTS", src: 28.6 },
  { n: "#2", nombre: "ESTACIÓN IMPRESA EN 3D", src: 36.5 },
  { n: "#1", nombre: "SATÉLITE DE MADERA", src: 44.0 },
];
export const PREGUNTA = "¿CUÁL TE SORPRENDIÓ? 🤔";

export const CLAVE = new Set(
  ["cinco", "cosas", "japón", "nadie", "contado", "última", "espacio", "botones", "flotan", "aire", "pantalla", "suspendida", "tocas", "pago", "cuatro", "lavadora", "personas", "cápsula", "tapa", "burbujas", "música", "quince", "limpio", "seco", "tres", "café", "robots", "tokio", "cama", "casa", "pedido", "charlan", "dos", "estación", "tren", "impresa", "3d", "piezas", "último", "seis", "horas", "lista", "primer", "uno", "satélite", "madera", "científicos", "kioto", "magnolia", "quema", "basura", "comentarios"],
);
