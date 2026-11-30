// "Planta 13" (parte 2). Sigue justo donde acabó la parte 1 (src/Planta13): suena el teléfono de portería
// y la llamada viene de la planta 13. Voz de Aiden (ElevenLabs) en public/voz/planta13-2.mp3, procesada para
// que destaque sobre los efectos; duración de cada escena y tiempo de cada palabra salen de tiempos.json.
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 1.8; // segundos extra al final para el cierre en iris

export type Ilustracion =
  | "descuelga"
  | "respiracion"
  | "voz"
  | "bajatu"
  | "cuelgo"
  | "monitor"
  | "trece"
  | "cajon"
  | "pagina"
  | "texto"
  | "debajo"
  | "apagon"
  | "ding"
  | "puertas"
  | "boton"
  | "mano"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "descuelga", segundos: 2.5, texto: "Descuelgo el teléfono.", clave: ["teléfono."] },
  { ilustracion: "respiracion", segundos: 3.5, texto: "Al otro lado, solo se oye una respiración.", clave: ["respiración."] },
  { ilustracion: "voz", segundos: 3.5, texto: "Y después, una voz de mujer, muy despacio:", clave: ["mujer,"] },
  { ilustracion: "bajatu", segundos: 2.5, texto: "«Baja tú.»", sinSubtitulos: true },
  { ilustracion: "cuelgo", segundos: 3, texto: "Cuelgo. Me tiemblan las manos.", clave: ["tiemblan"] },
  { ilustracion: "monitor", segundos: 3.5, texto: "En el monitor, el ascensor vuelve a estar vacío.", clave: ["vacío."] },
  { ilustracion: "trece", segundos: 3, texto: "Pero el panel sigue marcando el trece.", clave: ["trece."] },
  { ilustracion: "cajon", segundos: 3.5, texto: "En el cajón encuentro el cuaderno del conserje anterior.", clave: ["cuaderno"] },
  { ilustracion: "pagina", segundos: 3, texto: "La última página está escrita con prisa:", clave: ["prisa:"] },
  { ilustracion: "texto", segundos: 4, texto: "«Si te llama, no contestes. Si contestas, no bajes.»", sinSubtitulos: true },
  { ilustracion: "debajo", segundos: 4, texto: "Y debajo, con otra letra: «Ya ha contestado.»", clave: ["contestado.»"] },
  { ilustracion: "apagon", segundos: 3, texto: "Las luces de la portería se apagan.", clave: ["apagan."] },
  { ilustracion: "ding", segundos: 1.6, texto: "Ding.", clave: ["Ding."] },
  { ilustracion: "puertas", segundos: 3, texto: "Las puertas del ascensor se abren solas.", clave: ["solas."] },
  { ilustracion: "boton", segundos: 3.5, texto: "Dentro, el botón del trece está encendido.", clave: ["trece", "encendido."] },
  { ilustracion: "mano", segundos: 4.5, texto: "Y en el espejo, una mano pálida me pide que entre.", clave: ["mano", "entre."] },
  { ilustracion: "final", segundos: 3, texto: "¿Subirías? Parte 3 en mi perfil.", clave: ["¿Subirías?", "3"] },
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

// Frame (dentro de su escena) en que aparece una palabra, igual que lo calculan los subtítulos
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
