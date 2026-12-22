// «Por qué los cohetes despegan cerca del ecuador» — mapa de Napoleón (dibujo, plano), sin avatar.
// Datos: la Tierra gira a ~1.670 km/h en el ecuador (465 m/s); lanzar hacia el este suma esa velocidad;
// Cabo Cañaveral (28,5° N) con el Atlántico al este; Kurú (5,2° N, Guayana Francesa, base de la ESA/CNES);
// Baikonur (45,9° N, Kazajistán), alquilada por Rusia por ~115 millones de dólares al año (contrato hasta 2050);
// Wenchang (19,6° N, isla de Hainan), terminada en 2014, primer lanzamiento en 2016.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "gira"
  | "impulso"
  | "florida"
  | "seguro"
  | "kuru"
  | "combustible"
  | "baikonur"
  | "alquiler"
  | "hainan"
  | "este"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "gira", gesto: "explicar", clave: ["gira,", "1.670"] },
  { ilustracion: "impulso", gesto: "explicar", clave: ["este", "gratis."] },
  { ilustracion: "florida", gesto: "senalar", clave: ["Florida,", "océano"] },
  { ilustracion: "seguro", gesto: "explicar", clave: ["mal,", "mar"] },
  { ilustracion: "kuru", gesto: "senalar", clave: ["Kurú,", "Guayana", "ecuador."] },
  { ilustracion: "combustible", gesto: "explicar", clave: ["combustible", "pesados."] },
  { ilustracion: "baikonur", gesto: "negar", clave: ["Baikonur,", "Kazajistán."] },
  { ilustracion: "alquiler", gesto: "contar", clave: ["115", "millones"] },
  { ilustracion: "hainan", gesto: "senalar", clave: ["Hainan,", "tropical."] },
  { ilustracion: "este", gesto: "explicar", clave: ["despegue,", "este."], enfasis: { palabra: "este.", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "final", gesto: "saludar", clave: ["sabías?", "Comenta."] },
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
