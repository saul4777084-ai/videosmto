// «Kosmos 954» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: satélite espía soviético RORSAT (radar de vigilancia naval) con reactor BES-5 de unos 50 kg de uranio-235,
// lanzado el 18-9-1977 desde Baikonur; perdió el control y reentró el 24-1-1978 sobre los Territorios del Noroeste
// de Canadá; restos en unos 124.000 km² desde el Gran Lago del Esclavo hasta el lago Baker (Cuba: ~110.000 km²).
// Operación Morning Light (Canadá + EE. UU.); algunos trozos, letales en horas; la mayor parte del combustible no se
// recuperó. Canadá reclamó 6 millones de dólares canadienses y la URSS pagó 3 millones (1981).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "lanzamiento"
  | "espia"
  | "reactor"
  | "control"
  | "reentrada"
  | "franja"
  | "area"
  | "busqueda"
  | "trozos"
  | "uranio"
  | "factura"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "lanzamiento", gesto: "senalar", clave: ["Kosmos", "954", "1977", "Baikonur,"] },
  { ilustracion: "espia", gesto: "explicar", clave: ["espía:", "radar", "barcos", "Unidos."] },
  { ilustracion: "reactor", gesto: "alarma", clave: ["reactor", "50", "kilos", "uranio."] },
  { ilustracion: "control", gesto: "alarma", clave: ["falló,", "control", "radares."] },
  { ilustracion: "reentrada", gesto: "senalar", clave: ["24", "enero", "1978", "Canadá."] },
  { ilustracion: "franja", gesto: "senalar", clave: ["radiactivos", "Gran", "Esclavo", "Baker."] },
  { ilustracion: "area", gesto: "explicar", clave: ["124.000", "Cuba."] },
  { ilustracion: "busqueda", gesto: "explicar", clave: ["buscaron", "invierno", "Operación", "Mañana."] },
  { ilustracion: "trozos", gesto: "alarma", clave: ["radiactivos", "matar", "horas."] },
  { ilustracion: "uranio", gesto: "negar", clave: ["uranio", "nunca", "apareció."] },
  { ilustracion: "factura", gesto: "contar", clave: ["cobró", "6", "millones", "mitad."] },
  { ilustracion: "final", gesto: "saludar", clave: ["nuclear", "Canadá?", "Comenta."] },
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
