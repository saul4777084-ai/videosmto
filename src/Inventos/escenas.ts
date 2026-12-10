// «5 inventos que nacieron de un error» — voz de Gerardo (ElevenLabs), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos: Percy Spencer (Raytheon, 1945): chocolatina derretida junto a un magnetrón, luego palomitas → microondas.
// Constantin Fahlberg (1879, Johns Hopkins): no se lavó las manos, el pan le supo dulce → sacarina.
// Play-Doh: Kutol vendía un limpiador de papel pintado (hollín del carbón); en 1956 se relanzó como juguete.
// Spencer Silver (3M, 1968): adhesivo débil reutilizable; Art Fry (1974) lo usó en los marcapáginas del himnario → Post-it (1980).
// Alexander Fleming (1928): placas de estafilococos olvidadas en vacaciones; el moho Penicillium las mató → penicilina.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "radar" | "palomitas" | "sacarina" | "playdoh" | "pegamento" | "posit" | "fleming" | "moho" | "vidas" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "radar", gesto: "explicar", clave: ["radares", "chocolatina", "derretido."] },
  { ilustracion: "palomitas", gesto: "senalar", clave: ["palomitas.", "microondas."], enfasis: { palabra: "microondas.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "sacarina", gesto: "negar", clave: ["manos", "dulcísimo.", "sacarina."] },
  { ilustracion: "playdoh", gesto: "explicar", clave: ["Play-Doh", "hollín", "juguete."] },
  { ilustracion: "pegamento", gesto: "cruzar", clave: ["superfuerte", "apenas"] },
  { ilustracion: "posit", gesto: "senalar", clave: ["marcapáginas.", "pósits."], enfasis: { palabra: "pósits.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "fleming", gesto: "explicar", clave: ["Fleming", "vacaciones", "limpiar."] },
  { ilustracion: "moho", gesto: "alarma", clave: ["moho", "bacterias", "penicilina,"], enfasis: { palabra: "penicilina,", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "vidas", gesto: "presentar", clave: ["millones", "vidas."] },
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
        if (palabras[k] === buscada && ++vistos === n) return Math.round((e.tiempos?.[k] ?? 0) * 30);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
