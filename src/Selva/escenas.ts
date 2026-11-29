// "¿Qué le pasa a tu cuerpo si te pierdes en la selva amazónica?" — tiempos de scripts/alinear_voz.py → tiempos.json.
// Mientras tiempos.json lleve "provisional" (scripts/tiempos_sin_voz.py), el reel va sin voz; al alinear una voz, suena.
// Datos: bajo el dosel llega ~2 % de la luz; humedad cercana al 100 %. Juliane Koepcke (24-12-1971, vuelo LANSA 508):
// 17 años, cayó atada a su fila de asientos, clavícula rota, perdió las gafas, siguió un arroyo (consejo de su padre),
// se echó gasolina en una herida con gusanos y unos leñadores la encontraron el día 11. Colombia 2023: 4 hermanos
// (13, 9, 4 años y un bebé de 11 meses) sobrevivieron 40 días tras el accidente de su avioneta; comieron fariña y frutas.
// Andar en círculos sin referencias: Souman et al., Current Biology 2009.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "oscuridad"
  | "calor"
  | "pies"
  | "bichos"
  | "agua"
  | "juliane"
  | "caminar"
  | "truco"
  | "gusanos"
  | "mito1"
  | "mito2"
  | "ninos"
  | "lesly"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "oscuridad", gesto: "explicar", clave: ["noche:", "2", "luz"] },
  { ilustracion: "calor", gesto: "explicar", clave: ["100", "sudor", "enfriarse."] },
  { ilustracion: "pies", gesto: "alarma", clave: ["pies", "secan,", "infecta."] },
  { ilustracion: "bichos", gesto: "cruzar", clave: ["mosquitos,", "malaria", "dengue."] },
  { ilustracion: "agua", gesto: "negar", clave: ["charco", "diarrea,", "seca"] },
  { ilustracion: "juliane", gesto: "presentar", clave: ["Juliane", "Koepcke,", "avión", "asiento."], enfasis: { palabra: "asiento.", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "caminar", gesto: "contar", clave: ["clavícula", "gafas,", "arroyo."] },
  { ilustracion: "truco", gesto: "senalar", clave: ["truco:", "ríos,", "gente."] },
  { ilustracion: "gusanos", gesto: "alarma", clave: ["gasolina", "gusanos.", "11,", "rescataron."], enfasis: { palabra: "rescataron.", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "mito1", gesto: "negar", clave: ["mono", "Falso:", "envenenan."] },
  { ilustracion: "mito2", gesto: "negar", clave: ["recta.", "Falso:", "círculos."] },
  { ilustracion: "ninos", gesto: "presentar", clave: ["cuatro", "hermanos", "40", "días"], enfasis: { palabra: "40", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "lesly", gesto: "explicar", clave: ["Lesly,", "13", "bebé", "yuca"] },
  { ilustracion: "final", gesto: "presentar", clave: ["A:", "B:", "Comenta"] },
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
        if (palabras[k] === buscada && ++vistos === n) return Math.round((e.tiempos?.[k] ?? 0) * 30);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
