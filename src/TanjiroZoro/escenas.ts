// «Tanjiro vs Zoro» — mismo formato que «Zenitsu vs Kizaru»: presentación, 3 problemas, su mejor carta y veredicto.
// Voz de Gerardo (ElevenLabs), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos: Tanjiro (Kimetsu no Yaiba) usa la Respiración del Agua, tiene un olfato que huele el «hilo de la apertura», tardó
// año y medio en partir la roca de Urokodaki, y su herrero Haganezuka lo persigue con un cuchillo por romper espadas; luego
// usa la Danza del Dios del Fuego y alcanza el Mundo Transparente. Zoro (One Piece) usa el Santoryu, corta acero desde
// Alabasta, recubre sus espadas de haki y le dejó una cicatriz a Kaido en Onigashima.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "tanjiro" | "zoro" | "tres" | "fuerza" | "espadas" | "herrero" | "haki" | "carta" | "kaido" | "veredicto" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["Tanjiro", "Zoro:", "gana?"] },
  { ilustracion: "tanjiro", gesto: "senalar", clave: ["Tanjiro:", "Agua", "olfato"] },
  { ilustracion: "zoro", gesto: "presentar", clave: ["Zoro:", "tres", "mundo."] },
  { ilustracion: "tres", gesto: "contar", clave: ["tres", "problemas."] },
  { ilustracion: "fuerza", gesto: "explicar", clave: ["fuerza.", "roca.", "papel."] },
  { ilustracion: "espadas", gesto: "contar", clave: ["espadas.", "Santoryu,", "boca,"], enfasis: { palabra: "boca,", x: 58, y: 40, zoom: 1.15 } },
  { ilustracion: "herrero", gesto: "alarma", clave: ["rompe", "herrero", "cuchillo."] },
  { ilustracion: "haki", gesto: "explicar", clave: ["haki.", "endurece", "partirse"] },
  { ilustracion: "carta", gesto: "senalar", clave: ["Fuego", "Transparente,", "músculos"] },
  { ilustracion: "kaido", gesto: "alarma", clave: ["cicatriz", "Kaido,", "herir."], enfasis: { palabra: "cicatriz", x: 50, y: 45, zoom: 1.12 } },
  { ilustracion: "veredicto", gesto: "presentar", clave: ["Veredicto:", "Zoro.", "mundo."], enfasis: { palabra: "Zoro.", x: 50, y: 45, zoom: 1.1 } },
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
