// «El volcán que dejó al mundo sin verano» — mapa plano dibujado (aspecto de Napoleón) con el motor «Tierra».
// CON avatar abajo a la derecha (lo pidió el usuario para este vídeo). Voz: Gerardo (ElevenLabs NDcVpQJv7Naa7ZKrqtEk).
// Datos: Tambora (Sumbawa, Indonesia), erupción del 10-11 de abril de 1815, IEV 7, la mayor de la historia registrada;
// se oyó en Sumatra, a más de 2.000 km; ~10.000 muertos directos y decenas de miles por hambre y enfermedad (estimaciones
// de 70.000-90.000 en total); decenas de millones de toneladas de SO2 a la estratosfera. 1816, «el año sin verano»:
// nieve en Nueva Inglaterra el 6-7 de junio; malas cosechas, subida del pan y motines en Europa (Inglaterra, Francia);
// Mary Shelley (18 años) empezó Frankenstein en Villa Diodati (Ginebra) en el verano lluvioso de 1816; Karl Drais
// presentó su «máquina andante» (draisiana) en Mannheim en 1817, relacionada por algunos historiadores con la muerte de
// caballos por falta de avena (hipótesis discutida).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion = "gancho" | "tambora" | "explosion" | "muertos" | "azufre" | "nube" | "nieve" | "europa" | "frankenstein" | "bicicleta" | "enfriado" | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "alarma", clave: [], sinSubtitulos: true },
  { ilustracion: "tambora", gesto: "senalar", clave: ["Tambora,", "Sumbawa:", "grande"] },
  { ilustracion: "explosion", gesto: "alarma", clave: ["oyó", "kilómetros"] },
  { ilustracion: "muertos", gesto: "negar", clave: ["diez", "mil", "hambre"] },
  { ilustracion: "azufre", gesto: "explicar", clave: ["invisible:", "azufre", "estratosfera."] },
  { ilustracion: "nube", gesto: "senalar", clave: ["planeta", "sol."] },
  { ilustracion: "nieve", gesto: "alarma", clave: ["1816,", "verano.", "nevó"] },
  { ilustracion: "europa", gesto: "explicar", clave: ["cosechas,", "pan", "motines"] },
  { ilustracion: "frankenstein", gesto: "presentar", clave: ["lluvia,", "Frankenstein."] },
  { ilustracion: "bicicleta", gesto: "explicar", clave: ["bicicleta:", "avena", "máquina"] },
  { ilustracion: "enfriado", gesto: "presentar", clave: ["volcán", "planeta"] },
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
