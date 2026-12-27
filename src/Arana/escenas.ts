// «Así fabrica su seda una araña, vista por dentro» — 3D estilo animación médica (Mundo3D), voz de Gerardo (ElevenLabs).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "glandulas"
  | "liquido"
  | "embudo"
  | "fila"
  | "hileras"
  | "boquillas"
  | "tirar"
  | "fino"
  | "acero"
  | "tipos"
  | "recicla"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["seda", "araña...", "dentro."] },
  { ilustracion: "glandulas", gesto: "senalar", clave: ["abdomen", "siete", "glándulas"] },
  { ilustracion: "liquido", gesto: "explicar", clave: ["hilo:", "líquido", "espeso", "proteínas."] },
  { ilustracion: "embudo", gesto: "explicar", clave: ["conducto", "estrechando,", "embudo."] },
  { ilustracion: "fila", gesto: "explicar", clave: ["agua,", "ordenan", "fila."] },
  { ilustracion: "hileras", gesto: "senalar", clave: ["hileras,", "grifos", "punta"] },
  { ilustracion: "boquillas", gesto: "contar", clave: ["decenas", "boquillas", "diminutas."] },
  { ilustracion: "tirar", gesto: "alarma", clave: ["curioso:", "endurece", "tira", "patas."] },
  { ilustracion: "fino", gesto: "explicar", clave: ["decenas", "fino", "pelo", "humano."] },
  { ilustracion: "acero", gesto: "alarma", clave: ["peso,", "resistente", "acero."] },
  { ilustracion: "tipos", gesto: "contar", clave: ["distinta:", "colgarse,", "presas", "huevos."] },
  { ilustracion: "recicla", gesto: "explicar", clave: ["estropea,", "come", "reciclar"] },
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
