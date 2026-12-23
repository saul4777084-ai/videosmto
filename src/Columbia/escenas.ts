// «Columbia» — mapa de Napoleón (dibujo, plano), sin avatar.
// Datos (informe CAIB, 2003): lanzamiento 16-ene-2003 desde el Centro Espacial Kennedy (STS-107); a los 81,7 s
// un trozo de espuma del tanque externo golpeó el borde de ataque del ala izquierda (panel RCC 8); los ingenieros
// lo vieron en vídeo pero se consideró sin riesgo; reentrada el 1-feb-2003 sobre el Pacífico (~27.000 km/h);
// desprendimientos vistos sobre California; trayectoria por Nevada, Utah, Arizona, Nuevo México y Texas; pérdida
// de señal a ~61 km de altura sobre Texas; 7 astronautas; a 16 minutos de aterrizar en Florida; más de 25.000
// personas en la búsqueda, más de 84.000 piezas en Texas y Luisiana; los gusanos C. elegans del experimento sobrevivieron.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "despegue"
  | "espuma"
  | "nasa"
  | "reentrada"
  | "california"
  | "calor"
  | "ruta"
  | "texas"
  | "aterrizar"
  | "busqueda"
  | "gusanos"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: {
  ilustracion: Ilustracion;
  gesto: Gesto;
  clave: string[];
  sinSubtitulos?: boolean;
  enfasis?: Clave;
}[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "despegue", gesto: "explicar", clave: ["16", "Florida."] },
  {
    ilustracion: "espuma",
    gesto: "alarma",
    clave: ["81", "espuma", "agujero."],
  },
  { ilustracion: "nasa", gesto: "negar", clave: ["vídeo,", "grave."] },
  {
    ilustracion: "reentrada",
    gesto: "explicar",
    clave: ["Pacífico", "27.000"],
  },
  {
    ilustracion: "california",
    gesto: "senalar",
    clave: ["California,", "trozos"],
  },
  { ilustracion: "calor", gesto: "alarma", clave: ["1.500", "derritió"] },
  {
    ilustracion: "ruta",
    gesto: "senalar",
    clave: ["Nevada,", "Utah,", "Arizona", "México..."],
  },
  {
    ilustracion: "texas",
    gesto: "alarma",
    clave: ["Texas,", "60", "pedazos.", "7"],
  },
  { ilustracion: "aterrizar", gesto: "explicar", clave: ["16", "minutos"] },
  { ilustracion: "busqueda", gesto: "explicar", clave: ["25.000", "84.000"] },
  { ilustracion: "gusanos", gesto: "presentar", clave: ["gusanos", "vivos."] },
  { ilustracion: "final", gesto: "saludar", clave: ["historia?", "Comenta."] },
];
function enfasisDe(
  texto: string,
  tiempos: number[],
  c?: Clave,
): Enfasis | undefined {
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
        if (palabras[k] === buscada && ++vistos === n)
          return Math.min(
            Math.round((e.tiempos?.[k] ?? 0) * 30),
            framesDe(e.segundos) - 14,
          );
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
