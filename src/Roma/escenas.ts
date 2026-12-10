// "El Imperio romano" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: «Gerardo - Cool Latin American voice» (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: fundación legendaria por Rómulo en 753 a. C.; hacia 264 a. C. Roma domina la península al sur del Po;
// tres guerras púnicas (264–146 a. C.), Cartago destruida en 146 a. C.; Hispania: desembarco en Ampurias (218 a. C.)
// hasta el fin de las guerras cántabras (19 a. C.); César conquista la Galia (58–50 a. C.) y es asesinado en 44 a. C.;
// Augusto anexiona Egipto (30 a. C.) y es primer emperador (27 a. C.); máximo con Trajano en 117 d. C. (~5 millones de km²);
// más de 80.000 km de calzadas empedradas; división tras la muerte de Teodosio (395); caída de Occidente (476) y de
// Constantinopla (1453). Fronteras por etapas aproximadas (recortadas con la costa real).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "fundacion"
  | "italia"
  | "cartago"
  | "punicas"
  | "hispania"
  | "cesar"
  | "augusto"
  | "mare"
  | "trajano"
  | "calzadas"
  | "division"
  | "caida"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "fundacion", gesto: "senalar", clave: ["Rómulo", "753"] },
  { ilustracion: "italia", gesto: "explicar", clave: ["siglos", "Italia."] },
  { ilustracion: "cartago", gesto: "alarma", clave: ["Cartago,", "potencia"] },
  { ilustracion: "punicas", gesto: "contar", clave: ["146", "arrasó"] },
  { ilustracion: "hispania", gesto: "explicar", clave: ["Hispania", "200"] },
  { ilustracion: "cesar", gesto: "senalar", clave: ["César", "Galia", "asesinaron."] },
  { ilustracion: "augusto", gesto: "presentar", clave: ["Augusto,", "Egipto", "emperador."] },
  { ilustracion: "mare", gesto: "presentar", clave: ["lago", "Mare", "Nostrum,"] },
  { ilustracion: "trajano", gesto: "alarma", clave: ["117,", "Trajano,", "millones"], enfasis: { palabra: "máximo:", x: 50, y: 50, zoom: 1.1 } },
  { ilustracion: "calzadas", gesto: "explicar", clave: ["80.000", "calzadas"] },
  { ilustracion: "division", gesto: "explicar", clave: ["395", "Occidente", "Oriente."] },
  { ilustracion: "caida", gesto: "negar", clave: ["476,", "1453."] },
  { ilustracion: "final", gesto: "saludar", clave: ["imperio", "Comenta."] },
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
