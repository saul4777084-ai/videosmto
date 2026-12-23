// «Los 7 minutos de terror: el aterrizaje del Perseverance en Marte» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA/JPL, Mars 2020): aterrizó el 18 de febrero de 2021 en el cráter Jezero; rover de ~1.025 kg; entrada a
// ~19.500 km/h (casi 20.000); la señal tardaba ~11 min 22 s en llegar a la Tierra ese día; el escudo térmico llegó a
// ~1.300 °C; paracaídas de 21,5 m abierto a ~1.500 km/h (Mach 1,7); en los colores del paracaídas iba en binario
// «Dare Mighty Things» y las coordenadas del JPL; navegación por imagen del terreno (Terrain-Relative Navigation);
// grúa voladora (sky crane) que lo bajó con cables de ~6,4 m y luego se alejó a estrellarse; «Touchdown confirmed»;
// helicóptero Ingenuity: primer vuelo propulsado en otro planeta el 19 de abril de 2021.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "llegada" | "senal" | "escudo" | "paracaidas" | "mensaje" | "camara" | "grua" | "cables" | "control" | "ingenuity" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "llegada", gesto: "explicar", clave: ["Perseverance,", "2021", "20.000"] },
  { ilustracion: "senal", gesto: "alarma", clave: ["11", "aterrizado,", "estrellado."] },
  { ilustracion: "escudo", gesto: "explicar", clave: ["escudo", "1.300"] },
  { ilustracion: "paracaidas", gesto: "contar", clave: ["paracaídas", "21", "1.500"] },
  { ilustracion: "mensaje", gesto: "leer", clave: ["secreto", "código:", "grandes»."] },
  { ilustracion: "camara", gesto: "senalar", clave: ["cámara", "seguro"] },
  { ilustracion: "grua", gesto: "explicar", clave: ["grúa", "cuerdas"] },
  { ilustracion: "cables", gesto: "negar", clave: ["cables,", "estrellar"] },
  { ilustracion: "control", gesto: "presentar", clave: ["alegría:", "Jezero."] },
  { ilustracion: "ingenuity", gesto: "explicar", clave: ["helicóptero,", "Ingenuity,", "volar"] },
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
