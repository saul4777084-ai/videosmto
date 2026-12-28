// «¿Qué pasaría si Trump "liberara" Cuba?» — mapa realista (satélite, brillo 1.2, mar 0.35), sin avatar, voz de Gerardo.
// Escenario hipotético, tono neutral. Datos: embargo de EE. UU. desde febrero de 1962 (Kennedy). ONU, 30-10-2024:
// 187 votos a favor de levantarlo, 2 en contra (EE. UU. e Israel) y 1 abstención (Moldavia). Ley Helms-Burton (1996):
// el embargo solo se levanta con un gobierno de transición sin Fidel ni Raúl Castro y elecciones libres (decide el
// Congreso). Apagón total de la red cubana el 18-10-2024. Encuentros de cubanos en la frontera (CBP): ~224.000 (año
// fiscal 2022), ~200.000 (2023) y ~217.000 (2024), más de medio millón. Vuelo Miami–La Habana: ~1 h. Turismo 2024:
// República Dominicana ~11,2 millones de visitantes; Cuba ~2,2 millones (Cuba 109.884 km², R. Dominicana 48.671 km²).
// Nacidos en Cuba que viven en EE. UU.: ~1,3 millones. La FCSC certificó 5.913 reclamaciones por propiedades
// nacionalizadas (1959-1960). Ataque del 28-12-2026 (CNBC, ABC, Axios, Al Jazeera, CBS): cazas F-35 golpearon
// 4 objetivos militares (un astillero y almacenes de drones) en el puerto de La Habana; Trump lo llamó «fase uno»
// y dijo «Cuba será libre»; Díaz-Canel lo calificó de «completamente injustificado».
import { Enfasis, Escena, framesDe, Gesto } from "../comun/tipos";
import alineado from "./tiempos.json";

export type Ilustracion =
  | "gancho"
  | "ataque"
  | "reacciones"
  | "embargo"
  | "onu"
  | "ley"
  | "apagon"
  | "exodo"
  | "vuelos"
  | "turismo"
  | "exiliados"
  | "propiedades"
  | "transicion"
  | "caribe"
  | "final";

type Clave = { palabra: string } & Omit<Enfasis, "en">;

const ESCENA: { ilustracion: Ilustracion; gesto: Gesto; clave: string[]; sinSubtitulos?: boolean; enfasis?: Clave }[] = [
  { ilustracion: "gancho", gesto: "presentar", clave: [], sinSubtitulos: true },
  { ilustracion: "ataque", gesto: "alarma", clave: ["hipótesis:", "28", "2026,", "bombardeó", "4", "Habana."] },
  { ilustracion: "reacciones", gesto: "explicar", clave: ["Trump", "«la", "uno»", "libre;", "Díaz-Canel", "«completamente", "injustificado»."] },
  { ilustracion: "embargo", gesto: "explicar", clave: ["embargo", "1962,", "60", "años."] },
  { ilustracion: "onu", gesto: "contar", clave: ["ONU,", "187", "2"] },
  { ilustracion: "ley", gesto: "negar", clave: ["solo:", "1996,", "Castro", "elecciones", "libres."] },
  { ilustracion: "apagon", gesto: "alarma", clave: ["peor", "crisis", "luz."] },
  { ilustracion: "exodo", gesto: "contar", clave: ["3", "años,", "medio", "millón"] },
  { ilustracion: "vuelos", gesto: "senalar", clave: ["Miami", "Habana", "hora"] },
  { ilustracion: "turismo", gesto: "explicar", clave: ["turismo", "11", "millones", "doble", "2"] },
  { ilustracion: "exiliados", gesto: "presentar", clave: ["1", "millón", "familias", "volver."] },
  { ilustracion: "propiedades", gesto: "negar", clave: ["problema:", "6.000", "reclamaciones", "nacionalizó"] },
  { ilustracion: "transicion", gesto: "alarma", clave: ["fácil:", "años", "inestabilidad."] },
  { ilustracion: "caribe", gesto: "explicar", clave: ["150", "Florida,", "Caribe."] },
  { ilustracion: "final", gesto: "saludar", clave: ["Comenta."] },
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
