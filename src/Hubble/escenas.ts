// «El Hubble: el telescopio de 1.500 millones que salió miope» — en 3D (Mundo3D), avatar abajo a la derecha.
// Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos (NASA/ESA): lanzado el 24/4/1990 en el transbordador Discovery (STS-31); coste de ~1.500 millones de dólares;
// 13,2 m de largo (como un autobús) y ~11 t; espejo primario de 2,4 m pulido con un error de forma de ~2,2 micras en
// los bordes (aberración esférica, ~1/50 del grosor de un pelo); causa: un corrector nulo mal montado, con una lente
// desplazada ~1,3 mm; fue objeto de burlas, incluida una película («Agárralo como puedas 2½», 1991); en diciembre de
// 1993 la misión STS-61 (Endeavour, 7 astronautas, 5 paseos espaciales) instaló COSTAR («las gafas») y la cámara
// WFPC2; el Campo Profundo del Hubble (1995) mostró unas 3.000 galaxias en un trozo de cielo que parecía vacío;
// en 2026 lleva más de 35 años en órbita y ayudó a fijar la edad del universo en ~13.800 millones de años.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "lanzamiento" | "borrosas" | "espejo" | "micras" | "culpa" | "burla" | "gafas" | "nitidas" | "campo" | "edad" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "lanzamiento", gesto: "explicar", clave: ["Hubble,", "autobús,", "Discovery."] },
  { ilustracion: "borrosas", gesto: "alarma", clave: ["helado:", "borrosas."] },
  { ilustracion: "espejo", gesto: "explicar", clave: ["2,4", "bordes."] },
  { ilustracion: "micras", gesto: "contar", clave: ["2", "pelo."] },
  { ilustracion: "culpa", gesto: "senalar", clave: ["máquina", "1,3"] },
  { ilustracion: "burla", gesto: "negar", clave: ["hazmerreír", "cine."] },
  { ilustracion: "gafas", gesto: "presentar", clave: ["siete", "gafas."] },
  { ilustracion: "nitidas", gesto: "senalar", clave: ["cinco", "boca"] },
  { ilustracion: "campo", gesto: "explicar", clave: ["vacío…", "3.000"] },
  { ilustracion: "edad", gesto: "contar", clave: ["35", "13.800"] },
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
