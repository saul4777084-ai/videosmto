// «Punto Nemo» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: Punto Nemo 48°52,6′ S 123°23,6′ O (Hrvoje Lukatela, 1992); a 2.688 km de la isla Ducie (Pitcairn),
// Motu Nui (isla de Pascua) y la isla Maher (Antártida). Más de 260 naves hundidas en la zona entre 1971 y 2016
// (Salyut 1 la primera). Mir (~130 t) reentró el 23-3-2001 en el Pacífico Sur. Profundidad ~3.700-4.000 m.
// La ISS (~420 t, órbita ~400 km) se desorbitará hacia 2030-2031 sobre el Pacífico Sur.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "nombre"
  | "lejos"
  | "agencias"
  | "naves"
  | "mir"
  | "profundo"
  | "iss"
  | "caera"
  | "grande"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "nombre", gesto: "senalar", clave: ["Nemo,", "Julio", "Verne,", "Pacífico"] },
  { ilustracion: "lejos", gesto: "explicar", clave: ["2.688", "Ducie,", "Pascua", "Antártida."] },
  { ilustracion: "agencias", gesto: "explicar", clave: ["agencias", "estrellar", "naves"] },
  { ilustracion: "naves", gesto: "contar", clave: ["1971", "260", "naves,"] },
  { ilustracion: "mir", gesto: "alarma", clave: ["Mir:", "130", "2001", "fuego."], enfasis: { palabra: "fuego.", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "profundo", gesto: "explicar", clave: ["4", "profundidad,", "restos."] },
  { ilustracion: "iss", gesto: "senalar", clave: ["aislado", "astronautas", "400"] },
  { ilustracion: "caera", gesto: "alarma", clave: ["2031", "caerá"] },
  { ilustracion: "grande", gesto: "presentar", clave: ["400", "grande"] },
  { ilustracion: "final", gesto: "saludar", clave: ["bucear", "Comenta."] },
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
