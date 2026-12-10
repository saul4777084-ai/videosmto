// «Si doblas un papel 42 veces, llegas a la Luna» — tiempos de scripts/alinear_voz.py → tiempos.json (voz de Gerardo, ElevenLabs).
// Datos (folio de 0,1 mm, grosor × 2 por doblez): 2^10·0,1 mm = 10,2 cm; 2^23 → 839 m (Burj Khalifa: 828 m);
// 2^30 → 107 km (línea de Kármán: 100 km); 2^42 → 439.805 km (Luna: 384.400 km de media); 2^51 → 225 millones de km
// (Sol: 150 millones). Un céntimo duplicado 30 días: 0,01·2^29 = 5.368.709 €. Récord: Britney Gallivan, 12 dobleces (2002),
// con una tira de papel higiénico de unos 1,2 km.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "grosor"
  | "duplica"
  | "diez"
  | "torre"
  | "espacio"
  | "luna"
  | "sol"
  | "centimo"
  | "record"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "grosor", gesto: "presentar", clave: ["décima", "milímetro."] },
  { ilustracion: "duplica", gesto: "explicar", clave: ["doblas,", "duplica."] },
  { ilustracion: "diez", gesto: "contar", clave: ["10", "centímetros."] },
  { ilustracion: "torre", gesto: "senalar", clave: ["23,", "rascacielos"] },
  { ilustracion: "espacio", gesto: "senalar", clave: ["30,", "espacio."] },
  { ilustracion: "luna", gesto: "alarma", clave: ["42,", "Luna:", "440.000"] },
  { ilustracion: "sol", gesto: "presentar", clave: ["51,", "Sol."] },
  { ilustracion: "centimo", gesto: "explicar", clave: ["exponencial:", "céntimo", "5", "millones"], enfasis: { palabra: "millones", x: 50, y: 32, zoom: 1.1 } },
  { ilustracion: "record", gesto: "negar", clave: ["12", "kilómetro."] },
  { ilustracion: "final", gesto: "saludar", clave: ["tú?", "comenta", "número."] },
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
