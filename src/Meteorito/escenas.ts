// «El meteorito de Cheliábinsk» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos (Popova et al., Science 2013; NASA): 15-2-2013, ~19-20 m, ~12.000-13.000 t, 19 km/s (~69.000 km/h); estalló a
// ~30 km de altura al sur de Cheliábinsk con ~440-500 kt (~30 veces Hiroshima, 15 kt); más brillante que el Sol;
// ~7.200 edificios dañados y ~1.500 heridos, casi todos por cristales. El mayor trozo (~570 kg) se sacó del lago
// Chebarkul el 16-10-2013. El mismo día pasó el asteroide 2012 DA14 (~30 m) a 27.700 km, sin relación.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "datos"
  | "trayectoria"
  | "sol"
  | "hiroshima"
  | "ventana"
  | "onda"
  | "danos"
  | "lago"
  | "asteroide"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "datos", gesto: "explicar", clave: ["20", "12.000", "69.000"] },
  { ilustracion: "trayectoria", gesto: "senalar", clave: ["Urales", "30", "Cheliábinsk."] },
  { ilustracion: "sol", gesto: "alarma", clave: ["Sol."], enfasis: { palabra: "Sol.", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "hiroshima", gesto: "alarma", clave: ["30", "Hiroshima."] },
  { ilustracion: "ventana", gesto: "explicar", clave: ["ventana", "destello."] },
  { ilustracion: "onda", gesto: "alarma", clave: ["minutos", "onda", "expansiva."] },
  { ilustracion: "danos", gesto: "negar", clave: ["7.000", "1.500", "vidrios."] },
  { ilustracion: "lago", gesto: "senalar", clave: ["Chebarkul,", "ocho", "media", "tonelada."] },
  { ilustracion: "asteroide", gesto: "explicar", clave: ["increíble:", "asteroide,", "Tierra...", "nada"] },
  { ilustracion: "final", gesto: "saludar", clave: ["destello?", "Comenta."] },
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
