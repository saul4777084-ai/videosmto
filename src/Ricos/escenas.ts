// «Los 4 países más ricos del mundo» — mapa realista (satélite Sentinel-2) con algo más de brillo (1.2), sin avatar,
// voz de Gerardo. Ranking: PIB por habitante (nominal) del FMI, Perspectivas de la Economía Mundial de abril de 2025:
// Luxemburgo ~141.000 $, Irlanda ~109.000 $, Suiza ~105.000 $, Singapur ~93.000 $ (sin microestados fuera del FMI).
// Datos: estrecho de Malaca (~1/4 del comercio mundial); Singapur independiente en 1965; Irlanda: impuesto de
// sociedades del 12,5 %, sedes europeas de Google y Meta y centro de Microsoft en Dublín; Luxemburgo: ~47 % de los
// trabajadores viven en Francia, Bélgica o Alemania; transporte público gratuito desde el 29/2/2020.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "medida"
  | "singapur"
  | "estrecho"
  | "puerto"
  | "suiza"
  | "alpes"
  | "irlanda"
  | "pasado"
  | "dublin"
  | "luxemburgo"
  | "frontera"
  | "gratis"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "medida", gesto: "explicar", clave: ["produce", "habitante", "FMI."] },
  { ilustracion: "singapur", gesto: "senalar", clave: ["4:", "Singapur,", "93.000", "dólares"] },
  { ilustracion: "estrecho", gesto: "explicar", clave: ["isla", "estrecho", "cuarta", "comercio"] },
  { ilustracion: "puerto", gesto: "contar", clave: ["1965", "pobre", "puertos", "grandes"] },
  { ilustracion: "suiza", gesto: "senalar", clave: ["3:", "Suiza,", "105.000"] },
  { ilustracion: "alpes", gesto: "explicar", clave: ["mar", "montañas,", "bancos,", "relojes", "medicinas."] },
  { ilustracion: "irlanda", gesto: "senalar", clave: ["2:", "Irlanda,", "109.000."] },
  { ilustracion: "pasado", gesto: "negar", clave: ["80", "pobres", "Europa"] },
  { ilustracion: "dublin", gesto: "explicar", clave: ["impuestos", "Google,", "Meta", "Microsoft", "Dublín."] },
  { ilustracion: "luxemburgo", gesto: "presentar", clave: ["1:", "Luxemburgo,", "141.000"], enfasis: { palabra: "Luxemburgo,", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "frontera", gesto: "contar", clave: ["mitad", "frontera", "Francia,", "Bélgica", "Alemania."] },
  { ilustracion: "gratis", gesto: "presentar", clave: ["transporte", "gratis"] },
  { ilustracion: "final", gesto: "saludar", clave: ["puesto", "Comenta."] },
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
