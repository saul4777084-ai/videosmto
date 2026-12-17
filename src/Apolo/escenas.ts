// «Apolo 11: los 4 fallos que casi arruinan la llegada a la Luna» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA, Apollo 11 Flight Journal): 20 de julio de 1969, LM «Eagle» con Armstrong y Aldrin; alarmas de programa
// 1202 y 1201 del ordenador de guiado (AGC, 2.048 palabras de memoria borrable ≈ 4 KB) a unos 10 km de altura;
// Steve Bales (GUIDO, 26 años) dio el «go»; el piloto automático los llevaba al cráter West, lleno de rocas;
// Armstrong pilotó a mano y aterrizó con unos 25 s de combustible antes del límite (cifra de entonces; análisis
// posteriores dan ~45 s); «The Eagle has landed»; el disyuntor para armar el motor de ascenso se rompió y Aldrin lo
// accionó con un rotulador; al despegar, el chorro del motor tumbó la bandera (lo vio Aldrin).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "eagle" | "alarma" | "memoria" | "houston" | "crater" | "manual" | "combustible" | "interruptor" | "rotulador" | "bandera" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "eagle", gesto: "presentar", clave: ["1969,", "Eagle", "Armstrong"] },
  { ilustracion: "alarma", gesto: "alarma", clave: ["alarmas", "1202", "1201."] },
  { ilustracion: "memoria", gesto: "explicar", clave: ["saturado,", "calculadora"] },
  { ilustracion: "houston", gesto: "contar", clave: ["26", "segundos", "adelante."] },
  { ilustracion: "crater", gesto: "senalar", clave: ["automático", "cráter", "rocas"] },
  { ilustracion: "manual", gesto: "explicar", clave: ["mano", "plano."] },
  { ilustracion: "combustible", gesto: "alarma", clave: ["combustible.", "veinticinco", "aterrizado."] },
  { ilustracion: "interruptor", gesto: "negar", clave: ["rompió", "interruptor"] },
  { ilustracion: "rotulador", gesto: "presentar", clave: ["rotulador", "funcionó."] },
  { ilustracion: "bandera", gesto: "senalar", clave: ["despegar,", "bandera"] },
  { ilustracion: "final", gesto: "saludar", clave: ["A:", "B:", "Comenta"] },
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
