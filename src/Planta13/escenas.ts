// "Planta 13" (parte 1). Conserje de noche en un edificio de doce plantas; a las 2:17 el ascensor
// sube solo a una planta que no existe. Voz de Aiden (ElevenLabs) en public/voz/planta13.mp3:
// duración de cada escena y tiempo de cada palabra salen de tiempos.json (scripts/alinear_voz.py).
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 1.8; // segundos extra al final para el cierre en iris

export type Ilustracion =
  | "edificio"
  | "mostrador"
  | "nota"
  | "panel"
  | "reloj"
  | "sube"
  | "trece"
  | "cam"
  | "inmovil"
  | "baja"
  | "gira"
  | "uno"
  | "abre"
  | "vacio"
  | "monitor"
  | "mirando"
  | "telefono"
  | "llamada"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "edificio", segundos: 4.5, texto: "Primera semana como conserje de noche en un edificio de doce plantas.", clave: ["doce", "plantas."] },
  { ilustracion: "mostrador", segundos: 4, texto: "El conserje anterior me dejó una nota pegada en el mostrador:", clave: ["nota"] },
  { ilustracion: "nota", segundos: 4.5, texto: "«Si el ascensor sube a la planta trece, no lo llames.»", sinSubtitulos: true },
  { ilustracion: "panel", segundos: 3.5, texto: "Pero este edificio no tiene planta trece.", clave: ["no", "trece."] },
  { ilustracion: "reloj", segundos: 4, texto: "A las 2:17, el ascensor empieza a subir solo.", clave: ["2:17,", "solo."] },
  { ilustracion: "sube", segundos: 3.5, texto: "Diez… once… doce…", clave: ["doce…"] },
  { ilustracion: "trece", segundos: 3.2, texto: "Y la pantalla marca el trece.", clave: ["trece."] },
  { ilustracion: "cam", segundos: 4.5, texto: "En la cámara del ascensor hay una mujer, de espaldas.", clave: ["mujer,", "espaldas."] },
  { ilustracion: "inmovil", segundos: 3.5, texto: "No se mueve. No pulsa ningún botón.", clave: ["ningún"] },
  { ilustracion: "baja", segundos: 3.2, texto: "Entonces, el ascensor empieza a bajar.", clave: ["bajar."] },
  { ilustracion: "gira", segundos: 5, texto: "Y en cada planta, ella está un poco más girada.", clave: ["girada."] },
  { ilustracion: "uno", segundos: 2, texto: "Planta uno.", clave: ["uno."] },
  { ilustracion: "abre", segundos: 3.8, texto: "Ding. Las puertas se abren delante de mí.", clave: ["Ding."] },
  { ilustracion: "vacio", segundos: 2.5, texto: "Está vacío.", clave: ["vacío."] },
  { ilustracion: "monitor", segundos: 4, texto: "Pero en el monitor… ella sigue dentro.", clave: ["dentro."] },
  { ilustracion: "mirando", segundos: 4.2, texto: "Mirando a la cámara. Mirándome a mí.", clave: ["mí."] },
  { ilustracion: "telefono", segundos: 3.5, texto: "Entonces suena el teléfono de portería.", clave: ["teléfono"] },
  { ilustracion: "llamada", segundos: 3.5, texto: "La llamada viene de la planta trece.", clave: ["trece."] },
  { ilustracion: "final", segundos: 3, texto: "Parte 2 en mi perfil.", clave: ["Parte", "2"] },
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
