// "Pizarro y la caída del Imperio inca" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk), alineada con alinear_voz.py sobre guion.json.
// Datos: primer viaje desde Panamá en 1524; isla del Gallo (1527): la raya en la arena y los «Trece de la Fama»;
// Tahuantinsuyo: ~4.000 km de Pasto (Colombia) al río Maule (Chile), ~10 millones de habitantes (estimaciones 6–14 M);
// guerra civil entre Atahualpa (Quito) y Huáscar (Cuzco), 1529–1532; desembarco en Tumbes (1532); Cajamarca, 16 de
// noviembre de 1532: 168 españoles (106 a pie, 62 a caballo) capturan a Atahualpa; rescate del «cuarto del oro»:
// ~6 t de oro y ~12 t de plata; ejecución el 26 de julio de 1533; entrada en Cuzco (15 de noviembre de 1533); fundación de
// Lima (18 de enero de 1535); asesinado en Lima el 26 de junio de 1541 por los almagristas. Territorios aproximados.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "zarpa"
  | "gallo"
  | "imperio"
  | "guerra"
  | "tumbes"
  | "cajamarca"
  | "oro"
  | "rescate"
  | "cuzco"
  | "lima"
  | "asesinato"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "zarpa", gesto: "senalar", clave: ["1524,", "Pizarro", "Panamá"] },
  { ilustracion: "gallo", gesto: "explicar", clave: ["raya", "13", "hombres"] },
  { ilustracion: "imperio", gesto: "presentar", clave: ["4.000", "10", "millones"] },
  { ilustracion: "guerra", gesto: "negar", clave: ["guerra", "civil", "Atahualpa", "Huáscar."] },
  { ilustracion: "tumbes", gesto: "senalar", clave: ["Tumbes", "Andes."] },
  { ilustracion: "cajamarca", gesto: "alarma", clave: ["Cajamarca,", "168", "capturó"] },
  { ilustracion: "oro", gesto: "explicar", clave: ["habitación", "oro."] },
  { ilustracion: "rescate", gesto: "negar", clave: ["6", "toneladas", "ejecutaron."] },
  { ilustracion: "cuzco", gesto: "senalar", clave: ["Cuzco,", "capital"] },
  { ilustracion: "lima", gesto: "presentar", clave: ["Lima"] },
  { ilustracion: "asesinato", gesto: "negar", clave: ["asesinaron", "Almagro."] },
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
