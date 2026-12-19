// «Pompeya» — mapa realista (satélite Sentinel-2 oscuro, región «napoles» a zoom 10), sin avatar, voz de Gerardo.
// Datos: Pompeya a ~10 km del Vesubio; ~11.000 habitantes; erupción del año 79 (columna pliniana de ~30-33 km); lluvia de
// pómez; al día siguiente flujos piroclásticos (>100 km/h); Pompeya bajo ~4-6 m, Herculano bajo ~20 m; Plinio el Joven
// lo vio desde Miseno y lo contó en dos cartas a Tácito; excavaciones desde 1748; moldes de yeso (Fiorelli, 1863).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "golfo"
  | "ciudad"
  | "vinedos"
  | "erupcion"
  | "columna"
  | "pomez"
  | "nube"
  | "sepultada"
  | "plinio"
  | "olvido"
  | "yeso"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "golfo", gesto: "senalar", clave: ["Pompeya", "Nápoles,", "10", "kilómetros", "Vesubio."] },
  { ilustracion: "ciudad", gesto: "contar", clave: ["11.000", "habitantes,", "termas,", "panaderías,", "teatros", "anfiteatro."] },
  { ilustracion: "vinedos", gesto: "explicar", clave: ["Vesubio", "volcán:", "viñedos."] },
  { ilustracion: "erupcion", gesto: "alarma", clave: ["79,", "montaña", "despertó", "explosión", "gigantesca."], enfasis: { palabra: "explosión", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "columna", gesto: "alarma", clave: ["columna", "humo", "30", "kilómetros", "altura."] },
  { ilustracion: "pomez", gesto: "negar", clave: ["piedra", "pómez", "techos", "hundieron."] },
  { ilustracion: "nube", gesto: "alarma", clave: ["nube", "ardiente", "100", "kilómetros"] },
  { ilustracion: "sepultada", gesto: "negar", clave: ["sepultada", "6", "metros", "ceniza,", "Herculano", "20."] },
  { ilustracion: "plinio", gesto: "leer", clave: ["Plinio", "Joven", "golfo,", "escrito."] },
  { ilustracion: "olvido", gesto: "explicar", clave: ["olvidada", "1.600", "años."] },
  { ilustracion: "yeso", gesto: "explicar", clave: ["huecos", "cuerpos", "ceniza,", "yeso."] },
  { ilustracion: "final", gesto: "saludar", clave: ["volcán", "Comenta."] },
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
