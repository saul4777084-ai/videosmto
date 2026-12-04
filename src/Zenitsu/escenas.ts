// «Zenitsu vs Kizaru» — mismo formato que el vídeo de referencia (Killua vs Enel): presentación, 3 problemas y veredicto.
// Voz de Gerardo (ElevenLabs), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos: Zenitsu (Kimetsu no Yaiba) usa la Respiración del Trueno, primera postura, y creó la séptima, «Dios del Trueno
// Llameante» (Honoikazuchi no Kami). Kizaru (One Piece), almirante, comió la Pika Pika no Mi (logia de luz); a una logia
// solo la golpea quien tiene haki.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "zenitsu" | "kizaru" | "tres" | "velocidad" | "patada" | "cortar" | "haki" | "aguantar" | "carta" | "veredicto" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["Zenitsu", "Kizaru:", "gana?"] },
  { ilustracion: "zenitsu", gesto: "senalar", clave: ["Zenitsu:", "Trueno", "parpadeo."] },
  { ilustracion: "kizaru", gesto: "presentar", clave: ["Kizaru,", "Pika", "luz."] },
  { ilustracion: "tres", gesto: "contar", clave: ["tres", "problemas."] },
  { ilustracion: "velocidad", gesto: "explicar", clave: ["velocidad.", "luz", "universo."] },
  { ilustracion: "patada", gesto: "alarma", clave: ["primero,", "meteorito."], enfasis: { palabra: "meteorito.", x: 50, y: 62, zoom: 1.15 } },
  { ilustracion: "cortar", gesto: "explicar", clave: ["cortarlo.", "logia:", "humo."] },
  { ilustracion: "haki", gesto: "negar", clave: ["haki,", "no"] },
  { ilustracion: "aguantar", gesto: "alarma", clave: ["aguantar.", "piernas,", "cansarse."] },
  { ilustracion: "carta", gesto: "senalar", clave: ["séptimo", "Llameante,", "atraviesa"] },
  { ilustracion: "veredicto", gesto: "presentar", clave: ["Veredicto:", "Kizaru.", "luz."], enfasis: { palabra: "Kizaru.", x: 50, y: 45, zoom: 1.1 } },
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
  enfasis: enfasisDe(fr.texto, fr.tiempos, ESCENA[i].enfasis),
}));

export const DURACION_TOTAL = Math.ceil(alineado.duracion * 30);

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
