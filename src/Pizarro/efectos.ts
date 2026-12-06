import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.35], [2, "caja_registradora", 0.3], [14, "golpe", 0.5], [28, "papel", 0.4]],
  zarpa: [[0, "olas", 0.35], [e.zarpa.en("1524"), "toc", 0.45], [e.zarpa.en("Pizarro"), "campana", 0.4], [e.zarpa.en("Panama"), "pop", 0.4], [e.zarpa.en("Panama") + 6, "whoosh", 0.3]],
  gallo: [[0, "olas", 0.3], [e.gallo.en("raya"), "swoosh", 0.4], [e.gallo.en("13"), "golpe", 0.45], [e.gallo.en("13") + 10, "exito", 0.35]],
  imperio: [[4, "subida", 0.4], [e.imperio.en("inca"), "campana", 0.4], [e.imperio.en("4.000"), "caja_registradora", 0.35], [e.imperio.en("10"), "pop", 0.4]],
  guerra: [[e.guerra.en("roto"), "cristal_roto", 0.35], [e.guerra.en("guerra"), "metal", 0.45], [e.guerra.en("guerra") + 4, "golpe", 0.45], [e.guerra.en("Atahualpa"), "pop", 0.35], [e.guerra.en("Huascar"), "pop", 0.35]],
  tumbes: [[0, "olas", 0.35], [e.tumbes.en("1532"), "toc", 0.45], [e.tumbes.en("Tumbes"), "pop", 0.4], [e.tumbes.en("subio"), "pasos", 0.4], [e.tumbes.en("Andes"), "viento", 0.35]],
  cajamarca: [[e.cajamarca.en("Cajamarca"), "toc", 0.45], [e.cajamarca.en("168"), "pasos", 0.4], [e.cajamarca.en("capturo"), "metal", 0.45], [e.cajamarca.en("capturo") + 2, "golpe", 0.5]],
  oro: [[e.oro.en("salvarse"), "latido", 0.35], [e.oro.en("habitacion") - 10, "pop", 0.35], [e.oro.en("llenar"), "moneda", 0.4], [e.oro.en("oro"), "brillo", 0.4], [e.oro.en("oro") + 8, "moneda", 0.35]],
  rescate: [[e.rescate.en("6"), "caja_registradora", 0.45], [e.rescate.en("toneladas"), "moneda", 0.35], [e.rescate.en("ejecutaron") - 4, "latido", 0.45], [e.rescate.en("ejecutaron"), "golpe", 0.5]],
  cuzco: [[0, "pasos", 0.35], [e.cuzco.en("1533"), "toc", 0.45], [e.cuzco.en("Cuzco"), "metal", 0.45], [e.cuzco.en("capital"), "campana", 0.35]],
  lima: [[e.lima.en("despues"), "papel", 0.35], [e.lima.en("Lima"), "pop", 0.45], [e.lima.en("mar"), "olas", 0.35]],
  asesinato: [[e.asesinato.en("1541"), "toc", 0.45], [e.asesinato.en("asesinaron") - 4, "latido", 0.45], [e.asesinato.en("asesinaron"), "metal", 0.45], [e.asesinato.en("Almagro"), "golpe", 0.4]],
  final: [[4, "golpe", 0.45], [10, "subida", 0.35], [20, "pop", 0.4], [56, "notificacion", 0.45]],
};
