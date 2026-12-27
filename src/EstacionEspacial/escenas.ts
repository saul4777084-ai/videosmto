// «La Estación Espacial Internacional: la casa que da vueltas a la Tierra» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA/ESA): órbita a ~400 km; ~28.000 km/h; una vuelta cada ~90 min (unos 16 amaneceres al día); 109 m de
// largo, casi como un campo de fútbol americano con las zonas de anotación; ~420 toneladas; montada en órbita con más
// de 40 vuelos de ensamblaje; ocupada sin interrupción desde el 2 de noviembre de 2000; recicla ~98 % del agua
// (sudor, vapor y orina); los astronautas duermen en sacos atados a la pared; unas 2 horas de ejercicio al día para
// frenar la pérdida de hueso y músculo; coste estimado de más de 100.000 millones de dólares (~150.000 según la NASA,
// el objeto más caro construido); la NASA prevé sacarla de órbita hacia 2030 y hacerla caer en el Pacífico Sur
// (Punto Nemo, el lugar del océano más alejado de tierra).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "velocidad" | "amaneceres" | "tamano" | "montaje" | "habitada" | "agua" | "dormir" | "ejercicio" | "coste" | "caida" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "velocidad", gesto: "explicar", clave: ["Internacional,", "28.000"] },
  { ilustracion: "amaneceres", gesto: "contar", clave: ["90", "16", "amaneceres"] },
  { ilustracion: "tamano", gesto: "presentar", clave: ["fútbol,", "400"] },
  { ilustracion: "montaje", gesto: "explicar", clave: ["pieza", "40"] },
  { ilustracion: "habitada", gesto: "senalar", clave: ["2000", "vacía:"] },
  { ilustracion: "agua", gesto: "explicar", clave: ["sudor", "orina"] },
  { ilustracion: "dormir", gesto: "explicar", clave: ["sacos", "flotarían"] },
  { ilustracion: "ejercicio", gesto: "contar", clave: ["dos", "huesos", "músculos"] },
  { ilustracion: "coste", gesto: "alarma", clave: ["100.000", "caro"] },
  { ilustracion: "caida", gesto: "negar", clave: ["2030,", "Pacífico,", "aislado"] },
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
