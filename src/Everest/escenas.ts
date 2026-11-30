// "¿Qué le pasa a tu cuerpo si subes al Everest sin oxígeno?" — tiempos de scripts/alinear_voz.py → tiempos.json (voz de Gerardo, ElevenLabs).
// Datos: cima 8.849 m, presión ≈ 1/3 de la del nivel del mar; zona de la muerte > 8.000 m; SpO2 puede bajar de ~98 % a < 70 %;
// policitemia (sangre espesa, trombos); edema cerebral (HACE) y pulmonar (HAPE); el agua hierve a ~70 °C.
// Messner y Habeler, 8-5-1978, primera ascensión sin oxígeno; Messner, agosto de 1980, solo y sin oxígeno.
// Adaptación tibetana/sherpa (EPAS1). Tratamiento del mal de altura grave: descender.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "aire"
  | "muerte"
  | "sangre"
  | "espesa"
  | "cerebro"
  | "pulmones"
  | "hambre"
  | "messner"
  | "solo"
  | "sherpas"
  | "mito1"
  | "mito2"
  | "bajar"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "aire", gesto: "explicar", clave: ["8.849", "tercio", "oxígeno"] },
  { ilustracion: "muerte", gesto: "alarma", clave: ["8.000", "muerte:", "aguanta."] },
  { ilustracion: "sangre", gesto: "explicar", clave: ["98", "70", "corazón"] },
  { ilustracion: "espesa", gesto: "explicar", clave: ["glóbulos", "espesa,", "trombos."] },
  { ilustracion: "cerebro", gesto: "alarma", clave: ["hincha:", "cabeza,", "borracho."] },
  { ilustracion: "pulmones", gesto: "cruzar", clave: ["pulmones", "encharcan:", "burbujas."] },
  { ilustracion: "hambre", gesto: "contar", clave: ["hambre,", "fatal", "70"] },
  { ilustracion: "messner", gesto: "presentar", clave: ["Messner", "Habeler", "imposible."], enfasis: { palabra: "imposible.", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "solo", gesto: "senalar", clave: ["Messner", "solo."], enfasis: { palabra: "solo.", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "sherpas", gesto: "explicar", clave: ["sherpas", "miles", "oxígeno."] },
  { ilustracion: "mito1", gesto: "negar", clave: ["forma,", "Falso:", "atletas."] },
  { ilustracion: "mito2", gesto: "negar", clave: ["tirón.", "Falso:", "semanas"] },
  { ilustracion: "bajar", gesto: "senalar", clave: ["remedio", "bajar"] },
  { ilustracion: "final", gesto: "presentar", clave: ["A:", "B:", "Comenta"] },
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
        if (palabras[k] === buscada && ++vistos === n) return Math.round((e.tiempos?.[k] ?? 0) * 30);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
