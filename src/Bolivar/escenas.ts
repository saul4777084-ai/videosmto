// «Simón Bolívar, el Libertador» — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar. Voz de Gerardo.
// Datos: nace en Caracas (1783); Campaña Admirable (1813), caída de la 2.ª República y exilio en Jamaica (1815); paso de los Andes
// por el páramo de Pisba y Boyacá (7-8-1819); Gran Colombia (Angostura, dic. 1819); Carabobo (24-6-1821); Pichincha (Sucre, 24-5-1822);
// entrevista de Guayaquil (26-7-1822); Junín (6-8-1824) y Ayacucho (9-12-1824); Bolivia (1825); muere en Santa Marta (17-12-1830, 47 años).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "caracas"
  | "jamaica"
  | "andes"
  | "boyaca"
  | "grancolombia"
  | "carabobo"
  | "pichincha"
  | "guayaquil"
  | "ayacucho"
  | "bolivia"
  | "muerte"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "caracas", gesto: "senalar", clave: ["Bolívar", "Caracas", "1783,"] },
  { ilustracion: "jamaica", gesto: "negar", clave: ["1813", "Caracas,", "Jamaica."] },
  { ilustracion: "andes", gesto: "alarma", clave: ["1819", "imposible:", "Andes"], enfasis: { palabra: "Andes", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "boyaca", gesto: "senalar", clave: ["Boyacá", "Bogotá."] },
  { ilustracion: "grancolombia", gesto: "presentar", clave: ["gigante:", "Gran", "Colombia."] },
  { ilustracion: "carabobo", gesto: "senalar", clave: ["1821", "Carabobo", "Venezuela"] },
  { ilustracion: "pichincha", gesto: "senalar", clave: ["Sucre", "Pichincha", "Quito"] },
  { ilustracion: "guayaquil", gesto: "explicar", clave: ["Guayaquil", "San", "Martín,"] },
  { ilustracion: "ayacucho", gesto: "alarma", clave: ["1824,", "Junín", "Ayacucho"] },
  { ilustracion: "bolivia", gesto: "presentar", clave: ["nombre:", "Bolivia."] },
  { ilustracion: "muerte", gesto: "negar", clave: ["1830,", "47", "rompía."] },
  { ilustracion: "final", gesto: "saludar", clave: ["libertador", "Comenta."] },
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
