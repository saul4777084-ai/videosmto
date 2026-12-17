// «El Titanic» — mapa realista (satélite Sentinel-2 oscuro, motor «Tierra»), sin avatar, voz de Gerardo.
// Datos: construido en Belfast (Harland & Wolff), 269 m; zarpó de Southampton el 10/4/1912 con ~2.224 personas; escalas en
// Cherburgo y Queenstown (Cobh); avisos de hielo el 14/4; iceberg a las 23:40 (41,73 N, 49,95 O); botes para ~1.178;
// se partió y hundió a las 2:20 del 15/4; agua a -2 °C; ~1.500 muertos; el Carpathia rescató a 705.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "belfast"
  | "southampton"
  | "escalas"
  | "rumbo"
  | "avisos"
  | "iceberg"
  | "choque"
  | "botes"
  | "hundimiento"
  | "frio"
  | "carpathia"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "belfast", gesto: "presentar", clave: ["Titanic", "Belfast:", "269", "metros,", "grande"] },
  { ilustracion: "southampton", gesto: "senalar", clave: ["10", "abril", "1912", "Southampton", "2.200", "personas"] },
  { ilustracion: "escalas", gesto: "senalar", clave: ["Cherburgo,", "Francia,", "Queenstown,", "Irlanda."] },
  { ilustracion: "rumbo", gesto: "explicar", clave: ["Nueva", "York,", "velocidad", "Atlántico", "Norte."] },
  { ilustracion: "avisos", gesto: "alarma", clave: ["avisos", "icebergs,", "redujo"] },
  { ilustracion: "iceberg", gesto: "alarma", clave: ["14", "abril,", "11", "40", "noche,", "iceberg"], enfasis: { palabra: "iceberg", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "choque", gesto: "alarma", clave: ["girar,", "rajó", "casco", "90", "metros."] },
  { ilustracion: "botes", gesto: "negar", clave: ["botes", "salvavidas", "mitad"] },
  { ilustracion: "hundimiento", gesto: "alarma", clave: ["2", "20", "madrugada,", "partió", "hundió."] },
  { ilustracion: "frio", gesto: "negar", clave: ["2", "grados", "cero:", "1.500", "personas."] },
  { ilustracion: "carpathia", gesto: "presentar", clave: ["Carpathia", "rescató", "705", "supervivientes."] },
  { ilustracion: "final", gesto: "saludar", clave: ["naufragio", "Comenta."] },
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
