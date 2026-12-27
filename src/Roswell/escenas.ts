// «Roswell y el Área 51» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Datos: a principios de julio de 1947 el ganadero Mac Brazel halló restos en el rancho Foster (cerca de Corona, al
// noroeste de Roswell). El 8-7-1947 la base aérea de Roswell (509.º Grupo, la única unidad con bombas atómicas)
// anunció un «disco volador»; esa tarde el general Roger Ramey, en Fort Worth (Texas), dijo que era un globo
// meteorológico. En 1978 el comandante Jesse Marcel reavivó el caso. En 1994 la USAF lo atribuyó al Proyecto Mogul
// (trenes de globos con micrófonos para detectar pruebas nucleares soviéticas; el vuelo 4 salió de Alamogordo).
// Área 51 (Groom Lake, Nevada): la CIA reconoció su existencia en 2013 (pruebas del avión espía U-2 desde 1955).
// «Storm Area 51» (20-9-2019): más de 2 millones de apuntados en Facebook; unas 150 personas llegaron a la puerta.
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "rancho"
  | "anuncio"
  | "base"
  | "globo"
  | "olvido"
  | "vuelve"
  | "mogul"
  | "microfonos"
  | "area51"
  | "negada"
  | "asalto"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "rancho", gesto: "senalar", clave: ["rancho", "Nuevo", "Roswell,", "extraños."] },
  { ilustracion: "anuncio", gesto: "explicar", clave: ["8", "julio,", "prensa", "volador."] },
  { ilustracion: "base", gesto: "alarma", clave: ["base", "únicos", "bombarderos", "atómicos"] },
  { ilustracion: "globo", gesto: "negar", clave: ["tarde,", "general", "Texas", "meteorológico."] },
  { ilustracion: "olvido", gesto: "explicar", clave: ["30", "años,", "nadie"] },
  { ilustracion: "vuelve", gesto: "senalar", clave: ["1978,", "militar", "restos", "mundo."] },
  { ilustracion: "mogul", gesto: "explicar", clave: ["1994", "verdad:", "espía", "Mogul."] },
  { ilustracion: "microfonos", gesto: "explicar", clave: ["micrófonos", "nucleares", "soviéticas,", "Alamogordo."] },
  { ilustracion: "area51", gesto: "senalar", clave: ["Área", "51,", "desierto", "Nevada."] },
  { ilustracion: "negada", gesto: "negar", clave: ["2013,", "CIA", "aviones", "espía."] },
  { ilustracion: "asalto", gesto: "contar", clave: ["2019,", "2", "millones", "150"] },
  { ilustracion: "final", gesto: "saludar", clave: ["Roswell:", "globo", "Comenta."] },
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
