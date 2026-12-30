// «Starbase, la ciudad de Elon Musk para ir a Marte» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: votación de incorporación del 3-5-2025: 212 a favor y 6 en contra (Bloomberg, Texas Tribune). La zona de lanzamiento
// está a ~3,5 km (2,2 millas) al norte de la frontera (FAA). Starship: ~123 m de altura, 33 motores Raptor en Super Heavy;
// empuje más del doble que el Saturno V (~7,6 millones de libras). Estatua de la Libertad con pedestal: 93 m. Vuelo 1
// (20-4-2023): explotó a los ~4 min. Vuelo 5 (13-10-2024): la torre atrapó el propulsor con sus «palillos». Restos en
// playas de Tamaulipas (Playa Bagdad) tras explosiones de 2025 (Mexico News Daily, Al Jazeera). Junto al refugio nacional
// de vida silvestre del Bajo Río Grande. La NASA eligió Starship como módulo lunar (HLS) del programa Artemis.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "ciudad"
  | "bocachica"
  | "starship"
  | "altura"
  | "empuje"
  | "explosion"
  | "captura"
  | "restos"
  | "refugio"
  | "nasa"
  | "marte"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["Texas,", "México,", "Musk", "ciudad", "Marte."] },
  { ilustracion: "ciudad", gesto: "contar", clave: ["Starbase,", "2025", "votaron", "212", "6"] },
  { ilustracion: "bocachica", gesto: "senalar", clave: ["Boca", "Chica,", "3", "frontera", "México."] },
  { ilustracion: "starship", gesto: "presentar", clave: ["SpaceX", "Starship,", "grande", "historia."] },
  { ilustracion: "altura", gesto: "explicar", clave: ["120", "Estatua", "Libertad", "33", "motores."] },
  { ilustracion: "empuje", gesto: "contar", clave: ["doble", "Saturno", "V,", "Luna."] },
  { ilustracion: "explosion", gesto: "alarma", clave: ["abril", "2023,", "explosión", "4"] },
  { ilustracion: "captura", gesto: "presentar", clave: ["octubre", "2024", "torre", "atrapó", "brazos"] },
  { ilustracion: "restos", gesto: "negar", clave: ["contentos:", "restos", "playas", "Tamaulipas,"] },
  { ilustracion: "refugio", gesto: "negar", clave: ["refugio", "silvestre,", "ecologistas", "daños."] },
  { ilustracion: "nasa", gesto: "explicar", clave: ["NASA", "Starship:", "astronautas", "Luna."] },
  { ilustracion: "marte", gesto: "senalar", clave: ["sueño", "playa", "Texas,", "Marte."] },
  { ilustracion: "final", gesto: "saludar", clave: ["Marte?", "Comenta."] },
];
function enfasisDe(texto: string, tiempos: number[], c?: Clave): Enfasis | undefined {
  if (!c) return undefined;
  const { palabra, ...resto } = c;
  const k = texto.split(" ").indexOf(palabra);
  if (k < 0) throw new Error(`"${palabra}" no está en: ${texto}`);
  return { en: tiempos[k], ...resto };
}

export const ESCENAS: Escena<Ilustracion>[] = alineado.frases.map((fr, i) => ({
  texto: fr.texto,
  segundos: fr.segundos,
  tiempos: fr.tiempos,
  ilustracion: ESCENA[i].ilustracion,
  gesto: ESCENA[i].gesto,
  clave: ESCENA[i].clave,
  sinSubtitulos: ESCENA[i].sinSubtitulos,
  enfasis: enfasisDe(fr.texto, fr.tiempos, ESCENA[i].enfasis),
}));

export const DURACION_TOTAL = Math.ceil(alineado.duracion * 30);
export const CON_VOZ = !("provisional" in alineado);

const normal = (p: string) =>
  p
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

export type Escenario = {
  dur: number; // frames de la escena
  en: (palabra: string, n?: number) => number; // frame local en que se dice esa palabra
};

export const ESCENARIOS = Object.fromEntries(
  ESCENAS.map((e) => {
    const palabras = e.texto.split(" ").map(normal);
    const en = (palabra: string, n = 1) => {
      const buscada = normal(palabra);
      let vistos = 0;
      for (let k = 0; k < palabras.length; k++) {
        // con voz, lo que entra con la última palabra de la frase se adelanta: que se vea antes del corte
        if (palabras[k] === buscada && ++vistos === n) return Math.min(Math.round((e.tiempos?.[k] ?? 0) * 30), framesDe(e.segundos) - 14);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
