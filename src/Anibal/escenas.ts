// "Aníbal" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar (vídeo de mapas).
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk, la de Napoleón), alineada con alinear_voz.py sobre guion.json.
// Datos: Aníbal Barca nace en Cartago en el 247 a. C.; su padre Amílcar le hizo jurar odio a Roma de niño (Polibio, Livio);
// en el 218 sale de Cartago Nova con 37 elefantes (Polibio); cruza Pirineos, Ródano (38.000 infantes y 8.000 jinetes) y los
// Alpes en otoño; llega a Italia con unos 26.000 (20.000 + 6.000); vence en Trebia (218) y Trasimeno (217); Cannas (2 de agosto
// del 216): entre ~48.000 (Livio) y ~70.000 (Polibio) romanos muertos; no marcha sobre Roma y sigue en Italia hasta el 203;
// Escipión desembarca en África (204) y Aníbal vuelve; Zama (202 a. C.); exiliado, se envenena en Bitinia (hacia 183–181).
// Los territorios son aproximados (recortados con la costa).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "nace"
  | "juramento"
  | "salida"
  | "alpes"
  | "nieve"
  | "victorias"
  | "cannas"
  | "roma"
  | "contraataque"
  | "zama"
  | "veneno"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "nace", gesto: "senalar", clave: ["247", "Aníbal", "Cartago,"] },
  { ilustracion: "juramento", gesto: "negar", clave: ["odio", "eterno"] },
  { ilustracion: "salida", gesto: "senalar", clave: ["Hispania", "37", "elefantes"] },
  { ilustracion: "alpes", gesto: "senalar", clave: ["Pirineos", "Ródano,", "Alpes"] },
  { ilustracion: "nieve", gesto: "alarma", clave: ["mitad"] },
  { ilustracion: "victorias", gesto: "presentar", clave: ["aplastó", "Trebia", "Trasimeno."] },
  { ilustracion: "cannas", gesto: "alarma", clave: ["Cannas,", "50.000"] },
  { ilustracion: "roma", gesto: "negar", clave: ["nunca", "Roma,", "15"] },
  { ilustracion: "contraataque", gesto: "explicar", clave: ["África,", "Cartago."] },
  { ilustracion: "zama", gesto: "negar", clave: ["Zama,", "Escipión"] },
  { ilustracion: "veneno", gesto: "explicar", clave: ["envenenó"] },
  { ilustracion: "final", gesto: "saludar", clave: [], sinSubtitulos: true },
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
