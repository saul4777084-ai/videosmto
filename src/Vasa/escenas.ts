// «El Vasa: el barco de guerra que se hundió a los 20 minutos de zarpar» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (Museo Vasa, Wikipedia): zarpó el 10 de agosto de 1628 de Estocolmo; 64 cañones en dos cubiertas de baterías;
// prueba de estabilidad con 30 hombres corriendo por la cubierta, parada tras 3 carreras; navegó unos 1.300 m; una
// ráfaga lo escoró y entró agua por las troneras abiertas (para el saludo); murieron entre 30 y 50 personas;
// reflotado el 24 de abril de 1961 (333 años después); en el Báltico, de poca salinidad, no vive la broma
// (Teredo navalis); ~98 % original; el museo más visitado de Escandinavia.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "vasa" | "canones" | "peso" | "prueba" | "pararon" | "rafaga" | "troneras" | "hundido" | "rescate" | "gusano" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "vasa", gesto: "presentar", clave: ["Vasa,", "1628", "Estocolmo."] },
  { ilustracion: "canones", gesto: "contar", clave: ["enorme:", "64", "cañones"] },
  { ilustracion: "peso", gesto: "explicar", clave: ["peso", "inestable,", "prisa"] },
  { ilustracion: "prueba", gesto: "explicar", clave: ["prueba:", "30", "marineros"] },
  { ilustracion: "pararon", gesto: "alarma", clave: ["tercera", "pararon", "zarpó."] },
  { ilustracion: "rafaga", gesto: "senalar", clave: ["trescientos", "ráfaga", "tumbó"] },
  { ilustracion: "troneras", gesto: "alarma", clave: ["agua", "troneras", "abiertas"] },
  { ilustracion: "hundido", gesto: "negar", clave: ["hundió", "30", "50"] },
  { ilustracion: "rescate", gesto: "presentar", clave: ["333", "años", "1961."] },
  { ilustracion: "gusano", gesto: "explicar", clave: ["salada", "gusano", "intacto."] },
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
