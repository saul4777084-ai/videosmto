// «¿Qué pasaría si Estados Unidos y Cuba se enfrentaran?» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar,
// voz de Gerardo. Datos: Cayo Hueso está a unos 145-150 km (90 millas) de la costa cubana. Bahía de Cochinos (17-19 abril
// 1961): unos 1.400 exiliados de la Brigada 2506, entrenados por la CIA, derrotados en 3 días. Crisis de los misiles
// (16-28 octubre 1962, «13 días»): misiles soviéticos R-12 (SS-4, ~2.000 km de alcance) en San Cristóbal, Pinar del Río,
// capaces de alcanzar Washington; cuarentena naval de EE. UU. Población: EE. UU. ~340 millones (2024); Cuba ~10 millones.
// Fuerzas (IISS Military Balance 2024): EE. UU. ~1,3 millones en activo y 11 portaaviones; Cuba ~49.000 en activo, sin
// portaaviones, y una Milicia de Tropas Territoriales de ~1 millón («Guerra de Todo el Pueblo»). Guantánamo: arrendada
// a EE. UU. desde 1903. Éxodo del Mariel (abril-octubre 1980): unos 125.000 cubanos llegaron a Florida en barco.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "historia"
  | "cochinos"
  | "misiles"
  | "crisis"
  | "poblacion"
  | "fuerzas"
  | "guantanamo"
  | "cielo"
  | "guerrilla"
  | "mariel"
  | "costo"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "historia", gesto: "explicar", clave: ["primera", "punto."] },
  { ilustracion: "cochinos", gesto: "senalar", clave: ["1961,", "1.400", "CIA", "Cochinos...", "3", "días."] },
  { ilustracion: "misiles", gesto: "alarma", clave: ["Soviética", "misiles", "nucleares", "Washington."] },
  { ilustracion: "crisis", gesto: "alarma", clave: ["13", "días", "1962,", "nuclear."] },
  { ilustracion: "poblacion", gesto: "contar", clave: ["330", "millones", "10"] },
  { ilustracion: "fuerzas", gesto: "contar", clave: ["1,3", "11", "portaaviones;", "50.000", "ningún"] },
  { ilustracion: "guantanamo", gesto: "senalar", clave: ["dentro", "Guantánamo", "1903."] },
  { ilustracion: "cielo", gesto: "explicar", clave: ["pocos", "días", "cielo", "mar"] },
  { ilustracion: "guerrilla", gesto: "negar", clave: ["difícil", "1", "millón", "milicianos", "Sierra", "Maestra."] },
  { ilustracion: "mariel", gesto: "senalar", clave: ["Florida", "1980,", "125.000", "6", "meses,", "Mariel."] },
  { ilustracion: "costo", gesto: "negar", clave: ["gigantesca,", "miles", "vidas"] },
  { ilustracion: "final", gesto: "saludar", clave: ["Comenta."] },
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
