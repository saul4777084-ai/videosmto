// «Los 5 países más grandes del mundo» — mapa realista (satélite) con más brillo (1.2) y el mar algo más claro
// (mar=0.35), como el último vídeo (Ricos); sin avatar, voz de Gerardo.
// Superficies (CIA World Factbook): Rusia 17,1 M km², Canadá 9,98 M, EE. UU. 9,83 M, China 9,6 M, Brasil 8,5 M.
// Brasil ~47 % de Sudamérica y ~60 % de la Amazonia; China usa una sola hora (UTC+8) aunque abarca ~5 husos;
// EE. UU. compró Alaska (1,72 M km²) en 1867 por 7,2 millones de dólares; Canadá: la costa más larga y ~60 % de los
// lagos del mundo; Rusia: más que la superficie de Plutón (~16,7 M km²) y 11 husos (Kaliningrado UTC+2,
// Kamchatka UTC+12).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "brasil"
  | "amazonia"
  | "china"
  | "hora"
  | "eeuu"
  | "alaska"
  | "canada"
  | "lagos"
  | "rusia"
  | "pluton"
  | "kamchatka"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "brasil", gesto: "senalar", clave: ["5:", "Brasil,", "8,5", "millones"] },
  { ilustracion: "amazonia", gesto: "explicar", clave: ["mitad", "Sudamérica", "amazónica."] },
  { ilustracion: "china", gesto: "senalar", clave: ["4:", "China,", "9,6"] },
  { ilustracion: "hora", gesto: "explicar", clave: ["5", "husos", "misma", "Pekín."] },
  { ilustracion: "eeuu", gesto: "senalar", clave: ["3:", "Estados", "9,8"] },
  { ilustracion: "alaska", gesto: "explicar", clave: ["Alaska", "pequeño", "1867", "7,2"] },
  { ilustracion: "canada", gesto: "senalar", clave: ["2:", "Canadá,", "10"] },
  { ilustracion: "lagos", gesto: "explicar", clave: ["costa", "lagos", "resto"] },
  { ilustracion: "rusia", gesto: "presentar", clave: ["1:", "Rusia,", "17,1"], enfasis: { palabra: "Rusia,", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "pluton", gesto: "alarma", clave: ["Plutón,", "11", "husos"] },
  { ilustracion: "kamchatka", gesto: "explicar", clave: ["Kaliningrado", "dormir,", "Kamchatka", "mañana"] },
  { ilustracion: "final", gesto: "saludar", clave: ["veces", "Rusia?", "Comenta."] },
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
