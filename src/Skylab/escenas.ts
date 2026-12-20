// «Skylab» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: Skylab (77 t) lanzada el 14-5-1973 desde el Centro Espacial Kennedy (Florida); 3 tripulaciones (1973-74);
// la actividad solar alta frenó su órbita (inclinación 50°); reentró el 11-7-1979 sobre el océano Índico y sus restos
// cayeron en Australia Occidental, cerca de Esperance (Balladonia, Rawlinna). Esperance multó a la NASA con 400 $
// por tirar basura; el San Francisco Examiner ofreció 10.000 $ y los ganó Stan Thornton (17 años); la multa la pagó
// en 2009 Scott Barley, de Highway Radio (Barstow, California), con dinero de sus oyentes.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "lanzamiento"
  | "tripulaciones"
  | "sol"
  | "orbita"
  | "reentrada"
  | "australia"
  | "multa"
  | "periodico"
  | "chico"
  | "radio"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "lanzamiento", gesto: "senalar", clave: ["Skylab:", "primera", "Florida", "1973."] },
  { ilustracion: "tripulaciones", gesto: "contar", clave: ["Tres", "vacía", "bajando"] },
  { ilustracion: "sol", gesto: "alarma", clave: ["Sol", "atmósfera", "NASA", "salvarla."] },
  { ilustracion: "orbita", gesto: "explicar", clave: ["órbita", "mundo", "cielo."] },
  { ilustracion: "reentrada", gesto: "senalar", clave: ["11", "julio", "1979", "Índico."] },
  { ilustracion: "australia", gesto: "alarma", clave: ["romperse...", "Australia,", "Esperance."], enfasis: { palabra: "Australia,", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "multa", gesto: "explicar", clave: ["heridos,", "400", "basura."] },
  { ilustracion: "periodico", gesto: "presentar", clave: ["San", "Francisco", "10.000", "trozo."] },
  { ilustracion: "chico", gesto: "senalar", clave: ["Esperance", "17", "Pacífico"] },
  { ilustracion: "radio", gesto: "explicar", clave: ["multa?", "2009", "radio", "California"] },
  { ilustracion: "final", gesto: "saludar", clave: ["trozo", "jardín?", "Comenta."] },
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
