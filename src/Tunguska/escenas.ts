// «Tunguska» — mapa de Napoleón (dibujo, plano), sin avatar.
// Datos: 30-jun-1908, ~7:17 hora local; epicentro 60,886° N 101,894° E (río Podkamennaya Tunguska, Siberia);
// objeto de ~50-60 m que estalló a 5-10 km de altura; 10-15 megatones (~1.000 Hiroshimas); ~80 millones de árboles
// derribados en ~2.150 km² (CDMX: ~1.485 km²); en Vanavara, a ~65 km, S. Semiónov salió despedido de su silla y
// sintió calor «como si la camisa le ardiera»; la onda de presión se registró en Gran Bretaña (~5.700 km);
// noches brillantes en Europa (se podía leer el periódico a medianoche en Londres); primera expedición
// científica: Leonid Kulik, 1927; sin cráter; en el centro, árboles en pie sin ramas.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "lugar"
  | "roca"
  | "arboles"
  | "area"
  | "vanavara"
  | "onda"
  | "noches"
  | "expedicion"
  | "crater"
  | "ciudad"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: {
  ilustracion: Ilustracion;
  gesto: Gesto;
  clave: string[];
  sinSubtitulos?: boolean;
  enfasis?: Clave;
}[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "lugar", gesto: "senalar", clave: ["Tunguska,", "nadie."] },
  { ilustracion: "roca", gesto: "explicar", clave: ["50", "estalló"] },
  { ilustracion: "arboles", gesto: "alarma", clave: ["80", "árboles."] },
  { ilustracion: "area", gesto: "explicar", clave: ["2.150", "México."] },
  {
    ilustracion: "vanavara",
    gesto: "alarma",
    clave: ["65", "Vanavara,", "ardía."],
  },
  { ilustracion: "onda", gesto: "explicar", clave: ["onda", "Inglaterra,"] },
  {
    ilustracion: "noches",
    gesto: "leer",
    clave: ["noches,", "periódico", "medianoche."],
  },
  { ilustracion: "expedicion", gesto: "contar", clave: ["expedición", "19"] },
  { ilustracion: "crater", gesto: "negar", clave: ["cráter.", "ramas."] },
  { ilustracion: "ciudad", gesto: "alarma", clave: ["ciudad,", "mapa."] },
  { ilustracion: "final", gesto: "saludar", clave: ["pasar?", "Comenta."] },
];
function enfasisDe(
  texto: string,
  tiempos: number[],
  c?: Clave,
): Enfasis | undefined {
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
        if (palabras[k] === buscada && ++vistos === n)
          return Math.min(
            Math.round((e.tiempos?.[k] ?? 0) * 30),
            framesDe(e.segundos) - 14,
          );
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
