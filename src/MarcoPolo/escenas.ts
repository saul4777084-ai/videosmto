// "El viaje de Marco Polo" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: sale de Venecia en 1271 con 17 años, con su padre Niccolò y su tío Maffeo; Acre; Persia (Tabriz, Ormuz) y vuelta
// al norte por Balj y el Pamir; cuenca del Tarim y desierto (Lop/Gobi) por la Ruta de la Seda; llega a Shangdu hacia 1275
// (unos 3,5 años); enviado de Kublai Kan; papel moneda y «piedras negras que arden» (carbón); vuelve por mar en 1292
// escoltando a la princesa Kököchin hasta el Iljanato; llega a Venecia en 1295; preso en Génova (1298) dicta el libro a
// Rustichello de Pisa; Colón tuvo un ejemplar anotado. Rutas aproximadas.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "marco"
  | "acre"
  | "persia"
  | "gobi"
  | "kublai"
  | "enviado"
  | "maravillas"
  | "vuelta"
  | "venecia"
  | "genova"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "marco", gesto: "presentar", clave: ["Marco", "Polo,", "1271"] },
  { ilustracion: "acre", gesto: "senalar", clave: ["Mediterráneo", "Acre,"] },
  { ilustracion: "persia", gesto: "senalar", clave: ["Persia", "Pamir,", "techo"] },
  { ilustracion: "gobi", gesto: "explicar", clave: ["Gobi", "Seda."] },
  { ilustracion: "kublai", gesto: "presentar", clave: ["Tres", "Kublai", "Kan."], enfasis: { palabra: "Kublai", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "enviado", gesto: "explicar", clave: ["enviado", "China."] },
  { ilustracion: "maravillas", gesto: "alarma", clave: ["billetes", "papel", "piedras", "negras"] },
  { ilustracion: "vuelta", gesto: "senalar", clave: ["1292", "mar,", "princesa"] },
  { ilustracion: "venecia", gesto: "negar", clave: ["Venecia", "1295,", "reconoció."] },
  { ilustracion: "genova", gesto: "leer", clave: ["Génova,", "libro", "Colón."] },
  { ilustracion: "final", gesto: "saludar", clave: ["viaje", "Comenta."] },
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
