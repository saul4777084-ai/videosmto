// «Baikonur» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: cosmódromo construido desde 1955 junto a la estación de Tiuratam (Kazajistán); el nombre de Baikonur era el
// de un pueblo minero a unos 300 km al noreste, para despistar. Sputnik (4-10-1957) y Gagarin (12-4-1961) despegaron de allí.
// Tras 1991 quedó en Kazajistán: Rusia lo alquila por 115 millones de dólares al año hasta 2050; la ciudad de Baikonur
// (antes Leninsk) la administra Rusia y usa el rublo. Las etapas caen en zonas de la estepa (combustible tóxico, heptilo).
// De 2011 (fin del transbordador) a 2020 (Crew Dragon) todas las tripulaciones a la ISS salieron de allí en Soyuz, que
// aterrizan en la estepa kazaja. Rusia construyó Vostochni (Amur, primer lanzamiento en 2016).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "estepa"
  | "tren"
  | "espias"
  | "sputnik"
  | "urss"
  | "alquiler"
  | "ciudad"
  | "piezas"
  | "astronautas"
  | "aterrizaje"
  | "vostochni"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "estepa", gesto: "senalar", clave: ["Baikonur,", "estepa", "Kazajistán:", "primer"] },
  { ilustracion: "tren", gesto: "explicar", clave: ["1955,", "tren", "Tiuratam."] },
  { ilustracion: "espias", gesto: "explicar", clave: ["engañar", "espías", "nombre", "300"] },
  { ilustracion: "sputnik", gesto: "senalar", clave: ["Sputnik", "1957,", "Gagarin", "1961."] },
  { ilustracion: "urss", gesto: "explicar", clave: ["1991", "desapareció...", "nuevo:", "Kazajistán."] },
  { ilustracion: "alquiler", gesto: "contar", clave: ["alquila:", "115", "millones", "2050."] },
  { ilustracion: "ciudad", gesto: "senalar", clave: ["ciudad,", "Baikonur,", "Rusia", "rublos."] },
  { ilustracion: "piezas", gesto: "alarma", clave: ["piezas", "estepa,", "tóxico."] },
  { ilustracion: "astronautas", gesto: "explicar", clave: ["2011", "2020,", "todos", "Estación"] },
  { ilustracion: "aterrizaje", gesto: "senalar", clave: ["cápsula", "estepa."] },
  { ilustracion: "vostochni", gesto: "explicar", clave: ["otro", "territorio:", "Vostochni,", "extremo"] },
  { ilustracion: "final", gesto: "saludar", clave: ["famosa", "alquilada?", "Comenta."] },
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
