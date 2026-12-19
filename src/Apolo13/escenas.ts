// «Apolo 13: la nave que explotó camino de la Luna… y volvió» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA, Apollo 13 Mission Report): lanzada el 11 de abril de 1970 (Lovell, Swigert, Haise); el 13 de abril, a unos
// 321.000 km de la Tierra, estalló el tanque de oxígeno n.º 2 del módulo de servicio; «Houston, we've had a problem»
// (Swigert); el módulo de mando perdía oxígeno y electricidad; el LM Aquarius, previsto para 2 personas ~45 h, mantuvo
// a 3 unas 90 h; los filtros de hidróxido de litio del módulo de mando eran cuadrados y los del LM redondos: adaptador
// con cinta americana, bolsas de plástico y cartón; la cabina bajó a ~3-4 °C; rodearon la Luna (retorno libre);
// el apagón de radio de la reentrada duró ~6 min, más de lo previsto; amerizaje el 17 de abril en el Pacífico.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "tripulacion" | "problema" | "muerta" | "salvavidas" | "aguantar" | "co2" | "filtros" | "adaptador" | "frio" | "reentrada" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "tripulacion", gesto: "presentar", clave: ["1970,", "Lovell,", "Luna."] },
  { ilustracion: "problema", gesto: "alarma", clave: ["Houston,", "problema."] },
  { ilustracion: "muerta", gesto: "negar", clave: ["oxígeno", "electricidad,", "muerta."] },
  { ilustracion: "salvavidas", gesto: "senalar", clave: ["módulo", "salvavidas."] },
  { ilustracion: "aguantar", gesto: "contar", clave: ["dos", "tres", "cuatro."] },
  { ilustracion: "co2", gesto: "alarma", clave: ["dióxido", "carbono,"] },
  { ilustracion: "filtros", gesto: "explicar", clave: ["cuadrados,", "redondos."] },
  { ilustracion: "adaptador", gesto: "presentar", clave: ["cinta", "adaptador.", "funcionó."] },
  { ilustracion: "frio", gesto: "cruzar", clave: ["frío", "cero,", "Luna"] },
  { ilustracion: "reentrada", gesto: "alarma", clave: ["atmósfera,", "silencio", "voz."] },
  { ilustracion: "final", gesto: "saludar", clave: ["A:", "B:", "Comenta"] },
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
