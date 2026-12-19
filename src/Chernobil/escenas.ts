// «Chernóbil» — mapa realista (satélite Sentinel-2) con un poco más de brillo (brillo={1.12}), sin avatar, voz de Gerardo.
// El usuario pidió centrarse en el mapa y poner objetos solo cuando hagan falta.
// Datos: explosión del reactor 4 el 26/4/1986 a la 1:23 durante una prueba; el grafito ardió ~10 días; Pripiat
// (~49.000 hab.) a 3 km, evacuada 36 h después; la radiación se detectó en Forsmark (Suecia) el 28/4; ~600.000
// liquidadores; sarcófago (nov. 1986) y Nuevo Confinamiento Seguro (2016); zona de exclusión de ~2.600 km².
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "central"
  | "prueba"
  | "explosion"
  | "fuego"
  | "pripiat"
  | "evacuacion"
  | "nube"
  | "suecia"
  | "liquidadores"
  | "sarcofago"
  | "zona"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "central", gesto: "presentar", clave: ["Chernóbil,", "Soviética,", "100", "Kiev."] },
  { ilustracion: "prueba", gesto: "senalar", clave: ["26", "1986,", "1", "23", "prueba"] },
  { ilustracion: "explosion", gesto: "alarma", clave: ["mal:", "4", "explotó", "tapa"], enfasis: { palabra: "explotó", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "fuego", gesto: "alarma", clave: ["grafito", "10", "días,", "radiactivo"] },
  { ilustracion: "pripiat", gesto: "senalar", clave: ["Pripiat,", "49.000", "3", "kilómetros."] },
  { ilustracion: "evacuacion", gesto: "negar", clave: ["evacuaron", "36", "horas", "3", "nunca"] },
  { ilustracion: "nube", gesto: "explicar", clave: ["viento", "nube", "Bielorrusia,", "Escandinavia", "Europa."] },
  { ilustracion: "suecia", gesto: "alarma", clave: ["alarma", "Moscú:", "Suecia,", "1.000"] },
  { ilustracion: "liquidadores", gesto: "contar", clave: ["600.000", "liquidadores", "protección."] },
  { ilustracion: "sarcofago", gesto: "explicar", clave: ["sarcófago", "hormigón,", "2016", "arco"] },
  { ilustracion: "zona", gesto: "negar", clave: ["2.600", "kilómetros", "exclusión."] },
  { ilustracion: "final", gesto: "saludar", clave: ["desastre", "Comenta."] },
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
