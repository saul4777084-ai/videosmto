// "El monitor del bebé" — parte 3 (final). Voz de Aiden (ElevenLabs) en public/voz/monitor3.mp3, con pausas.
import { Escena } from "../comun/tipos";
import { crearSerie } from "../Monitor/serie";
import alineado from "./tiempos.json";

export const CON_VOZ = true;

export type Ilustracion =
  | "escalon" | "escondo" | "cruza" | "abuela" | "brazos" | "dedo" | "entiendo" | "escondiendo"
  | "junto" | "faros" | "puerta" | "sombra" | "corriendo" | "abraza" | "camino" | "fin";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "escalon", segundos: 5.7, texto: "Parte tres. Los pasos se detienen en el último escalón.", clave: ["último", "escalón."] },
  { ilustracion: "escondo", segundos: 5.1, texto: "Me escondo detrás del sofá. No respiro.", clave: ["respiro."] },
  { ilustracion: "cruza", segundos: 4.4, texto: "Algo cruza el salón, arrastrando los pies.", clave: ["Algo"] },
  { ilustracion: "abuela", segundos: 4.2, texto: "En el monitor, la abuela vuelve a aparecer.", clave: ["abuela"] },
  { ilustracion: "brazos", segundos: 3.2, texto: "Tiene al bebé en brazos.", clave: ["bebé", "brazos."] },
  { ilustracion: "dedo", segundos: 4.7, texto: "Mira a la cámara… y se lleva un dedo a los labios.", clave: ["labios."] },
  { ilustracion: "entiendo", segundos: 5.2, texto: "Entonces lo entiendo. No venía a por el bebé.", clave: ["entiendo."] },
  { ilustracion: "escondiendo", segundos: 2.9, texto: "Lo estaba escondiendo.", clave: ["escondiendo."] },
  { ilustracion: "junto", segundos: 3.4, texto: "Esa cosa se para junto al sofá.", clave: ["junto"] },
  { ilustracion: "faros", segundos: 4.9, texto: "Y de repente, unos faros iluminan la ventana.", clave: ["faros"] },
  { ilustracion: "puerta", segundos: 5, texto: "Se abre la puerta. Han vuelto los Ortega.", clave: ["vuelto"] },
  { ilustracion: "sombra", segundos: 3.7, texto: "La sombra se deshace en la oscuridad.", clave: ["deshace"] },
  { ilustracion: "corriendo", segundos: 5, texto: "Subo corriendo. El bebé duerme en su cuna.", clave: ["duerme"] },
  { ilustracion: "abraza", segundos: 3.9, texto: "La señora Ortega me abraza y me susurra:", clave: ["susurra:"] },
  { ilustracion: "camino", segundos: 5.6, texto: "«Te lo dije. Si subes… le enseñas el camino.»", clave: ["subes…", "camino.»"] },
  { ilustracion: "fin", segundos: 6, texto: "Nunca he vuelto a cuidar a un bebé. Sígueme para más historias.", sinSubtitulos: true },
];

export const { ESCENAS, DURACION_TOTAL, en, dur } = crearSerie(SIN_VOZ, alineado, CON_VOZ, 2.6);
