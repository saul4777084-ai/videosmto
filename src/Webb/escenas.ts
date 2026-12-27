// «James Webb: el telescopio de 10.000 millones que viajó plegado como un origami» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA/ESA/STScI): coste ~10.000 millones de dólares; lanzado el 25 de diciembre de 2021 en un Ariane 5 desde
// Kurú (Guayana Francesa); viajó plegado y se desplegó en el espacio (344 «puntos únicos de fallo»); espejo primario de
// 6,5 m con 18 segmentos hexagonales de berilio recubiertos de oro; parasol de 5 capas de kapton del tamaño de una pista
// de tenis (~21 × 14 m); lado del Sol ~85 °C y lado frío ~−233 °C; orbita el punto L2, a ~1,5 millones de km (casi 4
// veces la distancia a la Luna, ~384.000 km); observa en infrarrojo; primera imagen (11-7-2022, cúmulo SMACS 0723): un
// trozo de cielo como un grano de arena sostenido con el brazo estirado, lleno de miles de galaxias; ha visto galaxias
// cuya luz salió hace más de 13.000 millones de años (JADES-GS-z14-0, ~290 millones de años tras el Big Bang).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "despegue" | "origami" | "despliegue" | "espejo" | "parasol" | "temperatura" | "l2" | "infrarrojo" | "primera" | "antiguas" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "despegue", gesto: "explicar", clave: ["Webb.", "2021", "Guayana"] },
  { ilustracion: "origami", gesto: "explicar", clave: ["plegado", "origami"] },
  { ilustracion: "despliegue", gesto: "contar", clave: ["solo,", "344"] },
  { ilustracion: "espejo", gesto: "senalar", clave: ["seis", "18", "oro."] },
  { ilustracion: "parasol", gesto: "presentar", clave: ["cinco", "tenis."] },
  { ilustracion: "temperatura", gesto: "alarma", clave: ["80", "233"] },
  { ilustracion: "l2", gesto: "senalar", clave: ["millón", "cuatro", "Luna."] },
  { ilustracion: "infrarrojo", gesto: "explicar", clave: ["infrarroja:", "calor"] },
  { ilustracion: "primera", gesto: "contar", clave: ["arena,", "miles"] },
  { ilustracion: "antiguas", gesto: "presentar", clave: ["13.000", "Bang."] },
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
