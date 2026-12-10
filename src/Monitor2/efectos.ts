import { Golpe } from "../comun/tipos";
import { en, Ilustracion } from "./escenas";

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  vuelta: [[0, "latido", 0.5], [en("vuelta", "Me"), "whoosh", 0.5]],
  nadie: [[0, "reloj", 0.4], [en("nadie", "escalera,"), "latido", 0.5]],
  arriba: [[0, "r_nana", 0.6], [en("arriba", "arriba."), "latido", 0.6]],
  vuelto: [[0, "crt_enciende", 0.6], [0, "estatica", 0.35], [en("vuelto", "mujer"), "latido", 0.6]],
  giro: [[en("giro", "no") - 4, "estatica", 0.5], [en("giro", "no"), "latido_rapido", 0.55]],
  mira: [[0, "estatica", 0.3], [en("mira", "mí.") - 2, "susto", 0.75]],
  senala: [[en("senala", "Levanta"), "latido", 0.6], [en("senala", "salón."), "latido", 0.8]],
  vibra: [[en("vibra", "vibra") - 3, "notificacion", 0.9]],
  mensaje: [[0, "tecla", 0.5], [8, "tecla", 0.5], [16, "tecla", 0.5], [en("mensaje", "subas.»"), "latido", 0.8]],
  vacia: [[0, "whoosh", 0.4], [en("vacia", "vacía.") - 2, "estatica", 0.7], [en("vacia", "vacía."), "latido", 0.7]],
  yano: [[0, "zumbido", 0.4], [en("yano", "no"), "latido", 0.8]],
  escalera: [[en("escalera", "pasos."), "pasos", 0.9]],
  descalzos: [[0, "pasos", 0.9], [en("descalzos", "bajan."), "pasos", 1], [en("descalzos", "bajan."), "latido_rapido", 0.5]],
  final: [[0, "latido", 0.6], [en("final", "Parte") - 2, "estatica", 0.6], [en("final", "Parte"), "trueno", 0.35]],
};
