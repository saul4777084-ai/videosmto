// "Las caras de Bélmez" (caso real, Bélmez de la Moraleda, Jaén, 1971). Mezcla vistas isométricas
// (pueblo, casa en corte, cocina, excavación) con primeros planos realistas. Voz de Aiden (ElevenLabs) en
// public/voz/belmez.mp3, procesada y con pausas; duración y tiempos de cada palabra salen de tiempos.json.
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 2.2;

export type Ilustracion =
  | "pueblo"
  | "casa"
  | "cocina"
  | "cara"
  | "pico"
  | "cemento"
  | "vuelve"
  | "mas"
  | "curiosos"
  | "prensa"
  | "prohibe"
  | "excavan"
  | "huesos"
  | "cementerio"
  | "dudas"
  | "siguen"
  | "hoy"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "pueblo", segundos: 4, texto: "Bélmez de la Moraleda, Jaén. Agosto de 1971.", clave: ["1971."] },
  { ilustracion: "casa", segundos: 3, texto: "En esta casa vive María, una mujer del pueblo.", clave: ["María,"] },
  { ilustracion: "cocina", segundos: 4, texto: "Una mañana, en el suelo de su cocina, aparece una mancha.", clave: ["mancha."] },
  { ilustracion: "cara", segundos: 3, texto: "Una mancha… con forma de cara.", clave: ["cara."] },
  { ilustracion: "pico", segundos: 3.5, texto: "Su hijo rompe el suelo a golpes de pico.", clave: ["pico."] },
  { ilustracion: "cemento", segundos: 3, texto: "Y echan cemento nuevo encima.", clave: ["cemento"] },
  { ilustracion: "vuelve", segundos: 3.5, texto: "Días después, la cara vuelve a salir.", clave: ["vuelve"] },
  { ilustracion: "mas", segundos: 3, texto: "Y luego otra. Y otra más.", clave: ["otra.", "más."] },
  { ilustracion: "curiosos", segundos: 3.5, texto: "El pueblo se llena de curiosos.", clave: ["curiosos."] },
  { ilustracion: "prensa", segundos: 3.5, texto: "La noticia sale en los periódicos de toda España.", clave: ["España."] },
  { ilustracion: "prohibe", segundos: 3, texto: "Y el ayuntamiento prohíbe destruirlas.", clave: ["prohíbe"] },
  { ilustracion: "excavan", segundos: 3, texto: "Deciden excavar bajo la cocina.", clave: ["excavar"] },
  { ilustracion: "huesos", segundos: 4, texto: "A varios metros de profundidad aparecen huesos humanos.", clave: ["huesos", "humanos."] },
  { ilustracion: "cementerio", segundos: 4, texto: "Se dice que la casa se levantó sobre un antiguo cementerio.", clave: ["cementerio."] },
  { ilustracion: "dudas", segundos: 4, texto: "Hubo quien aseguró que las caras estaban pintadas.", clave: ["pintadas."] },
  { ilustracion: "siguen", segundos: 4, texto: "Pero siguieron apareciendo durante más de treinta años.", clave: ["treinta", "años."] },
  { ilustracion: "hoy", segundos: 3.5, texto: "Hoy, la casa de las caras sigue en pie.", clave: ["pie."] },
  { ilustracion: "final", segundos: 3, texto: "¿Tú qué crees que son? Sígueme para más casos reales.", clave: ["casos", "reales."] },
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
