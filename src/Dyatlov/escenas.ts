// "El Paso Dyatlov" (caso real, montes Urales, febrero de 1959). Estilo cinematográfico realista (sin isométrico).
// Voz de Aiden (ElevenLabs) en public/voz/dyatlov.mp3, procesada y con pausas; duración y tiempos de cada palabra
// salen de tiempos.json (scripts/alinear_voz.py).
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 2.4;

export type Ilustracion =
  | "urales"
  | "acampan"
  | "decimo"
  | "huir"
  | "rajan"
  | "descalzos"
  | "rescate"
  | "tienda"
  | "dentro"
  | "huellas"
  | "cedro"
  | "ropa"
  | "volver"
  | "barranco"
  | "heridas"
  | "informe"
  | "alud"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "urales", segundos: 4, texto: "Febrero de 1959. Montes Urales, Rusia.", clave: ["1959."] },
  { ilustracion: "acampan", segundos: 4, texto: "Nueve jóvenes montañeros acampan en una ladera helada.", clave: ["Nueve"] },
  { ilustracion: "decimo", segundos: 4.5, texto: "Un décimo se había vuelto a casa enfermo. Eso le salvó la vida.", clave: ["salvó"] },
  { ilustracion: "huir", segundos: 3.5, texto: "Esa noche, algo les hace huir de la tienda.", clave: ["huir"] },
  { ilustracion: "rajan", segundos: 3.5, texto: "Rajan la lona con cuchillos… desde dentro.", clave: ["desde", "dentro."] },
  { ilustracion: "descalzos", segundos: 4.5, texto: "Salen a unos treinta grados bajo cero. Descalzos o en calcetines.", clave: ["Descalzos"] },
  { ilustracion: "rescate", segundos: 3, texto: "Semanas después, llegan los rescatadores.", clave: ["rescatadores."] },
  { ilustracion: "tienda", segundos: 3.5, texto: "La tienda sigue allí, medio enterrada en la nieve.", clave: ["enterrada"] },
  { ilustracion: "dentro", segundos: 4, texto: "Dentro están sus botas, su comida… y sus abrigos.", clave: ["abrigos."] },
  { ilustracion: "huellas", segundos: 4, texto: "Las huellas bajan hacia el bosque, a más de un kilómetro.", clave: ["huellas"] },
  { ilustracion: "cedro", segundos: 3.5, texto: "Bajo un gran cedro, los restos de una hoguera.", clave: ["hoguera."] },
  { ilustracion: "ropa", segundos: 3, texto: "Y dos de ellos, casi sin ropa.", clave: ["ropa."] },
  { ilustracion: "volver", segundos: 3.5, texto: "Otros tres murieron intentando volver a la tienda.", clave: ["volver"] },
  { ilustracion: "barranco", segundos: 4, texto: "Los últimos cuatro no aparecen hasta mayo, en un barranco.", clave: ["mayo,"] },
  { ilustracion: "heridas", segundos: 4, texto: "Algunos con heridas terribles… y casi sin marcas por fuera.", clave: ["heridas", "fuera."] },
  { ilustracion: "informe", segundos: 4, texto: "El informe oficial habló de una «fuerza natural irresistible».", clave: ["irresistible»."] },
  { ilustracion: "alud", segundos: 4.5, texto: "Hoy se cree que fue un alud. Pero hay quien no está convencido.", clave: ["alud.", "convencido."] },
  { ilustracion: "final", segundos: 4.5, texto: "Ese lugar se llama ya para siempre el Paso Dyatlov. ¿Tú qué crees que pasó?", clave: ["Dyatlov.", "pasó?"] },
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
