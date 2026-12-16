// «El Imperio español, donde nunca se ponía el sol» — mapa plano dibujado (aspecto de Napoleón), motor «Tierra». Sin avatar. Voz de Gerardo.
// Datos: Colón llega a América (1492); Cortés toma Tenochtitlan (1521); Pizarro, Cajamarca (1532) y Cuzco (1533); galeón de Manila
// (1565–1815); Filipinas, por Felipe II; Unión Ibérica (1580–1640); Nápoles, Sicilia, Milán y Países Bajos con los Austrias;
// máximo hacia 1790–1810, unos 13,7 millones de km²; independencias americanas (1810–1825); 1898: Cuba, Puerto Rico y Filipinas.
// Territorios aproximados: países actuales + zonas a mano (Nueva España al norte del río Bravo, Luisiana, Florida).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "colon"
  | "cortes"
  | "pizarro"
  | "galeon"
  | "filipinas"
  | "portugal"
  | "europa"
  | "sol"
  | "maximo"
  | "independencias"
  | "1898"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "colon", gesto: "senalar", clave: ["1492,", "Colón", "América"] },
  { ilustracion: "cortes", gesto: "alarma", clave: ["1521,", "Cortés", "aztecas."] },
  { ilustracion: "pizarro", gesto: "alarma", clave: ["1533,", "Pizarro", "incas."] },
  { ilustracion: "galeon", gesto: "senalar", clave: ["México,", "galeones", "Pacífico", "Filipinas."] },
  { ilustracion: "filipinas", gesto: "explicar", clave: ["islas", "Felipe", "II."] },
  { ilustracion: "portugal", gesto: "presentar", clave: ["1580,", "Portugal", "imperio."] },
  { ilustracion: "europa", gesto: "contar", clave: ["Nápoles,", "Sicilia,", "Milán", "Países", "Bajos."] },
  { ilustracion: "sol", gesto: "alarma", clave: ["nunca", "sol."], enfasis: { palabra: "sol.", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "maximo", gesto: "presentar", clave: ["13", "millones"] },
  { ilustracion: "independencias", gesto: "negar", clave: ["1810", "1825,", "independizó."] },
  { ilustracion: "1898", gesto: "negar", clave: ["1898", "Cuba,", "Puerto", "Rico", "Filipinas."] },
  { ilustracion: "final", gesto: "saludar", clave: ["país", "imperio?", "Comenta."] },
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
