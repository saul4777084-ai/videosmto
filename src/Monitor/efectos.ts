import { Golpe } from "../comun/tipos";
import { en, Ilustracion } from "./escenas";

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  norma: [[0, "puertas", 0.25], [en("norma", "norma"), "latido", 0.45]],
  regla: [[0, "papel", 0.6], [en("regla", "subas."), "latido", 0.7]],
  enciende: [[0, "reloj", 0.5], [en("enciende", "enciende") - 3, "crt_enciende", 0.9], [en("enciende", "enciende"), "estatica", 0.35]],
  llora: [[0, "r_llanto", 0.85]],
  cuna: [[0, "estatica", 0.25], [en("cuna", "moverse.") - 4, "r_cuna", 0.9]],
  mece: [[0, "r_cuna", 0.8], [en("mece", "Alguien"), "latido", 0.7]],
  mujer: [[0, "r_cuna", 0.5], [en("mujer", "mujer") - 2, "estatica", 0.6], [en("mujer", "espaldas,"), "latido_rapido", 0.45]],
  canta: [[en("canta", "Y"), "r_nana", 0.95]],
  llamo: [[0, "teclas_marcar", 0.5], [en("llamo", "Ortega,"), "tono_llamada", 0.5], [0, "respiracion", 0.35]],
  tranquila: [[0, "r_nana", 0.25]],
  respiro: [[0, "respiracion", 0.4], [0, "reloj", 0.35]],
  entierro: [[en("entierro", "enterramos"), "susto", 0.55], [en("entierro", "enterramos"), "latido", 0.8]],
  vuelvo: [[0, "whoosh", 0.6], [3, "estatica", 0.4]],
  quieta: [[0, "zumbido", 0.35], [en("quieta", "mujer") - 2, "estatica", 0.8], [en("quieta", "está."), "latido", 0.7]],
  detras: [[en("detras", "nana…"), "r_nana", 1], [en("detras", "detrás"), "latido_rapido", 0.6]],
  final: [[en("final", "vuelta?") - 4, "susto", 1], [en("final", "Parte") - 2, "estatica", 0.6], [en("final", "Parte"), "trueno", 0.35]],
};
