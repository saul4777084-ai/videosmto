import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

export const TIMBRE = () => en("timbre", "timbre") - 2;

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  noche: [[0, "trueno", 0.25]],
  jefe: [[0, "r_cocheras", 0.8]],
  regla: [[0, "papel", 0.5], [en("regla", "pase.»"), "latido", 0.6]],
  ruta: [[0, "viento", 0.3]],
  vacio: [[0, "zumbido", 0.4]],
  lluvia: [[0, "r_limpiaparabrisas", 0.9]],
  parada: [[0, "r_limpiaparabrisas", 0.6], [en("parada", "catorce…"), "latido", 0.5]],
  mujer: [[0, "lluvia", 0.4], [en("mujer", "Empapada."), "susto", 0.5]],
  timbre: [[TIMBRE(), "r_timbre_bus", 1]],
  nadie: [[0, "estatica", 0.5], [en("nadie", "nadie"), "latido", 0.6]],
  mano: [[0, "latido_rapido", 0.6], [0, "respiracion", 0.5]],
  acelero: [[0, "r_acelerar", 1]],
  retrovisor: [[0, "r_acelerar", 0.3]],
  vacia: [[en("vacia", "vacía."), "latido", 0.6]],
  espejo: [[0, "r_goteo", 0.6]],
  asiento: [[0, "r_goteo", 1], [en("asiento", "ella."), "susto", 1]],
  final: [[0, "trueno", 0.4], [fr("final", 0.2), "r_timbre_bus", 0.6]],
};
