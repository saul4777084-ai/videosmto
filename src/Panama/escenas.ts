// «El canal de Panamá» — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar. Voz de Gerardo.
// Datos: ~80 km (82 km) de océano a océano; Nueva York–San Francisco por el cabo de Hornos ≈ 22.500 km y por Panamá ≈ 9.500 km;
// la compañía de Lesseps (la de Suez) empezó en 1881 y quebró en 1889 (unos 22.000 muertos por malaria y fiebre amarilla);
// Panamá se separa de Colombia el 3-11-1903 con apoyo de EE. UU.; obra estadounidense 1904–1914; esclusas de Gatún, Pedro Miguel y
// Miraflores elevan los barcos 26 m hasta el lago Gatún (artificial, presa de Gatún); abre el 15-8-1914; Panamá lo gestiona desde el 31-12-1999.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "hornos"
  | "km22"
  | "franceses"
  | "selva"
  | "ruina"
  | "separacion"
  | "eeuu"
  | "esclusas"
  | "gatun"
  | "apertura"
  | "panama99"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "hornos", gesto: "senalar", clave: ["Nueva", "York", "San", "Francisco", "Hornos."] },
  { ilustracion: "km22", gesto: "alarma", clave: ["22.000", "peligrosos"] },
  { ilustracion: "franceses", gesto: "explicar", clave: ["1881,", "franceses", "Suez", "Panamá."] },
  { ilustracion: "selva", gesto: "negar", clave: ["selva,", "malaria", "fiebre", "amarilla"] },
  { ilustracion: "ruina", gesto: "negar", clave: ["1889", "arruinaron"] },
  { ilustracion: "separacion", gesto: "senalar", clave: ["1903,", "Panamá", "Colombia", "Estados", "Unidos."] },
  { ilustracion: "eeuu", gesto: "presentar", clave: ["estadounidenses", "1904."] },
  { ilustracion: "esclusas", gesto: "explicar", clave: ["montañas,", "barcos:", "esclusas", "26", "metros."], enfasis: { palabra: "esclusas", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "gatun", gesto: "senalar", clave: ["lago", "artificial", "Gatún."] },
  { ilustracion: "apertura", gesto: "alarma", clave: ["1914", "primer", "barco,", "9.500"] },
  { ilustracion: "panama99", gesto: "presentar", clave: ["1999,", "Panamá."] },
  { ilustracion: "final", gesto: "saludar", clave: ["obra", "gigante", "Comenta."] },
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
