// "Los vikingos" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: saqueo de Lindisfarne (8-6-793); Danelaw (finales del s. IX, tras el Gran Ejército de 865); tratado de
// Saint-Clair-sur-Epte (911, Rollón recibe Normandía); ataque a Sevilla (844); los rus/varegos por el Dniéper hasta Kiev
// y Constantinopla; Guardia Varega de los emperadores bizantinos (desde 988); Islandia colonizada desde 874 (Ingólfr);
// Erik el Rojo en Groenlandia (985/986); Leif Erikson en Vinland hacia el 1000; L'Anse aux Meadows (Terranova),
// identificado en 1960; las sagas cuentan choques con los nativos (skrælings). Rutas y territorios aproximados.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "escandinavia"
  | "lindisfarne"
  | "drakkar"
  | "danelaw"
  | "normandia"
  | "sevilla"
  | "rus"
  | "varega"
  | "islandia"
  | "groenlandia"
  | "leif"
  | "terranova"
  | "volver"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "escandinavia", gesto: "senalar", clave: ["Escandinavia:", "Noruega,", "Suecia", "Dinamarca."] },
  { ilustracion: "lindisfarne", gesto: "alarma", clave: ["793", "saquearon", "Lindisfarne,"] },
  { ilustracion: "drakkar", gesto: "explicar", clave: ["drakkar,", "mar", "ríos."] },
  { ilustracion: "danelaw", gesto: "explicar", clave: ["daneses", "mitad"] },
  { ilustracion: "normandia", gesto: "presentar", clave: ["Normandía", "911."] },
  { ilustracion: "sevilla", gesto: "alarma", clave: ["Sevilla", "844."] },
  { ilustracion: "rus", gesto: "senalar", clave: ["suecos", "Kiev", "Constantinopla."] },
  { ilustracion: "varega", gesto: "presentar", clave: ["emperador", "Guardia", "Varega."] },
  { ilustracion: "islandia", gesto: "senalar", clave: ["oeste,", "Islandia", "874."] },
  { ilustracion: "groenlandia", gesto: "senalar", clave: ["Erik", "Rojo", "Groenlandia"] },
  { ilustracion: "leif", gesto: "alarma", clave: ["Leif", "Erikson,", "América"], enfasis: { palabra: "América", x: 50, y: 52, zoom: 1.12 } },
  { ilustracion: "terranova", gesto: "explicar", clave: ["Terranova,", "Canadá,", "restos"] },
  { ilustracion: "volver", gesto: "negar", clave: ["choques", "nativos", "volver."] },
  { ilustracion: "final", gesto: "saludar", clave: ["pueblo", "Comenta."] },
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
