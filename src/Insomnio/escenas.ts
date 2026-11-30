// "¿Qué le pasa a tu cuerpo si pasas 11 días sin dormir?" — tiempos de scripts/alinear_voz.py → tiempos.json (voz de Gerardo, ElevenLabs).
// Datos: ~24 h despierto ≈ 0,10 % de alcohol en sangre en rendimiento (Dawson y Reid, Nature 1997); microsueños;
// limpieza glinfática durante el sueño (Xie et al., Science 2013); grelina/leptina; células NK (Irwin 1994).
// Randy Gardner, 17 años, 28-12-1963 → 8-1-1964, 264 h (feria de ciencias); al acabar durmió ~14 h. Guinness retiró el récord.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "bebido"
  | "microsueno"
  | "basura"
  | "defensas"
  | "alucina"
  | "randy"
  | "horas"
  | "guinness"
  | "mito1"
  | "mito2"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "bebido", gesto: "explicar", clave: ["día", "bebido."] },
  { ilustracion: "microsueno", gesto: "alarma", clave: ["microsueños:", "segundos", "abiertos."] },
  { ilustracion: "basura", gesto: "explicar", clave: ["limpia", "basura"] },
  { ilustracion: "defensas", gesto: "contar", clave: ["defensas", "dulce."] },
  { ilustracion: "alucina", gesto: "alarma", clave: ["tercer", "alucinaciones."] },
  { ilustracion: "randy", gesto: "presentar", clave: ["Randy", "Gardner,", "11"], enfasis: { palabra: "11", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "horas", gesto: "explicar", clave: ["dificultad", "14", "horas"] },
  { ilustracion: "guinness", gesto: "negar", clave: ["peligroso", "Guinness"] },
  { ilustracion: "mito1", gesto: "negar", clave: ["café", "Falso:", "horas."] },
  { ilustracion: "mito2", gesto: "negar", clave: ["semana", "Falso:", "parte."] },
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
