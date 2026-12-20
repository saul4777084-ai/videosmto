// «5 costumbres japonesas que son geniales» — mismo estilo que InventosJapon7: clip sin los subtítulos originales, voz de Gerardo y sonidos de escena.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon9.mp4";
export const VOZ = "voz/inventos_japon9.mp3";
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

const CORTE_MOCHILA = N2 + (N1 - N2) * (7.9 / (7.9 + 0.9));

export const TRAMOS: Tramo[] = [
  tramo(0, 2.9, 0.0, 2.75, 0), // gancho: té servido sobre hielo
  tramo(2.9, N5, 56.0, 58.8, 0), // y un vistazo del bol
  tramo(N5, N4, 2.85, 12.0, 1), // gárgaras
  tramo(N4, N3, 12.1, 22.2, 2), // cartones de leche
  tramo(N3, N2, 22.35, 34.2, 3), // baño compartido
  // mochila de emergencia: se salta 50.6–53.7, donde el clip trae un rótulo en inglés
  tramo(N2, CORTE_MOCHILA, 42.7, 50.6, 4),
  tramo(CORTE_MOCHILA, N1, 53.7, 54.6, 4),
  tramo(N1, INICIO_CIERRE, 55.0, 61.9, 5), // el bol a la boca
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [53.7];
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
  { t: 0.15, hasta: N5 - 0.05, x: 50, y: 13, texto: "COSTUMBRES DE JAPÓN 🇯🇵", color: "#e8202a", tam: 62, giro: -3 },
  emoji("🤯", w(0, "geniales,"), w(0, "camisa.")),
  emoji("👕", w(0, "camisa."), N5),
  // #5 gárgaras
  numero("#5", w(1, "Número"), N4),
  titulo("GÁRGARAS AL LLEGAR", w(1, "hacer"), F[2].inicio + 0.6, 56),
  emoji("🏠", w(1, "casa."), F[2].inicio + 0.6),
  emoji("👟", w(2, "Zapatos"), w(2, "manos"), true),
  emoji("🧼", w(2, "manos"), w(2, "gárgaras")),
  emoji("💦", w(2, "gárgaras"), w(2, "colegios")),
  emoji("🤧", w(2, "resfriados."), N4, true),
  // #4 cartones de leche
  numero("#4", w(3, "Número"), N3),
  titulo("CARTONES DE LECHE", w(3, "cartones"), F[4].inicio + 0.6, 56),
  emoji("🥛", w(3, "leche"), F[4].inicio + 0.6),
  emoji("✂️", w(4, "cortan,"), w(4, "súper."), true),
  emoji("🛒", w(4, "súper."), w(4, "papel")),
  emoji("🧻", w(4, "papel"), N3),
  // #3 baño compartido
  numero("#3", w(5, "Número"), N2),
  titulo("EL BAÑO SE COMPARTE", w(5, "baño"), F[6].inicio + 0.6, 56),
  emoji("🛁", w(5, "comparte."), F[6].inicio + 0.6),
  emoji("🪑", w(6, "taburete"), w(6, "remojo"), true),
  emoji("♨️", w(6, "remojo"), N2),
  // #2 mochila de emergencia
  numero("#2", w(7, "Número"), N1),
  titulo("MOCHILA DE EMERGENCIA", w(7, "mochila"), F[8].inicio + 0.6, 52),
  emoji("🎒", w(7, "emergencia."), F[8].inicio + 0.6),
  emoji("🔦", w(8, "linterna"), w(8, "radio")),
  emoji("📻", w(8, "radio"), w(8, "tiembla"), true),
  emoji("⚠️", w(8, "tiembla"), N1),
  // #1 levantar el bol
  numero("#1", w(9, "número"), INICIO_CIERRE),
  titulo("EL BOL A LA BOCA", w(9, "levantar"), F[10].inicio + 0.6, 58),
  emoji("🍚", w(9, "boca."), F[10].inicio + 0.6),
  emoji("🥢", w(10, "arroz"), w(10, "gotea"), true),
  emoji("👕", w(10, "gotea"), w(10, "mesa.")),
  emoji("✅", w(10, "mesa."), INICIO_CIERRE),
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...[2.9, N5, N4, N3, N2, N1, INICIO_CIERRE].map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  [0.15, "pop", 0.45],
  ...[w(1, "Número"), w(3, "Número"), w(5, "Número"), w(7, "Número")].map((t): Sonido => [t, "ding", 0.45]),
  [w(9, "número"), "ding", 0.5],
  ...[w(1, "hacer"), w(3, "cartones"), w(5, "baño"), w(7, "mochila"), w(9, "levantar")].map((t): Sonido => [t, "pop", 0.35]),
  // gancho: té que se sirve
  [0.1, "vertido", 0.3],
  // #5 gárgaras (sonidos de la escena)
  [enVideo(5.6), "grifo", 0.3],
  [enVideo(9.4), "gargaras", 0.5],
  [w(2, "resfriados."), "negacion", 0.25],
  // #4 cartones
  [enVideo(12.2), "grifo", 0.35],
  [enVideo(14.2), "tijeras", 0.45],
  [enVideo(15.3), "papel", 0.35],
  [enVideo(17.5), "tijeras", 0.4],
  [enVideo(19.8), "tijeras", 0.35],
  // #3 baño
  [enVideo(28.6), "toc", 0.3],
  [w(6, "remojo"), "chapuzon", 0.35],
  // #2 mochila
  [enVideo(43.0), "envoltorio", 0.35],
  [enVideo(46.4), "envoltorio", 0.3],
  [enVideo(48.6), "papel", 0.3],
  [enVideo(53.9), "toc", 0.35],
  [w(8, "tiembla"), "golpe", 0.3],
  // #1 bol
  [enVideo(57.8), "madera", 0.25],
  [w(10, "mesa."), "exito", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(11, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#5", nombre: "GÁRGARAS AL LLEGAR", src: 9.6 },
  { n: "#4", nombre: "CARTONES DE LECHE", src: 18.0 },
  { n: "#3", nombre: "EL BAÑO SE COMPARTE", src: 31.5 },
  { n: "#2", nombre: "MOCHILA DE EMERGENCIA", src: 48.2 },
  { n: "#1", nombre: "EL BOL A LA BOCA", src: 58.0 },
];
export const PREGUNTA = "¿CUÁL COPIARÍAS? 🤔";

export const CLAVE = new Set(
  ["cinco", "costumbres", "japonesas", "geniales", "última", "camisa", "gárgaras", "llegar", "casa", "zapatos", "manos", "agua", "colegios", "resfriados", "cuatro", "cartones", "leche", "reciclan", "lavan", "cortan", "aplanan", "súper", "papel", "higiénico", "tres", "baño", "comparte", "taburete", "remojo", "limpia", "caliente", "dos", "mochila", "emergencia", "puerta", "comida", "linterna", "radio", "días", "tiembla", "tierra", "pensar", "uno", "levantar", "bol", "boca", "arroz", "sopa", "gotea", "mesa", "comentarios"],
);
