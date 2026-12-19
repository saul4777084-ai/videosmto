// «Voyager 1: la nave que lleva casi 50 años alejándose de la Tierra» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA/JPL): lanzada el 5 de septiembre de 1977; ordenadores con ~69 KB de memoria en total; Júpiter (1979) y
// Saturno (1980); «Pale Blue Dot» el 14 de febrero de 1990 a ~6.000 millones de km (la Tierra ocupa 0,12 píxeles);
// heliopausa el 25 de agosto de 2012; disco de oro con sonidos, saludos en 55 idiomas y música; a finales de 2026
// está a ~1 día luz (la señal tarda casi 24 h); transmisor de ~23 W; la NASA va apagando instrumentos para ahorrar
// energía de sus generadores de plutonio (RTG).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "despegue" | "gigantes" | "foto" | "punto" | "heliopausa" | "disco" | "senal" | "bombilla" | "apagando" | "silencio" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "despegue", gesto: "explicar", clave: ["Voyager", "1977", "kilobytes"] },
  { ilustracion: "gigantes", gesto: "senalar", clave: ["Júpiter", "Saturno"] },
  { ilustracion: "foto", gesto: "contar", clave: ["1990,", "cámara", "Tierra."] },
  { ilustracion: "punto", gesto: "senalar", clave: ["azul", "píxel.", "todos."] },
  { ilustracion: "heliopausa", gesto: "presentar", clave: ["2012", "burbuja", "interestelar."] },
  { ilustracion: "disco", gesto: "explicar", clave: ["oro", "55", "música,"] },
  { ilustracion: "senal", gesto: "contar", clave: ["lejos", "día"] },
  { ilustracion: "bombilla", gesto: "explicar", clave: ["bombilla", "23", "vatios."] },
  { ilustracion: "apagando", gesto: "negar", clave: ["energía", "apagando", "instrumentos"] },
  { ilustracion: "silencio", gesto: "explicar", clave: ["silencio,", "galaxia", "millones"] },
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
