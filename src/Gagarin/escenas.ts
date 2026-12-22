// «Gagarin» — mapa de Napoleón (estilo dibujo, plano), sin avatar, voz de Gerardo cuando haya créditos.
// Datos: 12-4-1961, Vostok 1 desde Baikonur (Tyuratam); Gagarin tenía 27 años; «Poyejali!» («¡Vámonos!»);
// apogeo ~327 km; ~27.400 km/h; una órbita (inclinación 65°) sobre Siberia, el Pacífico y el sur de Sudamérica;
// encendido de frenado sobre África (Angola); se eyectó a ~7 km y bajó en paracaídas; aterrizó cerca de Engels
// (Sarátov), junto al Volga, donde lo vieron Anna Tajtárova y su nieta Rita; 108 minutos; la URSS ocultó la
// eyección hasta 1971 por las reglas de la FAI.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "yuri"
  | "vamonos"
  | "vostok"
  | "vuelta"
  | "pacifico"
  | "africa"
  | "paracaidas"
  | "volga"
  | "minutos"
  | "secreto"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "yuri", gesto: "senalar", clave: ["Yuri", "Gagarin,", "27", "Baikonur,"] },
  { ilustracion: "vamonos", gesto: "alarma", clave: ["¡Vámonos!"], enfasis: { palabra: "¡Vámonos!", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "vostok", gesto: "explicar", clave: ["Vostok", "300"] },
  { ilustracion: "vuelta", gesto: "senalar", clave: ["vuelta", "27.000"] },
  { ilustracion: "pacifico", gesto: "explicar", clave: ["Siberia,", "Pacífico", "América."] },
  { ilustracion: "africa", gesto: "explicar", clave: ["África", "frenado"] },
  { ilustracion: "paracaidas", gesto: "alarma", clave: ["7", "paracaídas."] },
  { ilustracion: "volga", gesto: "senalar", clave: ["Volga,", "campesina", "nieta."] },
  { ilustracion: "minutos", gesto: "contar", clave: ["108", "minutos."] },
  { ilustracion: "secreto", gesto: "negar", clave: ["ocultó", "dentro"] },
  { ilustracion: "final", gesto: "saludar", clave: ["primero?", "Comenta."] },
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
