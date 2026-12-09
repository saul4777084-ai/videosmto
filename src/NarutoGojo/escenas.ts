// «Naruto vs Gojo» — mismo formato que «Tanjiro vs Zoro»: presentación, 3 problemas, su mejor carta y veredicto.
// Voz de Gerardo (ElevenLabs, acelerada ×1,07), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos: Naruto (Naruto Shippuden/Boruto) lleva a Kurama, hace clones de sombra, suspendió tres veces el examen de la
// academia (que era de clones) y su Modo Barión consume la vida del rival. Gojo (Jujutsu Kaisen) tiene los Seis Ojos,
// el Infinito, la expansión de dominio Vacío Infinito y el Púrpura (azul + rojo).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "naruto" | "gojo" | "tres" | "infinito" | "vacio" | "academia" | "purpura" | "carta" | "seisojos" | "veredicto" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["Naruto", "Gojo:", "gana?"] },
  { ilustracion: "naruto", gesto: "senalar", clave: ["Naruto:", "zorro", "clones"] },
  { ilustracion: "gojo", gesto: "presentar", clave: ["Gojo:", "Infinito,", "fuerte."] },
  { ilustracion: "tres", gesto: "contar", clave: ["tres", "problemas."] },
  { ilustracion: "infinito", gesto: "explicar", clave: ["Infinito.", "frena", "tocarlo."] },
  { ilustracion: "vacio", gesto: "alarma", clave: ["Vacío", "dominio", "paralizado."], enfasis: { palabra: "paralizado.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "academia", gesto: "negar", clave: ["suspendió", "clones.", "miles."] },
  { ilustracion: "purpura", gesto: "alarma", clave: ["Púrpura.", "azul", "borra"], enfasis: { palabra: "borra", x: 50, y: 45, zoom: 1.12 } },
  { ilustracion: "carta", gesto: "senalar", clave: ["Barión:", "vida", "tocarlo,"] },
  { ilustracion: "seisojos", gesto: "explicar", clave: ["Seis", "energía", "clones."] },
  { ilustracion: "veredicto", gesto: "presentar", clave: ["Veredicto:", "Gojo.", "tocar."], enfasis: { palabra: "Gojo.", x: 50, y: 45, zoom: 1.1 } },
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
