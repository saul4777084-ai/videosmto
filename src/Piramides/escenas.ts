// «Cómo se construyeron de verdad las pirámides» — en 3D, con el avatar 3D del usuario moviéndose e interactuando en cada
// escena (lo pidió el usuario: «que vaya interactuando con las escenas»). Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: Gran Pirámide de Guiza (Keops, h. 2560 a. C.), unos 2,3 millones de bloques de ~2,5 t de media, unos 20 años de obra;
// trineos sobre arena mojada: estudio de la Universidad de Ámsterdam (Fall et al., Physical Review Letters, 2014) — la arena
// húmeda reduce a la mitad la fuerza necesaria, como en la pintura de la tumba de Djehutihotep (h. 1900 a. C.);
// rama Ahramat del Nilo, enterrada, junto a 31 pirámides (Ghoneim et al., Communications Earth & Environment, mayo de 2024);
// granito de Asuán bajado por el Nilo (~800 km); poblado de obreros (Heit el-Ghurab) con panaderías y tumbas de obreros
// (Lehner, Hawass), pagados en raciones de pan, cerveza y carne; revestimiento de caliza blanca pulida de Tura;
// el edificio más alto del mundo hasta la catedral de Lincoln (~1311): más de 3.800 años.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "bloques" | "keops" | "trineo" | "agua" | "nilo" | "barco" | "obreros" | "pago" | "blanca" | "alto" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "negar", clave: [], sinSubtitulos: true },
  { ilustracion: "bloques", gesto: "senalar", clave: ["millones", "bloques,", "coches."] },
  { ilustracion: "keops", gesto: "explicar", clave: ["veinte", "Keops,"] },
  { ilustracion: "trineo", gesto: "explicar", clave: ["agua.", "trineos"] },
  { ilustracion: "agua", gesto: "senalar", clave: ["mojándola.", "mitad"] },
  { ilustracion: "nilo", gesto: "senalar", clave: ["Nilo", "2024", "brazo"] },
  { ilustracion: "barco", gesto: "senalar", clave: ["barco", "granito", "ochocientos"] },
  { ilustracion: "obreros", gesto: "negar", clave: ["esclavos:", "pagados.", "panaderías"] },
  { ilustracion: "pago", gesto: "explicar", clave: ["pan,", "cerveza", "carne."] },
  { ilustracion: "blanca", gesto: "alarma", clave: ["dorada", "blanca", "brillaba"] },
  { ilustracion: "alto", gesto: "senalar", clave: ["alto", "tres", "ochocientos"] },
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
        // con voz, lo que entra con la última palabra de la frase se adelanta: que se vea antes del corte
        if (palabras[k] === buscada && ++vistos === n) return Math.min(Math.round((e.tiempos?.[k] ?? 0) * 30), framesDe(e.segundos) - 14);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
