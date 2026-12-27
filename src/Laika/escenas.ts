// «Laika, la perrita que viajó al espacio sin billete de vuelta» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: Laika, perra callejera de Moscú de unos 3 años y ~6 kg, primer animal en orbitar la Tierra; se eligieron
// perras callejeras por su resistencia al hambre y al frío; entrenamiento en jaulas cada vez más pequeñas, centrifugadoras
// y simuladores de ruido y vibración; lanzada en el Sputnik 2 el 3 de noviembre de 1957 (cohete R-7) en una cabina
// presurizada donde podía estar de pie, sentada o tumbada; el pulso subió hasta unas tres veces el de reposo en el
// despegue; la nave no tenía forma de volver; la URSS dijo durante años que vivió varios días; en 2002 Dimitri
// Malashenkov reveló que murió a las pocas horas (5-7 h) por el calor de la cabina; el Sputnik 2 dio unas 2.570
// vueltas y se desintegró al entrar en la atmósfera el 14 de abril de 1958; monumento en Moscú desde 2008.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "calles" | "callejeros" | "entreno" | "despegue" | "corazon" | "detalle" | "ida" | "mentira" | "verdad" | "quema" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "calles", gesto: "explicar", clave: ["Laika,", "6", "calles."] },
  { ilustracion: "callejeros", gesto: "explicar", clave: ["hambre", "frío."] },
  { ilustracion: "entreno", gesto: "contar", clave: ["jaulas", "máquinas"] },
  { ilustracion: "despegue", gesto: "senalar", clave: ["3", "Sputnik", "tumbada."] },
  { ilustracion: "corazon", gesto: "alarma", clave: ["corazón", "tres"] },
  { ilustracion: "detalle", gesto: "negar", clave: ["terrible:", "volver."] },
  { ilustracion: "ida", gesto: "negar", clave: ["ida.", "nunca"] },
  { ilustracion: "mentira", gesto: "explicar", clave: ["soviéticos", "días"] },
  { ilustracion: "verdad", gesto: "alarma", clave: ["2002", "horas,", "calor"] },
  { ilustracion: "quema", gesto: "explicar", clave: ["cinco", "quemó"] },
  { ilustracion: "final", gesto: "saludar", clave: ["monumento", "A:", "B:", "Comenta"] },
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
