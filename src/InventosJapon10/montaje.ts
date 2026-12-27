// «6 cositas geniales que encuentras en Japón» — clip subido a 1080p, voz de Gerardo y sonidos de escena.
import type { Efecto } from "../comun/tipos";
import alineado from "./tiempos.json";

export const FPS = 30;
export const CLIP = "clips/inventos_japon10.mp4"; // 1080x1920 (escalado lanczos + nitidez); en negro los tramos no usados
export const VOZ = "voz/inventos_japon10.mp3";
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

export const TRAMOS: Tramo[] = [
  tramo(0, 2.9, 0.0, 4.1, 0), // gancho: helado
  tramo(2.9, N6, 49.0, 52.8, 0), // y un vistazo de la almohada
  tramo(N6, N5, 64.0, 73.7, 1), // bolígrafo tijera
  tramo(N5, N4, 85.3, 96.1, 2), // cortaúñas con lupa
  tramo(N4, N3, 97.1, 107.2, 3), // pilas USB-C
  tramo(N3, N2, 29.35, 41.9, 4), // jabón iceberg
  tramo(N2, N1, 18.0, 29.3, 5), // bloc de notas 3D
  tramo(N1, INICIO_CIERRE, 42.0, 52.8, 6), // almohada a medida
];

export const velocidad = (t: Tramo) => (t.srcFin - t.src) / (t.a - t.de);

function enVideo(src: number): number {
  const t = TRAMOS.find((x) => x.seccion > 0 && src >= x.src && src <= x.srcFin);
  if (!t) throw new Error(`segundo ${src} fuera de los tramos`);
  return t.de + (src - t.src) / velocidad(t);
}

const CORTES_SRC = [
  65.83, // tijera
  90.77, 92.97, 94.07, // cortaúñas
  99.47, 101.8, 104, 105.3, // pilas
  30.07, 32, 33.5, 34.73, // jabón
  20.97, 22.87, 24.87, 27, // bloc
  43.87, 46.13, 47.9, 50.23, 51, // almohada
];
export const CORTES = CORTES_SRC.map(enVideo);
export const CAMBIOS = [2.9, N6, N5, N4, N3, N2, N1, INICIO_CIERRE];

export type Sticker = {
  t: number; hasta: number; x: number; y: number;
  emoji?: string; texto?: string; tam?: number; giro?: number; color?: string; flecha?: boolean;
};

const numero = (n: string, desde: number, hasta: number): Sticker => ({ t: desde, hasta: hasta - 0.05, x: 18, y: 12, texto: n, color: "#ffd400", tam: 110, giro: -8 });
const titulo = (texto: string, desde: number, hasta: number, tam = 58): Sticker => ({ t: desde, hasta, x: 60, y: 13, texto, color: "#ffffff", tam, giro: 3 });
const emoji = (e: string, desde: number, hasta: number, izq = false): Sticker => ({ t: desde, hasta: hasta - 0.05, x: izq ? 24 : 76, y: 30, emoji: e, tam: 150, giro: izq ? -8 : 8 });

export const STICKERS: Sticker[] = [
  { t: 0.15, hasta: N6 - 0.05, x: 50, y: 13, texto: "COSAS DE JAPÓN 🇯🇵", color: "#e8202a", tam: 66, giro: -3 },
  emoji("🤩", w(0, "geniales"), w(0, "dormir")),
  emoji("😴", w(0, "dormir"), N6),
  // #6 bolígrafo tijera
  numero("#6", w(1, "Número"), N5),
  titulo("EL BOLI QUE ES TIJERA", w(1, "bolígrafo"), F[2].inicio + 0.6, 54),
  emoji("🖊️", w(1, "bolígrafo"), F[2].inicio + 0.6),
  emoji("✂️", w(2, "tijera"), w(2, "estuche."), true),
  emoji("👝", w(2, "estuche."), N5),
  // #5 cortaúñas con lupa
  numero("#5", w(3, "Número"), N4),
  titulo("CORTAÚÑAS CON LUPA", w(3, "cortaúñas"), F[4].inicio + 0.6, 56),
  emoji("🔍", w(3, "lupa."), F[4].inicio + 0.6),
  emoji("💅", w(4, "uña"), w(4, "abuelos."), true),
  emoji("👵", w(4, "abuelos."), N4),
  // #4 pilas USB-C
  numero("#4", w(5, "Número"), N3),
  titulo("PILAS CON CABLE", w(5, "pilas"), F[6].inicio + 0.6, 60),
  emoji("🔋", w(5, "pilas"), F[6].inicio + 0.6),
  emoji("🔌", w(6, "puerto"), w(6, "móvil"), true),
  emoji("📱", w(6, "móvil"), w(6, "olvidas")),
  emoji("🚫", w(6, "olvidas"), N3, true),
  // #3 jabón iceberg
  numero("#3", w(7, "Número"), N2),
  titulo("JABÓN ICEBERG", w(7, "jabón"), F[8].inicio + 0.6, 60),
  emoji("🧊", w(7, "iceberg."), F[8].inicio + 0.6),
  emoji("🦭", w(8, "foquita"), w(8, "derrite"), true),
  emoji("🫧", w(8, "derrite"), w(8, "libre.")),
  emoji("🎉", w(8, "libre."), N2),
  // #2 bloc de notas 3D
  numero("#2", w(9, "Número"), N1),
  titulo("BLOC DE NOTAS 3D", w(9, "bloc"), F[10].inicio + 0.6, 58),
  emoji("📒", w(9, "3D."), F[10].inicio + 0.6),
  emoji("📄", w(10, "arrancando"), w(10, "figura"), true),
  emoji("🏯", w(10, "figura"), N1),
  // #1 almohada a medida
  numero("#1", w(11, "número"), INICIO_CIERRE),
  titulo("ALMOHADA A MEDIDA", w(11, "almohada"), F[12].inicio + 0.6, 56),
  emoji("🛌", w(11, "medida."), F[12].inicio + 0.6),
  emoji("📏", w(12, "miden"), w(12, "rellenan"), true),
  emoji("😴", w(12, "rellenan"), INICIO_CIERRE),
];

