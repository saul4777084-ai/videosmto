// «El Muro de Berlín» — mapa realista (satélite Sentinel-2) con un poco más de brillo, sin avatar, voz de Gerardo.
// Centrado en el mapa (zonas de ocupación, sectores, corredores aéreos, trazado del muro); casi sin dibujos.
// Datos: 4 zonas en 1945; bloqueo de Berlín jun. 1948 – may. 1949 (~277.000 vuelos); RFA y RDA en 1949;
// ~3 millones de huidos 1949-1961; 13/8/1961 alambrada; muro de ~155 km alrededor de Berlín Occidental;
// al menos 140 muertos (estudio del Centro de Historia Contemporánea de Potsdam); cayó el 9/11/1989; reunificación 3/10/1990.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "zonas"
  | "aliados"
  | "sectores"
  | "bloqueo"
  | "puente"
  | "dospaises"
  | "huida"
  | "agosto"
  | "muro"
  | "victimas"
  | "caida"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "zonas", gesto: "presentar", clave: ["1945,", "Alemania", "4", "zonas."] },
  { ilustracion: "aliados", gesto: "explicar", clave: ["Estados", "Reino", "Francia", "Soviética"] },
  { ilustracion: "sectores", gesto: "senalar", clave: ["Berlín", "soviética...", "4", "sectores."] },
  { ilustracion: "bloqueo", gesto: "negar", clave: ["1948,", "Stalin", "carreteras", "tren"] },
  { ilustracion: "puente", gesto: "explicar", clave: ["puente", "aéreo:", "270.000", "11"], enfasis: { palabra: "270.000", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "dospaises", gesto: "presentar", clave: ["1949", "dos", "Occidental", "Este."] },
  { ilustracion: "huida", gesto: "contar", clave: ["3", "millones", "huyeron", "Berlín."] },
  { ilustracion: "agosto", gesto: "alarma", clave: ["13", "agosto", "noche,", "alambre"] },
  { ilustracion: "muro", gesto: "explicar", clave: ["muro", "155", "kilómetros", "Occidental."] },
  { ilustracion: "victimas", gesto: "negar", clave: ["28", "140", "murieron"] },
  { ilustracion: "caida", gesto: "presentar", clave: ["9", "1989", "cayó...", "1990", "solo"], enfasis: { palabra: "cayó...", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "final", gesto: "saludar", clave: ["frontera", "Comenta."] },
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
