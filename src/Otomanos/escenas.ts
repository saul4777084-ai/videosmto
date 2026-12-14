// "El Imperio otomano" — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra». Sin avatar.
// Voz: es-MX-JorgeNeural (edge-tts, gratis; no quedaban créditos de ElevenLabs para dos voces).
// Datos: Osmán I funda el beylik hacia 1299 (Söğüt/Bursa); «otomano» viene de Osmán (Uthman); paso a Europa en 1354
// (Galípoli) y Balcanes (Kosovo, 1389); Mehmed II toma Constantinopla en 1453 y la hace capital; Selim I conquista Siria
// y Egipto (1516–1517) y el jerifato de La Meca se somete; Solimán el Magnífico: Mohács (1526) y primer sitio de Viena
// (1529); Lepanto (1571); segundo sitio de Viena (1683) y declive; máximo hacia 1683, unos 5,2 millones de km²;
// derrota en la Primera Guerra Mundial; abolición del sultanato (1-11-1922) y República de Turquía (29-10-1923).
// Territorios por etapas aproximados (recortados con la costa real).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "osman"
  | "nombre"
  | "balcanes"
  | "constantinopla"
  | "estambul"
  | "selim"
  | "viena"
  | "lepanto"
  | "viena2"
  | "maximo"
  | "guerra"
  | "turquia"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "osman", gesto: "senalar", clave: ["1299,", "Osmán", "Anatolia."] },
  { ilustracion: "nombre", gesto: "explicar", clave: ["nombre", "otomano."] },
  { ilustracion: "balcanes", gesto: "senalar", clave: ["Europa", "Balcanes."] },
  { ilustracion: "constantinopla", gesto: "alarma", clave: ["1453,", "Mehmed", "Constantinopla."], enfasis: { palabra: "Constantinopla.", x: 50, y: 52, zoom: 1.1 } },
  { ilustracion: "estambul", gesto: "presentar", clave: ["capital:", "Estambul."] },
  { ilustracion: "selim", gesto: "contar", clave: ["Siria,", "Egipto", "Meca", "Medina."] },
  { ilustracion: "viena", gesto: "alarma", clave: ["Solimán", "Viena", "1529."] },
  { ilustracion: "lepanto", gesto: "negar", clave: ["flotas", "Lepanto", "1571."] },
  { ilustracion: "viena2", gesto: "negar", clave: ["1683", "fracasaron:", "declive."] },
  { ilustracion: "maximo", gesto: "presentar", clave: ["máximo", "5", "millones"] },
  { ilustracion: "guerra", gesto: "alarma", clave: ["Primera", "Guerra", "desmoronó."] },
  { ilustracion: "turquia", gesto: "senalar", clave: ["1922", "sultán,", "Turquía."] },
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
