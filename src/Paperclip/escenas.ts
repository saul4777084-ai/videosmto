// «Operación Paperclip» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: Wernher von Braun (partido nazi 1937, SS 1940, Sturmbannführer en 1943) dirigía el V-2 en Peenemünde.
// El 20-6-1944 el V-2 MW 18014 llegó a unos 176 km: primer objeto humano en el espacio. Se lanzaron más de 3.000
// V-2 (Londres, Amberes, París, Lieja…); sus ataques mataron a unas 9.000 personas, y unos 12.000 prisioneros
// murieron fabricándolos en Mittelwerk (túneles del monte Kohnstein, Nordhausen; campo de Mittelbau-Dora).
// El 2-5-1945 von Braun se entregó al ejército de EE. UU. en Reutte (Austria). Operación Paperclip: más de 1.600
// científicos alemanes llevados a EE. UU., con expedientes «limpiados». Operación Osoaviajim (22-10-1946): la URSS se
// llevó en una noche a más de 2.000 especialistas. Huntsville (Alabama): Marshall Space Flight Center, Saturno V.
// 16-7-1969: el Saturno V lanza el Apolo 11 desde el Centro Kennedy (Florida).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "peenemunde"
  | "espacio"
  | "londres"
  | "tunel"
  | "muertos"
  | "rendicion"
  | "paperclip"
  | "borrar"
  | "sovieticos"
  | "huntsville"
  | "luna"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "peenemunde", gesto: "senalar", clave: ["Wernher", "Braun,", "V-2", "Peenemünde,"] },
  { ilustracion: "espacio", gesto: "senalar", clave: ["1944,", "primer", "espacio."] },
  { ilustracion: "londres", gesto: "alarma", clave: ["arma:", "3.000", "Londres,", "Amberes"] },
  { ilustracion: "tunel", gesto: "explicar", clave: ["túneles", "montaña,", "Nordhausen,", "prisioneros"] },
  { ilustracion: "muertos", gesto: "alarma", clave: ["12.000", "murieron", "víctimas"] },
  { ilustracion: "rendicion", gesto: "explicar", clave: ["mayo", "1945,", "entregaron", "Unidos."] },
  { ilustracion: "paperclip", gesto: "senalar", clave: ["Operación", "Paperclip,", "secreto", "1.600"] },
  { ilustracion: "borrar", gesto: "negar", clave: ["borraron", "nazi", "expedientes"] },
  { ilustracion: "sovieticos", gesto: "explicar", clave: ["Soviética", "noche", "2.000", "especialistas"] },
  { ilustracion: "huntsville", gesto: "senalar", clave: ["Huntsville,", "Alabama,", "Saturno", "V."] },
  { ilustracion: "luna", gesto: "presentar", clave: ["1969,", "Florida", "Apolo", "Luna."] },
  { ilustracion: "final", gesto: "saludar", clave: ["héroe", "criminal", "Comenta."] },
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
