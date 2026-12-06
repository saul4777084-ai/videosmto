import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

// El cuchillo entra en la lona: la grabación r_rasgar (recortada) tiene el primer tirón a ~0,35 s
export const CORTE = () => Math.max(0, en("rajan", "cuchillos…") - 6);
export const ALUD = () => en("alud", "alud.") - 8;

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  urales: [[0, "viento", 0.4]],
  acampan: [[0, "r_lona", 0.35]],
  decimo: [[0, "r_pasos_nieve", 0.5]],
  huir: [[0, "r_lona", 0.9], [en("huir", "huir"), "latido_rapido", 0.6]],
  rajan: [[CORTE(), "r_rasgar", 1], [en("rajan", "dentro."), "susto", 0.6]],
  descalzos: [[0, "r_pasos_nieve", 1], [0, "respiracion", 0.5]],
  rescate: [[0, "r_cuervos", 0.6]],
  tienda: [[0, "viento", 0.3], [en("tienda", "enterrada"), "latido", 0.5]],
  dentro: [[0, "r_lona", 0.25], [en("dentro", "abrigos."), "latido", 0.7]],
  huellas: [[0, "r_cuervos", 0.4]],
  cedro: [[0, "r_hoguera", 0.8]],
  ropa: [[0, "viento", 0.35], [en("ropa", "ropa."), "latido", 0.6]],
  volver: [[0, "r_pasos_nieve", 0.4], [fr("volver", 0.6), "latido", 0.5]],
  barranco: [[0, "arroyo", 0.6], [en("barranco", "barranco."), "latido", 0.5]],
  heridas: [[0, "papel", 0.5], [en("heridas", "fuera."), "susto", 0.55]],
  informe: [[0, "r_maquina", 0.6], [en("informe", "irresistible»."), "r_sello", 0.8]],
  alud: [[ALUD(), "r_alud", 1]],
  final: [[0, "viento", 0.5], [fr("final", 0.3), "latido", 0.5]],
};
