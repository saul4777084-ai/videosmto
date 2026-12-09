// "La Armada Invencible" (1588) — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk); sin voz mientras tiempos.json sea "provisional".
// Datos: unos 130 barcos y ~30.000 hombres (unos 18.000 soldados y 8.000 marineros, más remeros y servicio); Felipe II contra
// Isabel I (corsarios como Francis Drake, nombrado caballero en 1581; ejecución de María Estuardo, 1587); zarpa de Lisboa en
// mayo de 1588 para escoltar el ejército del duque de Parma desde Flandes; entra en el canal a finales de julio en formación
// de media luna; fondea en Calais (6 de agosto); 8 brulotes en la noche del 7 al 8; batalla de Gravelinas (8 de agosto);
// regreso rodeando Escocia e Irlanda, donde naufragan unas dos docenas de barcos; pérdidas: alrededor de un tercio de la
// flota (estimaciones de 35 a más de 50 barcos) y 15.000–20.000 hombres. La frase de los «elementos» es tradicional (apócrifa).
// El nombre de «Invencible» se popularizó después. Rutas aproximadas.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "felipe"
  | "drake"
  | "plan"
  | "canal"
  | "ingleses"
  | "calais"
  | "brulotes"
  | "gravelinas"
  | "vuelta"
  | "tormentas"
  | "balance"
  | "elementos"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "felipe", gesto: "senalar", clave: ["1588,", "Felipe", "Isabel"] },
  { ilustracion: "drake", gesto: "explicar", clave: ["corsarios,", "Drake,", "saqueando"] },
  { ilustracion: "plan", gesto: "presentar", clave: ["plan:", "Lisboa", "Flandes"] },
  { ilustracion: "canal", gesto: "senalar", clave: ["julio,", "Mancha", "media", "luna."] },
  { ilustracion: "ingleses", gesto: "explicar", clave: ["pequeños", "rápidos,", "lejos."] },
  { ilustracion: "calais", gesto: "negar", clave: ["Calais", "no", "listo."] },
  { ilustracion: "brulotes", gesto: "alarma", clave: ["noche,", "8", "llamas"] },
  { ilustracion: "gravelinas", gesto: "negar", clave: ["anclas", "Gravelinas", "derrotados."] },
  { ilustracion: "vuelta", gesto: "senalar", clave: ["viento", "Escocia", "Irlanda."] },
  { ilustracion: "tormentas", gesto: "alarma", clave: ["tormentas", "decenas"] },
  { ilustracion: "balance", gesto: "negar", clave: ["tercio", "15.000"] },
  { ilustracion: "elementos", gesto: "explicar", clave: ["elementos»."] },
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
