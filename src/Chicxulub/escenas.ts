// «Chicxulub» — mapa de Napoleón (dibujo, plano), sin avatar.
// Datos: hace ~66 millones de años; asteroide de ~10 km (Everest 8,8 km); cráter de ~180 km bajo la península de
// Yucatán y el golfo de México; energía ~10^23-10^24 J (miles de millones de Hiroshimas); olas iniciales de
// ~1,5 km en el golfo (Range et al. 2022); polvo y azufre: «invierno de impacto» de años; ~75 % de especies
// extinguidas; descubierto en 1978 por Glen Penfield y Antonio Camargo (Pemex) buscando petróleo; anillo de
// cenotes sobre el borde del cráter.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "asteroide"
  | "yucatan"
  | "crater"
  | "energia"
  | "olas"
  | "polvo"
  | "extincion"
  | "petroleo"
  | "cenotes"
  | "humanos"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "asteroide", gesto: "explicar", clave: ["10", "Everest."] },
  { ilustracion: "yucatan", gesto: "senalar", clave: ["Yucatán,", "México."] },
  { ilustracion: "crater", gesto: "explicar", clave: ["180", "enterrado"] },
  { ilustracion: "energia", gesto: "alarma", clave: ["miles", "atómicas."] },
  { ilustracion: "olas", gesto: "alarma", clave: ["olas", "kilómetro"] },
  { ilustracion: "polvo", gesto: "explicar", clave: ["polvo", "Sol", "años."] },
  { ilustracion: "extincion", gesto: "negar", clave: ["plantas", "tres", "cuatro"], enfasis: { palabra: "cuatro", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "petroleo", gesto: "explicar", clave: ["casualidad,", "1978,", "petróleo."] },
  { ilustracion: "cenotes", gesto: "senalar", clave: ["cenotes,", "mayas."] },
  { ilustracion: "humanos", gesto: "explicar", clave: ["humanos"] },
  { ilustracion: "final", gesto: "saludar", clave: ["dinosaurios?", "Comenta."] },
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
