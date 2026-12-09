// "El último autobús" (parte 1). Conductor de la línea nocturna; regla: en la parada 14 no abras las puertas.
// Voz de Aiden (ElevenLabs) en public/voz/autobus.mp3, procesada y con pausas; duración y tiempos de cada palabra
// salen de tiempos.json (scripts/alinear_voz.py).
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 2.2;

export type Ilustracion =
  | "noche"
  | "jefe"
  | "regla"
  | "ruta"
  | "vacio"
  | "lluvia"
  | "parada"
  | "mujer"
  | "timbre"
  | "nadie"
  | "mano"
  | "acelero"
  | "retrovisor"
  | "vacia"
  | "espejo"
  | "asiento"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "noche", segundos: 3.5, texto: "Primera noche conduciendo la línea nocturna.", clave: ["nocturna."] },
  { ilustracion: "jefe", segundos: 3.5, texto: "El jefe de cocheras solo me dio un consejo:", clave: ["consejo:"] },
  { ilustracion: "regla", segundos: 4.5, texto: "«En la parada catorce, no abras las puertas. Pase lo que pase.»", sinSubtitulos: true },
  { ilustracion: "ruta", segundos: 3.5, texto: "La parada catorce está en una carretera sin casas.", clave: ["sin", "casas."] },
  { ilustracion: "vacio", segundos: 3.5, texto: "A las tres de la mañana, el autobús va vacío.", clave: ["vacío."] },
  { ilustracion: "lluvia", segundos: 3.5, texto: "Llueve. Los limpiaparabrisas apenas dejan ver.", clave: ["Llueve."] },
  { ilustracion: "parada", segundos: 3, texto: "Y allí, bajo la marquesina de la parada catorce…", clave: ["catorce…"] },
  { ilustracion: "mujer", segundos: 3, texto: "…hay una mujer esperando. Empapada.", clave: ["mujer", "Empapada."] },
  { ilustracion: "timbre", segundos: 2.5, texto: "Suena el timbre de parada.", clave: ["timbre"] },
  { ilustracion: "nadie", segundos: 3.5, texto: "Pero no hay nadie en el autobús para pulsarlo.", clave: ["nadie"] },
  { ilustracion: "mano", segundos: 3.5, texto: "Mi mano va sola hacia el botón de las puertas.", clave: ["sola"] },
  { ilustracion: "acelero", segundos: 3, texto: "Me obligo a acelerar y paso de largo.", clave: ["acelerar"] },
  { ilustracion: "retrovisor", segundos: 3, texto: "En el retrovisor, la parada se queda atrás.", clave: ["atrás."] },
  { ilustracion: "vacia", segundos: 2.5, texto: "La marquesina está vacía.", clave: ["vacía."] },
  { ilustracion: "espejo", segundos: 2.5, texto: "Miro el espejo interior.", clave: ["espejo"] },
  { ilustracion: "asiento", segundos: 4, texto: "Y en el último asiento… está ella. Goteando.", clave: ["ella.", "Goteando."] },
  { ilustracion: "final", segundos: 2.5, texto: "Parte dos en mi perfil.", clave: ["Parte", "dos"] },
];

export const ESCENAS: Escena<Ilustracion>[] = CON_VOZ
  ? SIN_VOZ.map((e, i) => {
      const fr = alineado.frases[i];
      if (fr.texto !== e.texto) throw new Error(`guion.json no coincide con la escena ${i + 1}: ${fr.texto}`);
      const ultima = i === SIN_VOZ.length - 1;
      return { ...e, segundos: fr.segundos + (ultima ? COLA_FINAL : 0), tiempos: fr.tiempos };
    })
  : SIN_VOZ;

export const DURACION_TOTAL = ESCENAS.reduce((t, e) => t + framesDe(e.segundos), 0);

export const en = (id: Ilustracion, palabra: string, n = 0) => {
  const e = ESCENAS.find((x) => x.ilustracion === id)!;
  const palabras = e.texto.split(" ");
  let k = -1;
  for (let i = 0, vistos = 0; i < palabras.length; i++) {
    if (palabras[i] === palabra && vistos++ === n) {
      k = i;
      break;
    }
  }
  if (k < 0) throw new Error(`"${palabra}" no está en: ${e.texto}`);
  if (e.tiempos) return Math.round(e.tiempos[k] * 30);
  return Math.round((k * framesDe(e.segundos) * 0.78) / palabras.length);
};
export const dur = (id: Ilustracion) => framesDe(ESCENAS.find((x) => x.ilustracion === id)!.segundos);
