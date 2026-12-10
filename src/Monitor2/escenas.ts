// "El monitor del bebé" — parte 2. Voz Edge (es-MX-JorgeNeural) en public/voz/monitor2.mp3 (sin créditos de ElevenLabs).
import { Escena } from "../comun/tipos";
import { crearSerie } from "../Monitor/serie";
import alineado from "./tiempos.json";

export const CON_VOZ = true;

export type Ilustracion = "vuelta" | "nadie" | "arriba" | "vuelto" | "giro" | "mira" | "senala" | "vibra" | "mensaje" | "vacia" | "yano" | "escalera" | "descalzos" | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "vuelta", segundos: 4.9, texto: "Parte dos. Me doy la vuelta muy despacio.", clave: ["despacio."] },
  { ilustracion: "nadie", segundos: 5.5, texto: "No hay nadie. Solo la escalera, a oscuras.", clave: ["nadie.", "escalera,"] },
  { ilustracion: "arriba", segundos: 4, texto: "Pero la nana sigue sonando… arriba.", clave: ["arriba."] },
  { ilustracion: "vuelto", segundos: 3.8, texto: "En el monitor, la mujer ha vuelto.", clave: ["vuelto."] },
  { ilustracion: "giro", segundos: 3.7, texto: "Pero esta vez no está de espaldas.", clave: ["no"] },
  { ilustracion: "mira", segundos: 5.2, texto: "Está mirando a la cámara. Me está mirando a mí.", clave: ["mirando", "mí."] },
  { ilustracion: "senala", segundos: 6.2, texto: "Levanta un brazo… y señala hacia abajo. Hacia el salón.", clave: ["señala", "salón."] },
  { ilustracion: "vibra", segundos: 5.6, texto: "Me vibra el móvil. Un mensaje de la señora Ortega:", clave: ["mensaje"] },
  { ilustracion: "mensaje", segundos: 3.5, texto: "«Pase lo que pase, no subas.»", sinSubtitulos: true },
  { ilustracion: "vacia", segundos: 4.9, texto: "Vuelvo al monitor. La cuna está vacía.", clave: ["vacía."] },
  { ilustracion: "yano", segundos: 2.9, texto: "El bebé ya no está.", clave: ["no", "está."] },
  { ilustracion: "escalera", segundos: 4.5, texto: "Y en la escalera… empiezan a sonar pasos.", clave: ["pasos."] },
  { ilustracion: "descalzos", segundos: 3.5, texto: "Pasos descalzos, que bajan.", clave: ["descalzos,", "bajan."] },
  { ilustracion: "final", segundos: 4.7, texto: "¿Qué harías tú? Parte tres en mi perfil.", sinSubtitulos: true },
];

export const { ESCENAS, DURACION_TOTAL, en, dur } = crearSerie(SIN_VOZ, alineado, CON_VOZ);
