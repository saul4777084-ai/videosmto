// "El monitor del bebé" (parte 1). Una niñera, una sola norma: si llora después de las tres, no subas; mira el monitor.
// Voz de Aiden (ElevenLabs) en public/voz/monitor.mp3, procesada y con pausas; tiempos de cada palabra en tiempos.json
// (scripts/alinear_voz.py).
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 2.4;

export type Ilustracion =
  | "norma"
  | "regla"
  | "enciende"
  | "llora"
  | "cuna"
  | "mece"
  | "mujer"
  | "canta"
  | "llamo"
  | "tranquila"
  | "respiro"
  | "entierro"
  | "vuelvo"
  | "quieta"
  | "detras"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "norma", segundos: 4.4, texto: "La señora Ortega me dejó una sola norma para cuidar a su bebé.", clave: ["sola", "norma"] },
  { ilustracion: "regla", segundos: 5.4, texto: "«Si llora después de las tres, no subas. Mira el monitor.»", sinSubtitulos: true },
  { ilustracion: "enciende", segundos: 3.8, texto: "A las tres y diez, el monitor se enciende solo.", clave: ["solo."] },
  { ilustracion: "llora", segundos: 2, texto: "El bebé está llorando.", clave: ["llorando."] },
  { ilustracion: "cuna", segundos: 3.3, texto: "En la pantalla, la cuna empieza a moverse.", clave: ["moverse."] },
  { ilustracion: "mece", segundos: 2.6, texto: "Alguien la está meciendo.", clave: ["Alguien"] },
  { ilustracion: "mujer", segundos: 4.6, texto: "Una mujer alta, de espaldas, con el pelo hasta la cintura.", clave: ["mujer", "espaldas,"] },
  { ilustracion: "canta", segundos: 4.2, texto: "El llanto se apaga. Y ella empieza a cantar.", clave: ["cantar."] },
  { ilustracion: "llamo", segundos: 2.8, texto: "Llamo a la señora Ortega, temblando.", clave: ["temblando."] },
  { ilustracion: "tranquila", segundos: 4.2, texto: "«Tranquila, es la abuela. Siempre lo duerme ella.»", clave: ["abuela."] },
  { ilustracion: "respiro", segundos: 2.7, texto: "Respiro. Hasta que añade:", clave: ["añade:"] },
  { ilustracion: "entierro", segundos: 3.8, texto: "«La enterramos hace dos años.»", clave: ["enterramos", "dos", "años.»"] },
  { ilustracion: "vuelvo", segundos: 2.2, texto: "Vuelvo a mirar el monitor.", clave: ["monitor."] },
  { ilustracion: "quieta", segundos: 4, texto: "La cuna está quieta. La mujer ya no está.", clave: ["quieta.", "no", "está."] },
  { ilustracion: "detras", segundos: 4.2, texto: "Y la nana… ahora suena detrás de mí.", clave: ["detrás", "de", "mí."] },
  { ilustracion: "final", segundos: 4.1, texto: "¿Te darías la vuelta? Parte dos en mi perfil.", sinSubtitulos: true },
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