export type Sonido = [segundo: number, efecto: Efecto, volumen: number];

export const SONIDOS: Sonido[] = [
  [0, "subida", 0.35],
  ...CAMBIOS.map((t): Sonido => [t - 0.12, "whoosh", 0.3]),
  [0.15, "pop", 0.45],
  [w(0, "dormir"), "ronquido", 0.35],
  ...[w(1, "Número"), w(3, "Número"), w(5, "Número"), w(7, "Número"), w(9, "Número")].map((t): Sonido => [t, "ding", 0.45]),
  [w(11, "número"), "ding", 0.5],
  ...[w(1, "bolígrafo"), w(3, "cortaúñas"), w(5, "pilas"), w(7, "jabón"), w(9, "bloc"), w(11, "almohada")].map((t): Sonido => [t, "pop", 0.35]),
  // #6 tijera (sonidos de la escena)
  [enVideo(67.0), "clic", 0.4],
  [enVideo(68.6), "tijeras", 0.45],
  [enVideo(70.5), "tijeras", 0.35],
  [enVideo(72.0), "envoltorio", 0.3],
  // #5 cortaúñas
  [enVideo(86.5), "clic", 0.4],
  [enVideo(88.8), "tic", 0.45],
  [enVideo(91.0), "envoltorio", 0.3],
  [enVideo(94.5), "tic", 0.4],
  // #4 pilas
  [enVideo(98.3), "clic", 0.35],
  [enVideo(99.8), "clic", 0.4],
  [w(6, "móvil"), "ding", 0.3],
  [enVideo(102.2), "tecla", 0.4],
  [enVideo(103.0), "tecla", 0.35],
  // #3 jabón
  [enVideo(30.1), "grifo", 0.35],
  [enVideo(31.2), "burbujas", 0.35],
  [w(8, "hielo"), "hielo_crujido", 0.35],
  [w(8, "libre."), "magia", 0.35],
  // #2 bloc
  [enVideo(18.6), "papel", 0.45],
  [enVideo(20.2), "papel", 0.4],
  [enVideo(21.5), "papel", 0.35],
  [w(10, "figura"), "brillo", 0.35],
  // #1 almohada
  [enVideo(47.3), "puff", 0.35],
  [enVideo(49.2), "relleno", 0.4],
  [w(12, "tienda."), "exito", 0.3],
  // cierre
  [INICIO_CIERRE + 0.1, "notificacion", 0.4],
  [w(13, "comentarios."), "pop", 0.4],
];

export const TARJETAS = [
  { n: "#6", nombre: "BOLI TIJERA", src: 69.0 },
  { n: "#5", nombre: "CORTAÚÑAS CON LUPA", src: 88.0 },
  { n: "#4", nombre: "PILAS USB-C", src: 100.5 },
  { n: "#3", nombre: "JABÓN ICEBERG", src: 37.5 },
  { n: "#2", nombre: "BLOC DE NOTAS 3D", src: 26.0 },
  { n: "#1", nombre: "ALMOHADA A MEDIDA", src: 46.5 },
];
export const PREGUNTA = "¿CUÁL TE LLEVARÍAS? 🤔";

export const CLAVE = new Set(
  ["seis", "cositas", "geniales", "japón", "dormir", "bebé", "bolígrafo", "tijera", "boli", "tapa", "estuche", "cinco",
    "cortaúñas", "lupa", "uña", "abuelos", "cuatro", "pilas", "cable", "usb-c", "móvil", "tres", "jabón", "iceberg",
    "transparente", "foquita", "hielo", "foca", "libre", "dos", "bloc", "notas", "3d", "hojas", "figura", "escondida",
    "uno", "almohada", "medida", "cuello", "duermes", "tienda", "comentarios"],
);
