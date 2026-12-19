// «La URSS: el país que se rompió en 15» — mapa dibujado con el aspecto de Napoleón, sin avatar, voz de Gerardo.
// Datos: revolución de 1917; URSS fundada el 30/12/1922 (Rusia, Ucrania, Bielorrusia y Transcaucasia); repúblicas
// de Asia Central (1924-1936); anexión de los países bálticos (1940); Pacto de Varsovia (1955); 15 repúblicas,
// 11 husos horarios y ~287 millones de habitantes (censo de 1989); Lituania se declaró independiente el 11/3/1990;
// Gorbachov dimitió el 25/12/1991. De las 15, la más grande es Rusia y la más pequeña Armenia (~29.700 km²).
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "revolucion"
  | "nacimiento"
  | "crece"
  | "varsovia"
  | "cifras"
  | "crisis"
  | "muro"
  | "lituania"
  | "fin"
  | "quince"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "revolucion", gesto: "alarma", clave: ["1917,", "revolución", "zar", "bolcheviques"] },
  { ilustracion: "nacimiento", gesto: "presentar", clave: ["1922", "Soviética:", "Rusia,", "Ucrania,", "Bielorrusia", "Cáucaso."] },
  { ilustracion: "crece", gesto: "senalar", clave: ["Asia", "1940", "Estonia,", "Letonia", "Lituania."] },
  { ilustracion: "varsovia", gesto: "explicar", clave: ["Guerra", "Europa", "Este", "Varsovia."] },
  { ilustracion: "cifras", gesto: "contar", clave: ["15", "11", "280"] },
  { ilustracion: "crisis", gesto: "negar", clave: ["80", "hundió", "faltaba"] },
  { ilustracion: "muro", gesto: "alarma", clave: ["1989", "Muro", "Berlín,", "independencia."] },
  { ilustracion: "lituania", gesto: "senalar", clave: ["Lituania", "primera", "libre,", "1990."] },
  { ilustracion: "fin", gesto: "negar", clave: ["25", "1991,", "Gorbachov", "existir."], enfasis: { palabra: "existir.", x: 50, y: 50, zoom: 1.08 } },
  { ilustracion: "quince", gesto: "contar", clave: ["15:", "Rusia,", "Armenia."] },
  { ilustracion: "final", gesto: "saludar", clave: ["país", "Comenta."] },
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
