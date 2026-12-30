// «¿Por qué los cohetes despegan desde Florida?» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: en 2024 despegaron 93 cohetes desde Cabo Cañaveral y el Centro Espacial Kennedy, récord (Space Launch Delta 45).
// Velocidad del suelo por la rotación: 1.674 km/h × cos(latitud): ecuador ~1.670; Cabo Cañaveral (28,5° N) ~1.470;
// Kourou (5,2° N) ~1.665; Baikonur (46° N) ~1.160. Vandenberg (California) lanza hacia el sur (órbitas polares) sobre el Pacífico.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "historia"
  | "record"
  | "rotacion"
  | "ecuador"
  | "empujon"
  | "este"
  | "restos"
  | "vandenberg"
  | "kourou"
  | "baikonur"
  | "carga"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["cohetes", "Florida?"], sinSubtitulos: true },
  { ilustracion: "historia", gesto: "senalar", clave: ["Cañaveral", "Apolo", "11,", "transbordadores", "SpaceX."] },
  { ilustracion: "record", gesto: "contar", clave: ["2024", "93", "récord."] },
  { ilustracion: "rotacion", gesto: "explicar", clave: ["Tierra", "gira,", "ecuador,", "rápido"] },
  { ilustracion: "ecuador", gesto: "contar", clave: ["ecuador", "1.670", "hora."] },
  { ilustracion: "empujon", gesto: "explicar", clave: ["Cañaveral,", "1.470:", "empujón", "gratis", "este."] },
  { ilustracion: "este", gesto: "senalar", clave: ["este…", "Florida?", "océano", "Atlántico."] },
  { ilustracion: "restos", gesto: "alarma", clave: ["falla,", "etapas,", "mar", "ciudad."] },
  { ilustracion: "vandenberg", gesto: "senalar", clave: ["California", "revés:", "oeste,", "Vandenberg", "sur."] },
  { ilustracion: "kourou", gesto: "presentar", clave: ["Europa", "Kourou,", "Guayana", "5", "ecuador."] },
  { ilustracion: "baikonur", gesto: "explicar", clave: ["Rusia", "Baikonur,", "norte,", "1.160"] },
  { ilustracion: "carga", gesto: "contar", clave: ["ecuador,", "carga", "combustible."] },
  { ilustracion: "final", gesto: "saludar", clave: ["Florida?", "Comenta."] },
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
