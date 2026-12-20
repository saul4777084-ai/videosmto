// «¿Por qué no hay pingüinos en el Polo Norte?» — mapa estilo dibujo (Napoleón), sin avatar, voz de Gerardo (ElevenLabs).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "especies"
  | "fosiles"
  | "corrientes"
  | "humboldt"
  | "barrera"
  | "alca"
  | "islandia"
  | "artico"
  | "noruega"
  | "polos"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: ["Polo", "Norte", "pingüino?"] },
  { ilustracion: "especies", gesto: "presentar", clave: ["18", "especies", "sur"] },
  { ilustracion: "fosiles", gesto: "explicar", clave: ["fósiles", "60", "millones", "Zelanda."] },
  { ilustracion: "corrientes", gesto: "explicar", clave: ["corrientes", "fría,", "peces."] },
  { ilustracion: "humboldt", gesto: "senalar", clave: ["Humboldt", "Galápagos,", "ecuador."] },
  { ilustracion: "barrera", gesto: "negar", clave: ["cálida", "poca", "comida.", "barrera"] },
  { ilustracion: "alca", gesto: "presentar", clave: ["alca", "gigante,", "pingüino."] },
  { ilustracion: "islandia", gesto: "negar", clave: ["exterminaron:", "Islandia", "1844."] },
  { ilustracion: "artico", gesto: "alarma", clave: ["osos", "polares,", "zorros", "lobos.", "vuela"] },
  { ilustracion: "noruega", gesto: "contar", clave: ["1936,", "9", "rey", "Noruega...", "desaparecieron."] },
  { ilustracion: "polos", gesto: "explicar", clave: ["nunca", "polos", "opuestos."] },
  { ilustracion: "final", gesto: "saludar", clave: ["animal", "Comenta."] },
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
