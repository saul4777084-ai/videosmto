// «Zeus vs Thor» — mismo formato que «Naruto vs Gojo»: presentación, 3 problemas, su mejor carta y veredicto.
// Voz de Gerardo (ElevenLabs), tiempos de scripts/alinear_voz.py → tiempos.json.
// Datos (mitología, no Marvel): los cíclopes forjaron el rayo de Zeus (Hesíodo, Teogonía); Titanomaquia; Zeus se transforma
// en toro (Europa), cisne (Leda) y lluvia de oro (Dánae); Tifón, cien cabezas de serpiente, enterrado bajo el Etna.
// Thor: Mjölnir (hecho por los enanos Brokkr y Sindri) vuelve a su mano; el cinturón Megingjörð duplica su fuerza;
// las manzanas de Idun mantienen jóvenes a los dioses; pierde la lucha contra Elli (la Vejez) en casa de Útgarða-Loki;
// en el Ragnarök mata a Jörmungandr y da nueve pasos antes de morir por su veneno (Edda prosaica, Gylfaginning).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "zeus" | "thor" | "tres" | "transforma" | "inmortal" | "anciana" | "tifon" | "carta" | "veneno" | "veredicto" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: ["Zeus", "Thor:", "gana?"] },
  { ilustracion: "zeus", gesto: "senalar", clave: ["Zeus:", "rayos", "titanes."] },
  { ilustracion: "thor", gesto: "presentar", clave: ["Thor:", "Mjölnir", "fuerza."] },
  { ilustracion: "tres", gesto: "contar", clave: ["tres", "problemas."] },
  { ilustracion: "transforma", gesto: "explicar", clave: ["transforma", "toro,", "cisne", "oro."] },
  { ilustracion: "inmortal", gesto: "alarma", clave: ["inmortal.", "manzanas", "muere."], enfasis: { palabra: "muere.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "anciana", gesto: "negar", clave: ["anciana.", "Vejez"] },
  { ilustracion: "tifon", gesto: "alarma", clave: ["Tifón.", "cien", "volcán."], enfasis: { palabra: "volcán.", x: 50, y: 50, zoom: 1.12 } },
  { ilustracion: "carta", gesto: "senalar", clave: ["carta:", "serpiente", "martillazo."] },
  { ilustracion: "veneno", gesto: "explicar", clave: ["nueve", "veneno.", "sobrevivió."] },
  { ilustracion: "veredicto", gesto: "presentar", clave: ["Veredicto:", "Zeus.", "morir."], enfasis: { palabra: "Zeus.", x: 50, y: 45, zoom: 1.1 } },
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
