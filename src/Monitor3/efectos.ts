import { Golpe } from "../comun/tipos";
import { en, Ilustracion } from "./escenas";

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  escalon: [[0, "pasos", 0.8], [en("escalon", "escalón."), "latido", 0.7]],
  escondo: [[0, "respiracion", 0.6], [en("escondo", "respiro."), "latido_rapido", 0.5]],
  cruza: [[0, "pasos", 0.5], [en("cruza", "arrastrando"), "pasos", 0.6], [en("cruza", "Algo"), "susto", 0.35]],
  abuela: [[0, "crt_enciende", 0.6], [0, "estatica", 0.35]],
  brazos: [[0, "r_nana", 0.55]],
  dedo: [[en("dedo", "labios.") - 3, "latido", 0.7]],
  entiendo: [[0, "r_nana", 0.3]],
  escondiendo: [[0, "latido", 0.6]],
  junto: [[0, "respiracion", 0.6], [en("junto", "junto"), "susto", 0.6], [en("junto", "junto"), "latido_rapido", 0.6]],
  faros: [[0, "r_acelerar", 0.45], [en("faros", "faros"), "latido", 0.5]],
  puerta: [[0, "cerradura", 0.8], [en("puerta", "puerta.") - 4, "puertas", 0.7], [en("puerta", "Ortega."), "lluvia", 0.25]],
  sombra: [[0, "estatica", 0.6], [en("sombra", "deshace"), "puff", 0.5]],
  corriendo: [[0, "pasos", 0.8], [en("corriendo", "duerme"), "campanita", 0.5]],
  abraza: [[0, "brisa", 0.25]],
  camino: [[en("camino", "subes…"), "latido", 0.7], [en("camino", "camino.»"), "crt_apaga", 0.7]],
  fin: [[0, "drone", 0.3], [en("fin", "Sígueme"), "trueno", 0.3]],
};
