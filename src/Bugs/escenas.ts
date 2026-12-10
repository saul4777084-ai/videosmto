// «Errores que se volvieron leyenda» (videojuegos) — voz de Gerardo (ElevenLabs), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos: Space Invaders (1978): el hardware iba más rápido con menos marcianos; Tomohiro Nishikado lo dejó como dificultad.
// Street Fighter II (1991): cancelar animaciones encadenaba golpes; Capcom lo creyó demasiado difícil de usar y lo dejó → combos.
// GTA (DMA Design, «Race'n'Chase»): un fallo volvía agresiva a la policía; lo dejaron y la persecución fue el núcleo del juego.
// Minecraft: Notch cambió alto y largo al modelar un cerdo → el Creeper.
// World of Warcraft (sept. 2005): el «Corrupted Blood» de Hakkar salió de Zul'Gurub con las mascotas; estudiado por
// epidemiólogos (Lofgren y Fefferman, The Lancet Infectious Diseases, 2007).
// «Gandhi nuclear» en Civilization: Sid Meier (memorias, 2020) y Brian Reynolds dicen que ese fallo nunca existió.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "invaders" | "rapido" | "golpes" | "combos" | "gta" | "persecucion" | "cerdo" | "creeper" | "plaga" | "ciencia" | "gandhi" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "invaders", gesto: "explicar", clave: ["lenta", "marcianos"] },
  { ilustracion: "rapido", gesto: "senalar", clave: ["rápido.", "reto."] },
  { ilustracion: "golpes", gesto: "explicar", clave: ["encadenar", "golpes", "defenderse."] },
  { ilustracion: "combos", gesto: "senalar", clave: ["difícil", "combos."], enfasis: { palabra: "combos.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "gta", gesto: "alarma", clave: ["policía", "embistiera"] },
  { ilustracion: "persecucion", gesto: "explicar", clave: ["divertido", "persecuciones"] },
  { ilustracion: "cerdo", gesto: "explicar", clave: ["cerdo,", "alto", "largo."] },
  { ilustracion: "creeper", gesto: "senalar", clave: ["verde,", "Creeper."], enfasis: { palabra: "Creeper.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "plaga", gesto: "alarma", clave: ["hechizo", "ciudades", "miles"] },
  { ilustracion: "ciencia", gesto: "explicar", clave: ["epidemia", "científicos."] },
  { ilustracion: "gandhi", gesto: "negar", clave: ["Gandhi", "nucleares", "nunca"], enfasis: { palabra: "nunca", x: 50, y: 50, zoom: 1.12 } },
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
        if (palabras[k] === buscada && ++vistos === n) return Math.round((e.tiempos?.[k] ?? 0) * 30);
      }
      throw new Error(`"${palabra}" no está en: ${e.texto}`);
    };
    return [e.ilustracion, { dur: framesDe(e.segundos), en }];
  }),
) as Record<Ilustracion, Escenario>;
